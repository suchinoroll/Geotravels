<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CatalogueController extends Controller
{
    // The migrated payload has a UI id. The smaller database id links translations.
    private function rows(string $resource, bool $admin): array
    {
        if ($resource === 'gallery') {
            return DB::table('gt_gallery')->orderBy('position')->pluck('filename')->all();
        }
        $translations = DB::table('gt_translations')->where('resource', $resource)->get()->groupBy('item_id');
        $items = [];
        foreach (DB::table('gt_'.$resource)->orderBy('id')->get() as $row) {
            $item = json_decode($row->payload, true, 512, JSON_THROW_ON_ERROR);
            if (!$admin && ($item['status'] ?? '') !== 'გამოქვეყნებული') continue;
            foreach ($translations[$row->id] ?? [] as $copy) {
                $item['translations'][$copy->locale] = json_decode($copy->payload, true, 512, JSON_THROW_ON_ERROR);
            }
            // Hotel translations may contain only the location. Resolve partial
            // translations for visitors without storing fallback text as an edit.
            if (!$admin && isset($item['translations'])) {
                $copies = $item['translations'];
                $base = $copies['en'] ?? [];
                foreach ($copies as $copy) {
                    if (!empty($base['title'])) break;
                    if (!empty($copy['title'])) $base = $copy;
                }
                foreach (['en','ka','ru','ar'] as $code) {
                    $item['translations'][$code] = array_filter($copies[$code] ?? [], fn ($v) => $v !== null && $v !== '') + $base;
                }
            }
            if ($admin) $item['_key'] = (int) $row->id;
            else unset($item['legacy'], $item['legacyId'], $item['_key']);
            $items[] = $item;
        }
        return $items;
    }

    public function index(string $resource)
    {
        abort_unless(in_array($resource, ['tours','hotels','gallery'], true), 404);
        return response()->json(DB::transaction(fn () => $this->rows($resource, false)))
            ->header('Cache-Control', 'no-store');
    }

    private function snapshot(string $resource): array
    {
        return ['version'=>(int) DB::table('gt_site_content')->where('section',$resource)->value('revision'),
            'items'=>$this->rows($resource, true)];
    }

    public function dashboard()
    {
        return response()->json(DB::transaction(function () {
            $data = [];
            foreach (['tours','hotels','bookings','gallery'] as $resource) {
                $data[$resource] = $this->snapshot($resource);
            }
            return $data;
        }))->header('Cache-Control', 'private, no-store');
    }

    public function change(Request $request, string $resource)
    {
        $archive = $resource === 'bookings';
        $remove = $request->isMethod('delete');
        abort_if($archive && $remove, 405);
        $rules = ['version'=>'required|integer|min:0','key'=>'nullable|integer|min:1'];
        if ($archive || $remove) $rules['key'] = 'required|integer|min:1';
        else {
            $rules += [
                'item'=>'required|array','item.id'=>'required|integer|min:11|max:9007199254740991',
                'item.status'=>'required|in:გამოქვეყნებული,დრაფტი',
                'item.translations'=>'required|array:en,ka,ru,ar',
                'item.translations.*'=>'array','item.translations.*.title'=>'nullable|string|max:500',
                'item.price'=>'nullable|numeric|min:0',
                'item.image'=>['nullable','string','max:6000000','regex:~^(https://|/[^/]|data:image/(webp|jpeg|png);base64,)~i'],
                'item.bookingUrl'=>'nullable|url:http,https',
            ];
        }
        $input = $request->validate($rules);
        return DB::transaction(function () use ($request,$resource,$archive,$remove,$input) {
            $state = DB::table('gt_site_content');
            $state->insertOrIgnore(['section'=>$resource,'payload'=>'{}','revision'=>0]);
            abort_unless($state->where('section',$resource)->where('revision',$input['version'])->increment('revision'),409);
            $table = DB::table('gt_'.$resource);
            $key = $input['key'] ?? null;
            $row = $key ? (clone $table)->find($key) : null;
            abort_if($key && !$row,409);
            if ($remove) {
                $table->where('id',$key)->delete();
                DB::table('gt_translations')->where(['resource'=>$resource,'item_id'=>$key])->delete();
            } elseif ($archive) {
                $item = json_decode($row->payload,true,512,JSON_THROW_ON_ERROR);
                $item['archive'] = 1;
                $item['status'] = 'არქივი';
                $table->where('id',$key)->update(['payload'=>json_encode($item,JSON_THROW_ON_ERROR)]);
            } else {
                $item = $request->input('item');
                unset($item['_key']);
                abort_unless(collect($item['translations'])->contains(fn ($t)=>filled($t['title'] ?? null)),422);
                if ($row) {
                    $original = json_decode($row->payload,true,512,JSON_THROW_ON_ERROR);
                    abort_unless($original['id'] === $item['id'],409);
                } else {
                    $key = $item['id'];
                    abort_if($table->where('id',$key)->exists(),409);
                }
                foreach ($item['translations'] as $locale=>$copy) {
                    DB::table('gt_translations')->updateOrInsert(
                        ['resource'=>$resource,'item_id'=>$key,'locale'=>$locale],
                        ['payload'=>json_encode($copy,JSON_THROW_ON_ERROR)]);
                }
                unset($item['translations']);
                $table->updateOrInsert(['id'=>$key],['payload'=>json_encode($item,JSON_THROW_ON_ERROR)]);
            }
            return response()->json($this->snapshot($resource))->header('Cache-Control','no-store');
        });
    }
}
