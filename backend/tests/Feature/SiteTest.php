<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class SiteTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->assertSame(':memory:', DB::connection()->getDatabaseName());
        Http::preventStrayRequests();
        config(['services.legacy.admin'=>'https://legacy.example.org',
            'services.legacy.token'=>'test-only', 'services.legacy.writes'=>false]);
    }

    private function admin(): void
    {
        config(['services.admin.emails'=>['admin@example.org']]);
        $this->actingAs(User::factory()->create([
            'email'=>'admin@example.org', 'role'=>'admin', 'google_id'=>'123',
        ]));
    }

    public function test_private_catalogue_and_writes_require_login(): void
    {
        foreach (['Posts','Hotels','bookings'] as $endpoint) {
            $this->getJson('/api/'.$endpoint)->assertUnauthorized();
        }
        $this->putJson('/api/cars', ['version'=>0,'value'=>[]])->assertUnauthorized();
        $this->getJson('/api/cars')->assertOk()->assertJsonCount(0,'vehicles');
        $this->getJson('/api/site')->assertNotFound();
        Http::assertNothingSent();
    }

    public function test_car_creation_edit_conflict_and_removal(): void
    {
        $this->admin();
        $car=['id'=>21,'brand'=>'Ford','model'=>'Test','type'=>'suv','price'=>90,
            'seats'=>5,'color'=>'black'];
        $this->putJson('/api/cars',['version'=>0,'value'=>[$car]])->assertOk()->assertJsonPath('version',1);
        $this->putJson('/api/cars',['version'=>0,'value'=>[]])->assertConflict();
        $car['type']='minivan';
        $this->putJson('/api/cars',['version'=>1,'value'=>[$car]])->assertOk();
        $this->getJson('http://localhost/api/cars')->assertJsonPath('vehicles.0.type','minivan');
        $this->putJson('http://admin.localhost/api/cars',['version'=>2,'value'=>[]])->assertOk();
        $this->assertDatabaseCount('gt_vehicles',0);
    }

    public function test_legacy_reads_and_write_lock(): void
    {
        $this->admin();
        Http::fake(['https://legacy.example.org/api/Posts'=>Http::response(['posts'=>[['id'=>2]]])]);
        $this->getJson('/api/Posts')->assertOk()->assertJsonPath('posts.0.id',2);
        foreach (['UpPost.php','hotel.php','EditHotels','DelPosts','bookingsactions'] as $action) {
            $this->postJson('/api/'.$action,['id'=>2])->assertForbidden();
        }
        Http::assertSentCount(1);
    }

    public function test_archive_cannot_forward_a_delete_action(): void
    {
        $this->admin();
        config(['services.legacy.writes'=>true]);
        Http::fake(['https://legacy.example.org/api/bookingsactions'=>Http::response(['status'=>true])]);
        $this->postJson('/api/bookingsactions',['id'=>2,'action'=>'delete'])->assertOk();
        Http::assertSent(fn ($r)=>$r['action']==='archive' && $r['id']===2);
    }

    public function test_hotel_delete_is_verified_without_repeating_it(): void
    {
        $this->admin();
        config(['services.legacy.writes'=>true]);
        Http::fake([
            'https://legacy.example.org/api/EditHotels'=>Http::response(['status'=>false]),
            'https://legacy.example.org/api/Hotels'=>Http::response([[['id'=>3]]]),
        ]);
        $this->postJson('/api/EditHotels',['id'=>2])->assertOk();
        $this->postJson('/api/EditHotels',['id'=>3])->assertStatus(502);
        Http::assertSentCount(4);
    }

    public function test_tour_and_hotel_edits_use_the_original_protocols(): void
    {
        $this->admin();
        config(['services.legacy.writes'=>true]);
        Http::fake([
            'https://legacy.example.org/api/UpPost.php'=>Http::response(['status'=>1,'id'=>4]),
            'https://legacy.example.org/api/hotel.php'=>Http::response('',302,['Location'=>'https://legacy.example.org/']),
        ]);
        $this->postJson('/api/UpPost.php',[
            'id'=>4,'lang'=>'ge','active'=>1,'city'=>'ქუთაისი','period'=>'2','person'=>2,
            'price'=>120,'valuta'=>'0','gidi'=>1,'img'=>'https://example.org/image.jpg',
        ])->assertOk()->assertJsonPath('id',4);
        $this->postJson('/api/hotel.php',[
            'action'=>'editlist','id'=>3,'name'=>'Test','address'=>'Test street','link'=>'https://example.org',
        ])->assertOk();
        Http::assertSent(fn ($r)=>$r->isJson() && $r['lang']==='ge' && $r['shortext']==='');
        Http::assertSent(fn ($r)=>$r->isForm() && $r['action']==='editlist');
    }

    public function test_missing_legacy_credentials_fail_closed(): void
    {
        $this->admin();
        config(['services.legacy.token'=>null]);
        $this->getJson('/api/bookings')->assertStatus(503);
        Http::assertNothingSent();
    }
    public function test_replacement_catalogue_routes_are_retired(): void
    {
        $this->admin();
        $this->getJson('/api/catalogue/tours')->assertNotFound();
        $this->getJson('/api/manage')->assertNotFound();
        $this->putJson('/api/manage/hotels')->assertNotFound();
        $this->getJson('/api/contact')->assertOk()->assertJsonStructure(['ready','csrf']);
        Http::assertNothingSent();
    }
    public function test_shared_database_connects_existing_public_and_private_api_paths(): void
    {
        config(['services.legacy.shared'=>true,'services.legacy.token'=>null]);
        DB::statement('CREATE TABLE turs (id INTEGER PRIMARY KEY, city TEXT, shortext TEXT, text TEXT, period TEXT, person INTEGER, price REAL, valuta TEXT, gidi INTEGER, active INTEGER, img TEXT, fulurlimg TEXT, lang TEXT)');
        DB::statement('CREATE TABLE hotels (id INTEGER PRIMARY KEY, name TEXT, address TEXT, img TEXT, link TEXT)');
        DB::statement('CREATE TABLE reservation (id INTEGER PRIMARY KEY, name TEXT, phone TEXT, email TEXT, tour TEXT, message TEXT, addDate TEXT, archive INTEGER)');
        DB::table('reservation')->insert(['id'=>8,'name'=>'Test guest','archive'=>0]);
        DB::table('hotels')->insert(['id'=>2,'name'=>'Old hotel','address'=>'Test street','img'=>'test.jpg']);
        $this->getJson('/api/bookings')->assertUnauthorized();
        $this->postJson('/api/UpPost.php')->assertUnauthorized();
        $this->postJson('http://localhost/api/Hotels')->assertOk()->assertJsonPath('0.name','Old hotel');
        $this->getJson('http://localhost/api/bookings')->assertNotFound();
        $this->admin();
        $base='http://admin.localhost/api/';
        $this->getJson($base.'Hotels')->assertJsonPath('0.0.name','Old hotel');
        $this->postJson($base.'bookingsactions',['id'=>8])->assertForbidden();
        config(['services.legacy.writes'=>true]);
        $this->postJson($base.'bookingsactions',['id'=>8])->assertOk();
        $this->getJson($base.'bookings')->assertJsonPath('bookings.0.archive',1);
        $this->postJson($base.'hotel.php',['action'=>'editlist','id'=>2,'name'=>'New hotel','address'=>'Test street'])->assertOk();
        $this->postJson('http://localhost/api/Hotels')->assertJsonPath('0.name','New hotel')->assertJsonPath('0.img','test.jpg');
        $tour=['lang'=>'en','active'=>1,'city'=>'Kutaisi','period'=>'1','person'=>2,'price'=>120,'valuta'=>'1','gidi'=>1,'img'=>'https://example.org/test.jpg'];
        $this->postJson($base.'UpPost.php',$tour)->assertOk();
        $this->getJson($base.'Posts')->assertJsonPath('posts.0.city','Kutaisi');
        DB::table('gt_translations')->insert(['resource'=>'tours','item_id'=>1,'locale'=>'ka','payload'=>'{"title":"ქუთაისი"}']);
        $this->postJson('http://localhost/api/items')->assertOk()->assertJsonPath('0.posts.0.translations.ka.title','ქუთაისი');
        $this->postJson($base.'UpPost.php',['id'=>1,'active'=>0]+$tour)->assertOk();
        $this->postJson('http://localhost/api/items')->assertJsonCount(0,'0.posts');
        $this->getJson($base.'Posts')->assertJsonCount(1,'posts');
        $this->postJson($base.'DelPosts',['id'=>1])->assertOk();
        $this->assertDatabaseCount('gt_translations',0);
        $this->postJson($base.'EditHotels',['id'=>2])->assertOk();
        $this->assertDatabaseCount('hotels',0);
        $this->postJson('http://localhost/api/Galery')->assertOk();
        Http::assertNothingSent();
    }
    public function test_contact_is_inbox_only_and_private(): void
    {
        \Illuminate\Support\Facades\Mail::fake();
        $request = ['name'=>'Visitor','email'=>'visitor@example.org','dates'=>'May','message'=>'გამარჯობა'];
        $this->postJson('http://localhost/api/contact', ['email'=>'bad'] + $request)->assertUnprocessable();
        $this->assertDatabaseCount('gt_contact_requests', 0);
        $this->postJson('http://localhost/api/contact', $request)->assertNoContent();
        $this->assertDatabaseHas('gt_contact_requests',$request);
        $this->getJson('http://localhost/api/inbox')->assertNotFound();
        $this->getJson('http://admin.localhost/api/inbox')->assertUnauthorized();
        $this->admin();
        $this->getJson('http://admin.localhost/api/inbox')->assertOk()
            ->assertJsonPath('items.0.message',$request['message'])->assertJsonPath('more', false);
        for ($i=0;$i<20;$i++) DB::table('gt_contact_requests')->insert($request);
        $this->getJson('http://admin.localhost/api/inbox')->assertJsonCount(20,'items')
            ->assertJsonPath('items.0.id',21)->assertJsonPath('more',true);
        $this->getJson('http://admin.localhost/api/inbox?before=2')->assertJsonCount(1,'items')->assertJsonPath('items.0.id',1);
        \Illuminate\Support\Facades\Mail::assertNothingOutgoing();
        Http::assertNothingSent();
    }
}
