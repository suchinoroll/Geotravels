<?php

namespace App\Http\Controllers;

use App\AdminAccess;
use Illuminate\Http\Request;

final class AdminAccessController extends Controller
{
    public function handle(Request $request)
    {
        abort_unless(AdminAccess::isOwner($request->user()->email), 403);
        if ($request->isMethod('get')) {
            $emails = AdminAccess::guests();
        } else {
            $input = $request->validate(['email'=>'required|string|email:rfc|max:191']);
            $emails = AdminAccess::change(mb_strtolower(trim($input['email'])), $request->isMethod('post'));
        }
        return response()->json(['owner'=>AdminAccess::owner(),'emails'=>$emails])
            ->header('Cache-Control','private, no-store');
    }
}
