<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

// Forward only known operations. Browser sessions never receive the upstream token.
class LegacyController extends Controller
{
    public function handle(Request $request)
    {
        $action = $request->segment(2);
        $shared = config('services.legacy.shared') ? new SharedCatalogue() : null;
        if ($shared && $request->isMethod('GET')) return $shared->read($action);
        $origin = rtrim(config('services.legacy.admin'), '/');
        $token = config('services.legacy.token');
        abort_unless($shared || $token && str_starts_with($origin, 'https://') && $origin !== $request->getSchemeAndHttpHost(), 503);
        $api = $shared ? null : Http::withToken($token)->acceptJson()->withoutRedirecting()->timeout(12);
        $url = $origin.'/api/'.$action;
        if ($request->isMethod('GET')) {
            $response = $api->post($url, []);
            abort_unless($response->successful() && is_array($response->json()), 502);
            return response()->json($response->json())->header('Cache-Control','private, no-store');
        }

        abort_unless(config('services.legacy.writes'), 403);
        if ($action === 'hotel.php') {
            $fields = $request->validate([
                'id'=>'required_if:action,editlist|integer|min:1', 'action'=>'required|in:add,editlist',
                'name'=>'required|string|max:500', 'address'=>'required|string|max:1000',
                'link'=>'nullable|url:http,https', 'img'=>'required_if:action,add|image|mimes:jpg,jpeg,png,webp|max:4096',
            ]);
            if ($shared) return $shared->write($action,$fields);
            if ($image = $request->file('img')) {
                $api->attach('img', $image->get(), $image->hashName());
                unset($fields['img']);
            } else {
                $api->asForm();
            }
            $response = $api->withHeaders(['Referer'=>$origin.'/'])->post($url, $fields);
            abort_unless($response->status() === 302 && $response->header('Location') === $origin.'/', 502);
            return response()->json(['status'=>true]);
        }
        if ($action === 'UpPost.php') {
            $fields = $request->validate([
                'id'=>'sometimes|integer|min:1', 'lang'=>'required|in:en,ge,ru,ar', 'active'=>'required|boolean',
                'city'=>'required|string|max:255', 'period'=>'required|string|max:12', 'person'=>'required|integer|min:1',
                'price'=>'required|numeric|min:0', 'valuta'=>'required|string|max:11','gidi'=>'required|integer|min:0',
                'img'=>'required|url:https|max:255', 'content'=>'nullable|string|max:60000','shortext'=>'nullable|string|max:60000',
            ]);
            $fields['content'] ??= '';
            $fields['shortext'] ??= '';
        } else {
            $fields = $request->validate(['id'=>'required|integer|min:1']);
            if ($action === 'bookingsactions') $fields['action'] = 'archive';
            if ($action === 'EditHotels') $fields['action'] = 'delete';
        }
        if ($shared) return $shared->write($action,$fields);
        $response = $api->post($url, $fields);
        // The old delete handler returns an empty result even after a successful DELETE.
        // Read the list once to confirm the outcome. Never repeat the mutation.
        if ($action === 'EditHotels' && $response->successful() && $response->json('status') === false) {
            $check = $api->post($origin.'/api/Hotels', []);
            $list = $check->json();
            abort_unless($check->successful() && is_array($list) && array_key_exists(0, $list)
                && ($list[0] === null || is_array($list[0])), 502);
            foreach ($list[0] ?? [] as $hotel) {
                abort_unless(isset($hotel['id']) && (int) $hotel['id'] !== (int) $fields['id'], 502);
            }
            return response()->json(['status'=>true]);
        }
        abort_unless($response->successful() && $response->json('status'), 502);
        return response()->json(['status'=>true, 'id'=>$response->json('id')]);
    }
}
