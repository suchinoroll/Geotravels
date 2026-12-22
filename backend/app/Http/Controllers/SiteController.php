<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class SiteController extends Controller
{
    public function contactSettings()
    {
        return response()->json(['ready'=>true, 'csrf'=>csrf_token()])
            ->header('Cache-Control', 'private, no-store');
    }

    public function contact(Request $request)
    {
        $data = $request->validate([
            'name' => 'required|string|max:150',
            'email' => ['required','email:rfc','max:254','not_regex:/[\r\n]/'],
            'dates' => 'nullable|string|max:255',
            'message' => 'required|string|max:5000',
        ]);

        // The private inbox is the only destination. Never send a copy by email.
        abort_unless(DB::table('gt_contact_requests')->insert($data), 503);
        return response()->noContent();
    }

    public function inbox(Request $request)
    {
        $request->validate(['before'=>'sometimes|integer|min:1']);
        $query = DB::table('gt_contact_requests')->orderByDesc('id');
        if ($request->filled('before')) $query->where('id','<',$request->integer('before'));
        $rows = $query->limit(21)->get(['id','name','email','dates','message','created_at']);
        return response()->json(['items'=>$rows->take(20)->values(), 'more'=>$rows->count()>20])
            ->header('Cache-Control','private, no-store');
    }
}
