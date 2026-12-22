<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

// Same API contracts on a single ProService host, using the original records.
class SharedCatalogue extends Controller
{
    private function listings(string $resource, bool $public)
    {
        $tour = $resource === 'tours';
        $query = DB::table($tour ? 'turs' : 'hotels')->orderByDesc('id');
        if ($tour && $public) $query->where('active', 1);
        $rows = $query->get($tour
            ? ['id','city','shortext','text','period','person','price','valuta','gidi','active','img','fulurlimg','lang']
            : ['id','name','address','link','img']);
        $copies = DB::table('gt_translations')->where('resource',$resource)
            ->whereIn('item_id',$rows->pluck('id'))->get()->groupBy('item_id');
        foreach ($rows as $row) {
            $row->translations = [];
            foreach ($copies[$row->id] ?? [] as $copy) {
                if (!in_array($copy->locale, ['ka','ar','en','ru'], true)) continue;
                $values = json_decode($copy->payload, true);
                $row->translations[$copy->locale] = array_intersect_key(
                    array_filter((array)$values,'is_string'),array_flip(['title','location','description']));
            }
        }
        return $rows;
    }

    // These three original POST endpoints only read public data.
    public function catalogue(Request $request)
    {
        abort_unless(config('services.legacy.shared'),404);
        $data = match ($request->segment(2)) {
            'items' => [['posts'=>$this->listings('tours',true)]],
            'Hotels' => $this->listings('hotels',true),
            'Galery' => array_map('basename', glob(public_path('images/galery/*.{jpg,jpeg,png,webp,JPG,JPEG,PNG,WEBP}'), GLOB_BRACE) ?: []),
            default => abort(404),
        };
        return response()->json($data)->header('Cache-Control','no-store');
    }

    public function read(string $action)
    {
        $data = match ($action) {
            'Posts' => ['posts'=>$this->listings('tours',false)],
            'Hotels' => [$this->listings('hotels',false)],
            'bookings' => ['bookings'=>DB::table('reservation')->orderBy('id')
                ->get(['id','name','phone','email','tour','message','addDate','archive'])],
            default => abort(404),
        };
        return response()->json($data)->header('Cache-Control','private, no-store');
    }

    // Called only after admin authentication, write permission and field validation.
    public function write(string $action, array $fields)
    {
        $id = $fields['id'] ?? null;
        if ($action === 'bookingsactions') {
            abort_unless(DB::table('reservation')->where('id',$id)->exists(),404);
            DB::table('reservation')->where('id',$id)->update(['archive'=>1]);
        } elseif (in_array($action,['DelPosts','EditHotels'],true)) {
            $tour = $action === 'DelPosts';
            DB::transaction(function () use ($tour,$id) {
                abort_unless(DB::table($tour ? 'turs' : 'hotels')->where('id',$id)->delete(),404);
                DB::table('gt_translations')->where('resource',$tour ? 'tours' : 'hotels')->where('item_id',$id)->delete();
            });
        } elseif ($action === 'UpPost.php') {
            $fields['text'] = $fields['content'];
            $fields['fulurlimg'] = $fields['img'];
            unset($fields['content'],$fields['id']);
            $id = $this->saveRow('turs',$id,$fields);
        } elseif ($action === 'hotel.php') {
            $values = ['name'=>$fields['name'],'address'=>$fields['address'],'link'=>$fields['link'] ?? ''];
            if (isset($fields['img'])) {
                $image = $fields['img'];
                $values['img'] = $image->hashName();
                $image->move(public_path('images/hotels'),$values['img']);
            }
            $id = $this->saveRow('hotels',$fields['action']==='add' ? null : $id,$values);
        } else abort(404);
        return response()->json(['status'=>true,'id'=>$id]);
    }

    private function saveRow(string $table, ?int $id, array $values): int
    {
        if (!$id) return DB::table($table)->insertGetId($values);
        abort_unless(DB::table($table)->where('id',$id)->exists(),404);
        DB::table($table)->where('id',$id)->update($values);
        return $id;
    }
}
