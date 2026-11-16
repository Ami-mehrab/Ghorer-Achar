<?php

use App\Models\Admin;
use App\Models\CustomerAddress;
use App\Models\Order;
use App\Models\Permission;
use App\Models\Role;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

test('the public root always renders the storefront for guests', function () {
    $this->get('/')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('storefront/home'));
});

test('admin pages send guests to the dedicated admin login', function () {
    $this->get('/admin')->assertRedirect('/admin/login');
    $this->get('/admin/dashboard')->assertRedirect('/admin/login');
    $this->get('/admin/login')->assertOk();
});

test('the root login path belongs to the admin guard', function () {
    $this->get('/login')
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/auth/login'));

    $this->seed();

    $this->post('/login', [
        'email' => 'admin@achar.com',
        'password' => 'password',
    ])->assertRedirect('/admin/dashboard');

    $this->assertAuthenticatedAs(Admin::query()->where('email', 'admin@achar.com')->sole(), 'admin');
    $this->assertGuest('customer');
});

test('seeded administrator can sign in to the isolated admin dashboard', function () {
    $this->seed();

    $this->post('/admin/login', [
        'email' => 'admin@achar.com',
        'password' => 'password',
    ])->assertRedirect('/admin/dashboard');

    $this->assertAuthenticatedAs(Admin::query()->where('email', 'admin@achar.com')->sole(), 'admin');
    $this->get('/admin/dashboard')->assertOk();
});

test('customer credentials cannot authenticate through the admin login', function () {
    $customer = User::factory()->create(['password' => 'customer-secret']);

    $this->from('/admin/login')->post('/admin/login', [
        'email' => $customer->email,
        'password' => 'customer-secret',
    ])->assertRedirect('/admin/login')
        ->assertSessionHasErrors('email');

    $this->assertGuest('admin');
});

test('administrator credentials cannot authenticate through the customer login', function () {
    $admin = Admin::factory()->create(['password' => 'admin-secret']);

    $this->from('/customer/login')->post('/customer/login', [
        'email' => $admin->email,
        'password' => 'admin-secret',
    ])->assertRedirect('/customer/login')
        ->assertSessionHasErrors('email');

    $this->assertGuest('customer');
});

test('customers cannot enter admin resources and admins cannot enter customer resources', function () {
    $customer = User::factory()->create();

    $this->actingAs($customer, 'customer')
        ->get('/admin/dashboard')
        ->assertRedirect('/admin/login');

    Auth::guard('customer')->logout();

    $this->actingAs(Admin::factory()->create(), 'admin')
        ->get('/customer/dashboard')
        ->assertRedirect('/customer/login');
});

test('customers can only view their own orders', function () {
    $owner = User::factory()->create();
    $otherCustomer = User::factory()->create();
    $order = Order::factory()->for($owner)->create();

    $this->actingAs($otherCustomer, 'customer')
        ->get('/customer/orders/'.$order->public_id)
        ->assertNotFound();
});

test('customers cannot update another customers address', function () {
    $owner = User::factory()->create();
    $otherCustomer = User::factory()->create();
    $address = CustomerAddress::factory()->for($owner)->create([
        'area' => 'Dhanmondi',
    ]);

    $this->actingAs($otherCustomer, 'customer')
        ->put('/customer/addresses/'.$address->id, [
            'label' => 'Home',
            'recipient_name' => 'Other customer',
            'phone' => '+8801700000000',
            'district' => 'Dhaka',
            'upazila' => 'Dhanmondi',
            'area' => 'Gulshan',
            'postal_code' => '1205',
            'address' => 'A different address',
            'is_default' => true,
        ])
        ->assertNotFound();

    expect($address->refresh()->area)->toBe('Dhanmondi');
});

test('customers can save and remove addresses without losing their default address', function () {
    $customer = User::factory()->create();
    $defaultAddress = CustomerAddress::factory()->for($customer)->create([
        'is_default' => true,
    ]);

    $this->actingAs($customer, 'customer')
        ->post('/customer/addresses', [
            'label' => 'Office',
            'recipient_name' => 'Achar Customer',
            'phone' => '+8801700000000',
            'district' => 'Dhaka',
            'upazila' => 'Dhanmondi',
            'area' => 'Road 4',
            'postal_code' => '1205',
            'address' => 'House 12, Road 4',
            'is_default' => true,
        ])
        ->assertRedirect('/customer/addresses');

    $newAddress = $customer->addresses()->where('label', 'Office')->sole();
    expect($defaultAddress->refresh()->is_default)->toBeFalse()
        ->and($newAddress->is_default)->toBeTrue();

    $this->delete('/customer/addresses/'.$newAddress->id)
        ->assertRedirect('/customer/addresses');

    expect($defaultAddress->refresh()->is_default)->toBeTrue();
});

test('customers must provide valid Bangladesh phone numbers for saved addresses', function () {
    $customer = User::factory()->create();

    $this->actingAs($customer, 'customer')
        ->from('/customer/addresses')
        ->post('/customer/addresses', [
            'recipient_name' => 'Achar Customer',
            'phone' => '5551234',
            'district' => 'Dhaka',
            'upazila' => 'Dhanmondi',
            'area' => 'Road 4',
            'address' => 'House 12, Road 4',
            'is_default' => true,
        ])
        ->assertRedirect('/customer/addresses')
        ->assertSessionHasErrors('phone');

    expect($customer->addresses()->count())->toBe(0);
});

test('customer registration cannot assign administrative roles', function () {
    $adminRole = Role::factory()->create(['slug' => 'admin']);
    Permission::factory()->create(['slug' => 'orders.view']);

    $this->post('/customer/register', [
        'name' => 'New Customer',
        'email' => 'new-customer@example.test',
        'password' => 'password',
        'password_confirmation' => 'password',
        'role_ids' => [$adminRole->id],
        'is_admin' => true,
    ])->assertRedirect('/customer/dashboard');

    $customer = User::query()->where('email', 'new-customer@example.test')->sole();

    expect(DB::table('role_user')->where('user_id', $customer->id)->exists())->toBeFalse();
    $this->assertGuest('admin');
});
