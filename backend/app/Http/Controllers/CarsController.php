<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class CarsController extends Controller
{
    public function index()
    {
        return DB::transaction(function () {
            $version = DB::table('gt_site_content')->where('section', 'vehicles')->value('revision');
            $cars = DB::table('gt_vehicles')->orderBy('id')->get()->map(function ($row) {
                $car = json_decode($row->payload, true, 512, JSON_THROW_ON_ERROR);
                return ['id'=>(int) $row->id] + array_intersect_key($car, array_flip([
                    'brand','model','type','city','color','seats','price','image',
                ]));
            });
            return response()->json(['version'=>(int) $version, 'vehicles'=>$cars])->header('Cache-Control', 'no-store');
        });
    }

    public function save(Request $request)
    {
        $input = $request->validate([
            'version'=>'required|integer|min:0', 'value'=>'present|array|list|max:500',
            'value.*.id'=>'required|integer|distinct|min:1|max:9007199254740991',
            'value.*.brand'=>'required|string|max:100', 'value.*.model'=>'required|string|max:150',
            'value.*.type'=>'required|in:car,suv,minivan,bus', 'value.*.seats'=>'required|integer|min:1',
            'value.*.price'=>'required|numeric|min:0', 'value.*.city'=>'nullable|string|max:100',
            'value.*.color'=>'required|string|max:80', 'value.*.image'=>'nullable|string|max:4000000',
        ]);
        return DB::transaction(function () use ($input) {
            $version = (int) $input['version'];
            $state = DB::table('gt_site_content');
            $state->insertOrIgnore(['section'=>'vehicles','revision'=>0,'payload'=>'{}']);
            abort_unless($state->where('section','vehicles')->where('revision',$version)->increment('revision'),409);
            DB::table('gt_vehicles')->whereNotIn('id',array_column($input['value'],'id'))->delete();
            foreach ($input['value'] as $car) {
                $car['image'] ??= '';
                DB::table('gt_vehicles')->updateOrInsert(['id'=>$car['id']], ['payload'=>json_encode($car, JSON_THROW_ON_ERROR)]);
            }
            return response()->json(['version'=>$version+1]);
        });
    }
}
