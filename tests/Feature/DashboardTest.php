<?php

use App\Models\CustomerAddress;
use App\Models\Order;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('guests are redirected to the login page', function () {
    $response = $this->get(route('customer.dashboard'));

    $response->assertRedirect(route('login'));
});

test('authenticated users can visit the dashboard', function () {
    $user = User::factory()->create();
    $otherCustomer = User::factory()->create();
    $order = Order::factory()->for($user)->create();
    $address = CustomerAddress::factory()->for($user)->create([
        'label' => 'Home',
        'is_default' => true,
    ]);
    Order::factory()->for($otherCustomer)->create();
    CustomerAddress::factory()->for($otherCustomer)->create();

    $this->actingAs($user, 'customer')
        ->get(route('customer.dashboard'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('customer/dashboard')
            ->where('customer.name', $user->name)
            ->has('orders', 1)
            ->where('orders.0.public_id', $order->public_id)
            ->has('addresses', 1)
            ->where('addresses.0.id', $address->id));
});
