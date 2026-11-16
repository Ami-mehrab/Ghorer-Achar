<?php

use App\Enums\OrderStatus;
use App\Enums\PaymentStatus;
use App\Enums\ReservationStatus;
use App\Models\Admin;
use App\Models\Cart;
use App\Models\Coupon;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Permission;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\Review;
use App\Models\Role;
use App\Models\ShippingZone;
use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

function makeCheckoutFixtures(int $stock = 10, int $pricePoysha = 5000): array
{
    $variant = ProductVariant::factory()->create([
        'stock_on_hand' => $stock,
        'price_poysha' => $pricePoysha,
    ]);
    $zone = ShippingZone::factory()->create([
        'regions' => ['Dhaka'],
        'delivery_charge_poysha' => 800,
    ]);

    return [$variant, $zone];
}

function validCheckoutPayload(int $zoneId): array
{
    return [
        'shipping_zone_id' => $zoneId,
        'customer_name' => 'Ayesha Rahman',
        'customer_email' => 'ayesha@example.test',
        'customer_phone' => '+8801700000000',
        'shipping_region' => 'Dhaka',
        'shipping_city' => 'Dhaka',
        'shipping_area' => 'Dhanmondi',
        'shipping_postal_code' => '1205',
        'shipping_address' => '12 Example Road',
        'customer_note' => null,
        'coupon_code' => null,
        'payment_method' => 'cash_on_delivery',
    ];
}

test('cart drawer summary returns the current cart quantity and public product image', function () {
    $variant = ProductVariant::factory()->create(['price_poysha' => 5000]);
    ProductImage::factory()->for($variant->product)->create([
        'path' => 'images/products/aam-jhal.jpg',
        'is_primary' => true,
    ]);

    $this->post(route('cart.items.store'), [
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ])->assertRedirect(route('cart.index'));
    $this->withCookie(config('session.cookie'), Cart::query()->sole()->session_token);

    $this->get(route('cart.summary'))
        ->assertOk()
        ->assertJsonPath('items.0.quantity', 2)
        ->assertJsonPath('items.0.variant.product.image', asset('images/products/aam-jhal.jpg'))
        ->assertJsonPath('subtotal_poysha', 10000);
});

test('guest checkout snapshots prices, reserves stock and applies a coupon', function () {
    [$variant, $zone] = makeCheckoutFixtures();
    $coupon = Coupon::factory()->create([
        'code' => 'SAVE2500',
        'value' => 2500,
        'usage_limit' => 1,
    ]);

    $this->post(route('cart.items.store'), [
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ])->assertRedirect(route('cart.index'));
    $this->assertDatabaseCount('cart_items', 1);
    $this->withCookie(config('session.cookie'), Cart::query()->sole()->session_token);

    $this->post(route('checkout.store'), [
        ...validCheckoutPayload($zone->id),
        'coupon_code' => $coupon->code,
    ])->assertRedirect()->assertSessionHasNoErrors();

    $order = Order::query()->sole();

    expect($order->subtotal_poysha)->toBe(10000)
        ->and($order->discount_poysha)->toBe(2500)
        ->and($order->shipping_poysha)->toBe(800)
        ->and($order->total_poysha)->toBe(8300)
        ->and($order->shipping_address)->toBe("Area: Dhanmondi\nAddress: 12 Example Road")
        ->and($order->payment_method)->toBe('cash_on_delivery');

    $this->assertDatabaseHas('order_items', [
        'order_id' => $order->id,
        'product_variant_id' => $variant->id,
        'unit_price_poysha' => 5000,
        'quantity' => 2,
    ]);
    $this->assertDatabaseHas('stock_reservations', [
        'order_id' => $order->id,
        'quantity' => 2,
        'status' => ReservationStatus::Reserved->value,
    ]);
    $this->assertDatabaseHas('payments', [
        'order_id' => $order->id,
        'gateway' => 'cash_on_delivery',
        'amount_poysha' => 8300,
        'status' => PaymentStatus::Pending->value,
    ]);
    $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock_reserved' => 2]);
    $this->assertDatabaseHas('coupons', ['id' => $coupon->id, 'usage_count' => 1]);
    $this->assertDatabaseCount('carts', 0);
});

test('checkout rejects a delivery region outside the selected zone without creating an order', function () {
    [$variant, $zone] = makeCheckoutFixtures();

    $this->post(route('cart.items.store'), [
        'product_variant_id' => $variant->id,
        'quantity' => 1,
    ])->assertRedirect(route('cart.index'));
    $this->assertDatabaseCount('cart_items', 1);
    $this->withCookie(config('session.cookie'), Cart::query()->sole()->session_token);

    $this->post(route('checkout.store'), [
        ...validCheckoutPayload($zone->id),
        'shipping_region' => 'Chattogram',
    ])->assertSessionHasErrors([
        'shipping_region' => 'Select a delivery region covered by the chosen shipping zone.',
    ]);

    $this->assertDatabaseCount('orders', 0);
    $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock_reserved' => 0]);
});

test('checkout rejects expired coupons without changing inventory or coupon usage', function () {
    [$variant, $zone] = makeCheckoutFixtures();
    $coupon = Coupon::factory()->create([
        'code' => 'EXPIRED',
        'expires_at' => now()->subMinute(),
    ]);

    $this->post(route('cart.items.store'), [
        'product_variant_id' => $variant->id,
        'quantity' => 1,
    ])->assertRedirect(route('cart.index'));
    $this->withCookie(config('session.cookie'), Cart::query()->sole()->session_token);

    $this->post(route('checkout.store'), [
        ...validCheckoutPayload($zone->id),
        'coupon_code' => $coupon->code,
    ])->assertSessionHasErrors([
        'coupon_code' => 'This coupon is invalid, expired, or does not meet its minimum order.',
    ]);

    $this->assertDatabaseCount('orders', 0);
    $this->assertDatabaseHas('coupons', ['id' => $coupon->id, 'usage_count' => 0]);
    $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock_reserved' => 0]);
});

test('checkout rolls back the order and reservation when stock is insufficient', function () {
    [$variant, $zone] = makeCheckoutFixtures(stock: 1);

    $this->post(route('cart.items.store'), [
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ])->assertRedirect(route('cart.index'));
    $this->assertDatabaseCount('cart_items', 1);
    $this->withCookie(config('session.cookie'), Cart::query()->sole()->session_token);

    $this->post(route('checkout.store'), validCheckoutPayload($zone->id))
        ->assertSessionHasErrors('items');

    $this->assertDatabaseCount('orders', 0);
    $this->assertDatabaseCount('stock_reservations', 0);
    $this->assertDatabaseHas('product_variants', [
        'id' => $variant->id,
        'stock_on_hand' => 1,
        'stock_reserved' => 0,
    ]);
    $this->assertDatabaseCount('cart_items', 1);
});

test('customers can place a quick order directly from a product page', function () {
    [$variant, $zone] = makeCheckoutFixtures();

    $this->post(route('products.quick-order', $variant->product->slug), [
        ...validCheckoutPayload($zone->id),
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ])->assertRedirect();

    $order = Order::query()->sole();

    expect($order->subtotal_poysha)->toBe(10000)
        ->and($order->items)->toHaveCount(1)
        ->and($order->items->sole()->quantity)->toBe(2);
    $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock_reserved' => 2]);
    $this->assertDatabaseCount('carts', 0);
});

test('customers can quick order a product and review it after delivery', function () {
    [$variant, $zone] = makeCheckoutFixtures();
    $customer = User::factory()->create(['email_verified_at' => now()]);

    $response = $this->actingAs($customer, 'customer')
        ->post(route('products.quick-order', $variant->product->slug), [
            ...validCheckoutPayload($zone->id),
            'product_variant_id' => $variant->id,
            'quantity' => 1,
        ]);
    $order = Order::query()->sole();

    $response->assertRedirect(route(
        'customer.orders.show',
        $order->public_id,
        absolute: false,
    ));
    $this->assertDatabaseHas('orders', [
        'id' => $order->id,
        'user_id' => $customer->id,
        'status' => OrderStatus::Pending->value,
    ]);

    $orderItem = $order->items()->sole();
    $order->update([
        'status' => OrderStatus::Delivered,
        'delivered_at' => now(),
    ]);

    $this->post(route('products.reviews.store', $variant->product->slug), [
        'rating' => 5,
        'title' => 'Excellent',
        'body' => 'Fresh and delicious achar.',
    ])->assertRedirect();

    $this->assertDatabaseHas('reviews', [
        'product_id' => $variant->product_id,
        'user_id' => $customer->id,
        'order_item_id' => $orderItem->id,
        'status' => 'pending',
        'rating' => 5,
    ]);
});

test('customers can cancel pending orders and release their reservations', function () {
    [$variant, $zone] = makeCheckoutFixtures();
    $customer = User::factory()->create(['email_verified_at' => now()]);
    $this->actingAs($customer, 'customer');

    $this->post(route('cart.items.store'), [
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ])->assertRedirect(route('cart.index'));
    $this->post(route('checkout.store'), validCheckoutPayload($zone->id))->assertRedirect();

    $order = Order::query()->sole();

    $this->post(route('customer.orders.cancel', $order->public_id))->assertRedirect();

    $this->assertDatabaseHas('orders', [
        'id' => $order->id,
        'status' => OrderStatus::Cancelled->value,
    ]);
    $this->assertDatabaseHas('stock_reservations', [
        'order_id' => $order->id,
        'status' => ReservationStatus::Released->value,
    ]);
    $this->assertDatabaseHas('product_variants', ['id' => $variant->id, 'stock_reserved' => 0]);
    $this->assertDatabaseHas('payments', [
        'order_id' => $order->id,
        'status' => PaymentStatus::Cancelled->value,
    ]);
    $this->assertDatabaseHas('order_status_histories', [
        'order_id' => $order->id,
        'user_id' => $customer->id,
        'from_status' => OrderStatus::Pending->value,
        'to_status' => OrderStatus::Cancelled->value,
    ]);
});

test('customers can review a product after delivery and reviews await moderation', function () {
    $variant = ProductVariant::factory()->create();
    $customer = User::factory()->create(['email_verified_at' => now()]);
    $order = Order::factory()->for($customer)->create(['status' => OrderStatus::Delivered]);
    $orderItem = OrderItem::factory()->for($order)->for($variant, 'variant')->create();

    $this->actingAs($customer, 'customer')
        ->post(route('products.reviews.store', $variant->product->slug), [
            'rating' => 5,
            'title' => 'Excellent',
            'body' => 'Fresh and delicious achar.',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('reviews', [
        'product_id' => $variant->product_id,
        'user_id' => $customer->id,
        'order_item_id' => $orderItem->id,
        'status' => 'pending',
        'rating' => 5,
    ]);
});

test('customers cannot review products they have not received', function () {
    $variant = ProductVariant::factory()->create();
    $customer = User::factory()->create(['email_verified_at' => now()]);
    $order = Order::factory()->for($customer)->create(['status' => OrderStatus::Pending]);
    OrderItem::factory()->for($order)->for($variant, 'variant')->create();

    $this->actingAs($customer, 'customer')
        ->post(route('products.reviews.store', $variant->product->slug), [
            'rating' => 5,
            'body' => 'Fresh and delicious achar.',
        ])
        ->assertSessionHasErrors([
            'review' => 'A review can be submitted after a delivered purchase of this product.',
        ]);

    $this->assertDatabaseCount('reviews', 0);
});

test('unprivileged customers cannot access order management', function () {
    $customer = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($customer, 'customer')
        ->get(route('admin.orders.index'))
        ->assertRedirect('/admin/login');
});

test('only admins with order view permission can view order details and invoices', function () {
    $order = Order::factory()->create();
    $variant = ProductVariant::factory()->create();
    OrderItem::factory()->for($order)->for($variant, 'variant')->create();
    $admin = Admin::factory()->create();

    $this->actingAs($admin, 'admin')
        ->get(route('admin.orders.show', $order->public_id))
        ->assertForbidden();

    $role = Role::factory()->create();
    $permission = Permission::factory()->create(['slug' => 'orders.view']);
    $role->permissions()->attach($permission);
    $admin->roles()->attach($role);

    $this->actingAs($admin, 'admin')
        ->get(route('admin.orders.show', $order->public_id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/orders/show')
            ->where('order.public_id', $order->public_id)
            ->has('order.items', 1));

    $this->get(route('admin.orders.invoice', $order->public_id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/orders/invoice')
            ->where('order.public_id', $order->public_id)
            ->has('order.items', 1));
});

test('order search and status filters return matching orders only', function () {
    $matchingOrder = Order::factory()->create([
        'customer_phone' => '+8801700000000',
        'status' => OrderStatus::Pending,
        'payment_status' => PaymentStatus::Pending,
    ]);
    Order::factory()->create([
        'customer_phone' => '+8801800000000',
        'status' => OrderStatus::Confirmed,
        'payment_status' => PaymentStatus::Pending,
    ]);

    $admin = Admin::factory()->create();
    $role = Role::factory()->create();
    $permission = Permission::factory()->create(['slug' => 'orders.view']);
    $role->permissions()->attach($permission);
    $admin->roles()->attach($role);

    $this->actingAs($admin, 'admin')
        ->get(route('admin.orders.index', [
            'q' => '+8801700000000',
            'status' => OrderStatus::Pending->value,
            'payment_status' => PaymentStatus::Pending->value,
        ]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/orders/index')
            ->where('orders.data.0.public_id', $matchingOrder->public_id)
            ->has('orders.data', 1)
            ->where('filters.q', '+8801700000000')
            ->where('filters.status', OrderStatus::Pending->value)
            ->where('filters.payment_status', PaymentStatus::Pending->value));
});

test('customers cannot view another customer order', function () {
    [$variant, $zone] = makeCheckoutFixtures();
    $customer = User::factory()->create();
    $this->actingAs($customer, 'customer');
    $this->post(route('cart.items.store'), [
        'product_variant_id' => $variant->id,
        'quantity' => 1,
    ]);
    $this->post(route('checkout.store'), validCheckoutPayload($zone->id));
    $order = Order::query()->sole();

    $this->actingAs(User::factory()->create(), 'customer')
        ->get(route('customer.orders.show', $order->public_id))
        ->assertNotFound();
});

test('the last administrator cannot be removed from the admin role', function () {
    $admin = Admin::factory()->create();
    $role = Role::factory()->create(['slug' => 'admin']);
    $permission = Permission::factory()->create(['slug' => 'staff.manage']);
    $role->permissions()->attach($permission);
    $admin->roles()->attach($role);

    $this->actingAs($admin, 'admin')
        ->put(route('admin.staff.roles.update', $admin), ['role_ids' => []])
        ->assertSessionHasErrors([
            'role_ids' => 'The last administrator cannot be removed.',
        ]);

    $this->assertDatabaseHas('admin_role', ['role_id' => $role->id, 'admin_id' => $admin->id]);
});

test('fulfillment consumes reserved inventory and marks cash payment paid on delivery', function () {
    [$variant, $zone] = makeCheckoutFixtures();
    $customer = User::factory()->create();
    $this->actingAs($customer, 'customer');
    $this->post(route('cart.items.store'), [
        'product_variant_id' => $variant->id,
        'quantity' => 2,
    ])->assertRedirect(route('cart.index'));
    $this->post(route('checkout.store'), validCheckoutPayload($zone->id));
    $order = Order::query()->sole();

    $admin = Admin::factory()->create();
    $role = Role::factory()->create();
    $permission = Permission::factory()->create(['slug' => 'orders.manage']);
    $role->permissions()->attach($permission);
    $admin->roles()->attach($role);
    $this->actingAs($admin, 'admin');

    foreach ([
        OrderStatus::Confirmed,
        OrderStatus::Processing,
        OrderStatus::Shipped,
        OrderStatus::Delivered,
    ] as $status) {
        $this->patch(route('admin.orders.status.update', $order->public_id), [
            'status' => $status->value,
        ])->assertRedirect();
    }

    $this->assertDatabaseHas('orders', [
        'id' => $order->id,
        'status' => OrderStatus::Delivered->value,
        'payment_status' => PaymentStatus::Paid->value,
    ]);
    $this->assertDatabaseHas('product_variants', [
        'id' => $variant->id,
        'stock_on_hand' => 8,
        'stock_reserved' => 0,
    ]);
    $this->assertDatabaseHas('stock_reservations', [
        'order_id' => $order->id,
        'status' => ReservationStatus::Consumed->value,
    ]);
    $this->assertDatabaseHas('payments', [
        'order_id' => $order->id,
        'status' => PaymentStatus::Paid->value,
    ]);
    $this->assertDatabaseCount('order_status_histories', 5);
    $this->assertDatabaseHas('order_status_histories', [
        'order_id' => $order->id,
        'admin_id' => $admin->id,
        'from_status' => OrderStatus::Pending->value,
        'to_status' => OrderStatus::Confirmed->value,
    ]);
});

test('database seeding provisions catalog data without resetting manually adjusted stock', function () {
    $this->seed();

    $variant = ProductVariant::query()->where('sku', 'ACHAR-MANGO-250')->sole();
    $variant->update(['stock_on_hand' => 7]);

    $this->seed();

    expect($variant->refresh()->stock_on_hand)->toBe(7);
    $this->assertDatabaseCount('products', 4);
    $this->assertDatabaseCount('product_variants', 12);
    $this->assertDatabaseHas('stock_movements', [
        'product_variant_id' => $variant->id,
        'type' => 'opening_balance',
        'quantity_delta' => 50,
    ]);
    $this->assertDatabaseHas('roles', ['slug' => 'admin']);
});

test('a seeded coupon order can be fulfilled, reviewed, and approved without losing stock history', function () {
    $this->seed();

    $variant = ProductVariant::query()
        ->where('sku', 'ACHAR-MANGO-250')
        ->sole();
    $zone = ShippingZone::query()
        ->where('name', 'ঢাকার ভেতরে')
        ->sole();
    $coupon = Coupon::query()->where('code', 'ACHAR10')->sole();
    $customer = User::factory()->create(['email_verified_at' => now()]);

    $this->actingAs($customer, 'customer')
        ->post(route('cart.items.store'), [
            'product_variant_id' => $variant->id,
            'quantity' => 1,
        ])
        ->assertRedirect(route('cart.index'));

    $this->post(route('checkout.store'), [
        ...validCheckoutPayload($zone->id),
        'coupon_code' => $coupon->code,
    ])->assertRedirect()->assertSessionHasNoErrors();

    $order = Order::query()->sole();

    expect($order->subtotal_poysha)->toBe(18000)
        ->and($order->discount_poysha)->toBe(1800)
        ->and($order->shipping_poysha)->toBe(6000)
        ->and($order->total_poysha)->toBe(22200);
    $this->assertDatabaseHas('product_variants', [
        'id' => $variant->id,
        'stock_on_hand' => 50,
        'stock_reserved' => 1,
    ]);
    $this->assertDatabaseHas('coupons', [
        'id' => $coupon->id,
        'usage_count' => 1,
    ]);

    $admin = Admin::factory()->create();
    $role = Role::factory()->create();
    $permissions = Permission::query()
        ->whereIn('slug', ['orders.manage', 'reviews.moderate'])
        ->pluck('id');
    $role->permissions()->attach($permissions->all());
    $admin->roles()->attach($role);

    $this->actingAs($admin, 'admin');
    foreach ([
        OrderStatus::Confirmed,
        OrderStatus::Processing,
        OrderStatus::Shipped,
        OrderStatus::Delivered,
    ] as $status) {
        $this->patch(route('admin.orders.status.update', $order->public_id), [
            'status' => $status->value,
        ])->assertRedirect();
    }

    $this->assertDatabaseHas('orders', [
        'id' => $order->id,
        'status' => OrderStatus::Delivered->value,
        'payment_status' => PaymentStatus::Paid->value,
    ]);
    $this->assertDatabaseHas('product_variants', [
        'id' => $variant->id,
        'stock_on_hand' => 49,
        'stock_reserved' => 0,
    ]);
    $this->assertDatabaseHas('stock_reservations', [
        'order_id' => $order->id,
        'quantity' => 1,
        'status' => ReservationStatus::Consumed->value,
    ]);

    $this->actingAs($customer, 'customer')
        ->post(route('products.reviews.store', $variant->product->slug), [
            'rating' => 5,
            'title' => 'Fresh and delicious',
            'body' => 'A lovely balance of sweet and tangy.',
        ])
        ->assertRedirect();

    $review = Review::query()->sole();
    $this->assertDatabaseHas('reviews', [
        'id' => $review->id,
        'status' => 'pending',
        'rating' => 5,
    ]);

    $this->actingAs($admin, 'admin')
        ->patch(route('admin.reviews.update', $review), [
            'status' => 'approved',
        ])
        ->assertRedirect();

    $this->assertDatabaseHas('reviews', [
        'id' => $review->id,
        'status' => 'approved',
    ]);
    $this->assertDatabaseHas('stock_movements', [
        'product_variant_id' => $variant->id,
        'type' => 'fulfilled',
        'quantity_delta' => -1,
    ]);
});
