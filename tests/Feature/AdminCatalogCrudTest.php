<?php

use App\Models\Admin;
use App\Models\Coupon;
use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\Role;
use App\Models\ShippingZone;
use App\Models\StockMovement;
use App\Models\StoreSetting;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

function makeAdminWithPermissions(array $permissionSlugs): Admin
{
    $admin = Admin::factory()->create();
    $role = Role::factory()->create();
    $permissions = collect($permissionSlugs)->map(
        fn (string $slug): Permission => Permission::factory()->create([
            'name' => $slug,
            'slug' => $slug,
        ]),
    );
    $role->permissions()->attach($permissions->pluck('id')->all());
    $admin->roles()->attach($role);

    return $admin;
}

test('store administrators can configure public WhatsApp and Messenger links', function () {
    $admin = makeAdminWithPermissions(['settings.manage']);

    $this->actingAs($admin, 'admin')
        ->put(route('admin.settings.update'), [
            'store_name' => 'Ghorer Achar',
            'support_email' => null,
            'support_phone' => null,
            'whatsapp_number' => '+8801700000000',
            'messenger_url' => 'https://m.me/ghorerachar',
            'free_shipping_threshold_poysha' => 150000,
        ])
        ->assertRedirect(route('admin.settings.edit'));

    expect(StoreSetting::setting('whatsapp_number'))->toBe('+8801700000000')
        ->and(StoreSetting::setting('messenger_url'))->toBe('https://m.me/ghorerachar');

    $this->get(route('home'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('contactChannels.whatsappNumber', '+8801700000000')
            ->where('contactChannels.messengerUrl', 'https://m.me/ghorerachar'));
});

test('store settings reject insecure Messenger links without saving them', function () {
    $admin = makeAdminWithPermissions(['settings.manage']);

    $this->actingAs($admin, 'admin')
        ->put(route('admin.settings.update'), [
            'store_name' => 'Ghorer Achar',
            'support_email' => null,
            'support_phone' => null,
            'whatsapp_number' => null,
            'messenger_url' => 'http://m.me/ghorerachar',
            'free_shipping_threshold_poysha' => 150000,
        ])
        ->assertSessionHasErrors('messenger_url');

    expect(StoreSetting::query()->whereKey('messenger_url')->exists())->toBeFalse();
});

test('store settings reject malformed WhatsApp numbers without saving them', function () {
    $admin = makeAdminWithPermissions(['settings.manage']);

    $this->actingAs($admin, 'admin')
        ->put(route('admin.settings.update'), [
            'store_name' => 'Ghorer Achar',
            'support_email' => null,
            'support_phone' => null,
            'whatsapp_number' => '01700000000',
            'messenger_url' => null,
            'free_shipping_threshold_poysha' => 150000,
        ])
        ->assertSessionHasErrors('whatsapp_number');

    expect(StoreSetting::query()->whereKey('whatsapp_number')->exists())->toBeFalse();
});

test('resource lists and create and edit pages are separate admin screens', function () {
    $admin = makeAdminWithPermissions([
        'catalog.view',
        'catalog.manage',
        'coupons.manage',
        'shipping.manage',
    ]);
    $category = ProductCategory::factory()->create();
    $product = Product::factory()->for($category, 'category')->create();
    ProductVariant::factory()->for($product)->create();
    $coupon = Coupon::factory()->create();
    $zone = ShippingZone::factory()->create();

    $this->actingAs($admin, 'admin');

    $this->get(route('admin.products.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/index')
            ->where('canManage', true)
            ->has('products.data', 1));
    $this->get(route('admin.products.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/create')
            ->has('categories'));
    $this->get(route('admin.products.edit', $product))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/edit')
            ->where('product.id', $product->id)
            ->has('product.variants', 1));
    $this->get(route('admin.categories.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/categories/create'));
    $this->get(route('admin.categories.edit', $category))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/categories/edit')
            ->where('category.id', $category->id));
    $this->get(route('admin.coupons.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/coupons/create'));
    $this->get(route('admin.coupons.edit', $coupon))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/coupons/edit')
            ->where('coupon.id', $coupon->id));
    $this->get(route('admin.shipping-zones.create'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('admin/shipping-zones/create'));
    $this->get(route('admin.shipping-zones.edit', $zone))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/shipping-zones/edit')
            ->where('zone.id', $zone->id));
});

test('product managers can create and edit products and their variants', function () {
    $admin = makeAdminWithPermissions(['catalog.manage']);
    $category = ProductCategory::factory()->create();
    $payload = [
        'category_id' => $category->id,
        'name' => 'Mango Chutney',
        'name_bn' => 'আমের আচার',
        'slug' => 'mango-chutney',
        'sku' => 'MANGO-ACHAR',
        'status' => 'published',
        'short_description' => 'Sweet and tangy mango achar.',
        'short_description_bn' => 'মিষ্টি ও টক স্বাদের আমের আচার।',
        'description' => 'Made in small batches.',
        'description_bn' => 'ছোট ব্যাচে তৈরি।',
        'ingredients' => 'Mango, mustard oil, spices.',
        'storage_instructions' => 'Keep sealed and refrigerated after opening.',
        'seo_title' => 'Mango Achar',
        'seo_description' => 'Homemade mango achar.',
        'is_featured' => true,
        'variants' => [
            [
                'name' => '250g Jar',
                'size_label' => '250g',
                'sku' => 'MANGO-ACHAR-250',
                'weight_grams' => 250,
                'price_poysha' => 18000,
                'compare_at_price_poysha' => 20000,
                'stock_on_hand' => 10,
                'is_active' => true,
            ],
        ],
    ];

    $this->actingAs($admin, 'admin')
        ->post(route('admin.products.store'), $payload)
        ->assertRedirect(route('admin.products.index'));

    $product = Product::query()->where('slug', 'mango-chutney')->sole();
    $variant = $product->variants()->sole();

    $this->assertDatabaseHas('product_variants', [
        'id' => $variant->id,
        'price_poysha' => 18000,
        'stock_on_hand' => 10,
    ]);

    $this->put(route('admin.products.update', $product), [
        ...$payload,
        'name' => 'Updated Mango Achar',
        'variants' => [
            [
                'id' => $variant->id,
                'name' => '250g Jar',
                'size_label' => '250g',
                'sku' => 'MANGO-ACHAR-250',
                'weight_grams' => 250,
                'price_poysha' => 19000,
                'compare_at_price_poysha' => 21000,
                'stock_on_hand' => 12,
                'is_active' => true,
            ],
        ],
    ])->assertRedirect(route('admin.products.index'));

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'name' => 'Updated Mango Achar',
    ]);
    $this->assertDatabaseHas('product_variants', [
        'id' => $variant->id,
        'price_poysha' => 19000,
        'stock_on_hand' => 12,
    ]);
    $this->assertDatabaseHas('stock_movements', [
        'product_variant_id' => $variant->id,
        'quantity_delta' => 2,
    ]);
});

test('product search filters the list without showing the create form inline', function () {
    $admin = makeAdminWithPermissions(['catalog.view']);
    Product::factory()->create(['name' => 'Mango Achar', 'sku' => 'MANGO']);
    Product::factory()->create(['name' => 'Olive Achar', 'sku' => 'OLIVE']);

    $this->actingAs($admin, 'admin')
        ->get(route('admin.products.index', ['q' => 'MANGO']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/index')
            ->where('products.data.0.name', 'Mango Achar')
            ->has('products.data', 1)
            ->where('canManage', false)
            ->where('filters.q', 'MANGO'));
});

test('catalog managers can update publication status from the product list', function () {
    $admin = makeAdminWithPermissions(['catalog.view', 'catalog.manage']);
    $product = Product::factory()->create([
        'status' => 'draft',
        'name_bn' => 'পণ্য',
        'short_description_bn' => 'বাংলা বিবরণ',
        'description_bn' => 'বাংলা বিস্তারিত',
    ]);
    $variant = ProductVariant::factory()
        ->for($product)
        ->create(['stock_on_hand' => 0, 'is_active' => true]);

    $this->actingAs($admin, 'admin')
        ->get(route('admin.products.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/products/index')
            ->where('canManage', true));

    $this->patch(route('admin.products.status.update', $product), [
        'status' => 'published',
    ])->assertRedirect();

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'status' => 'published',
    ]);
    $this->assertDatabaseHas('product_variants', [
        'id' => $variant->id,
        'is_active' => true,
    ]);
});

test('catalog managers cannot publish a product without its Bengali translations', function () {
    $admin = makeAdminWithPermissions(['catalog.manage']);
    $product = Product::factory()->create(['status' => 'draft']);

    $this->actingAs($admin, 'admin')
        ->patch(route('admin.products.status.update', $product), [
            'status' => 'published',
        ])
        ->assertSessionHasErrors(['name_bn', 'short_description_bn', 'description_bn']);

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'status' => 'draft',
    ]);
});

test('invalid product publication status is rejected', function () {
    $admin = makeAdminWithPermissions(['catalog.manage']);
    $product = Product::factory()->create(['status' => 'draft']);

    $this->actingAs($admin, 'admin')
        ->patch(route('admin.products.status.update', $product), [
            'status' => 'live',
        ])
        ->assertSessionHasErrors('status');

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'status' => 'draft',
    ]);
});

test('admins without catalog management permission cannot change product publication status', function () {
    $admin = makeAdminWithPermissions(['catalog.view']);
    $product = Product::factory()->create(['status' => 'published']);

    $this->actingAs($admin, 'admin')
        ->patch(route('admin.products.status.update', $product), [
            'status' => 'archived',
        ])
        ->assertForbidden();

    $this->assertDatabaseHas('products', [
        'id' => $product->id,
        'status' => 'published',
    ]);
});

test('product images upload on create and method-spoofed update', function () {
    Storage::fake('public');

    $admin = makeAdminWithPermissions(['catalog.manage']);
    $category = ProductCategory::factory()->create();
    $payload = [
        'category_id' => $category->id,
        'name' => 'Mango Upload Test',
        'name_bn' => 'আমের আচার',
        'slug' => 'mango-upload-test',
        'sku' => 'MANGO-UPLOAD',
        'status' => 'published',
        'short_description' => 'Fresh mango achar.',
        'short_description_bn' => 'তাজা আমের আচার।',
        'description' => 'Made in small batches.',
        'description_bn' => 'ছোট ব্যাচে তৈরি।',
        'ingredients' => 'Mango, mustard oil, spices.',
        'storage_instructions' => 'Keep sealed.',
        'seo_title' => 'Mango Achar',
        'seo_description' => 'Fresh mango achar.',
        'is_featured' => false,
        'variants' => [
            [
                'name' => '250g Jar',
                'size_label' => '250g',
                'sku' => 'MANGO-UPLOAD-250',
                'weight_grams' => 250,
                'price_poysha' => 18000,
                'compare_at_price_poysha' => null,
                'stock_on_hand' => 0,
                'is_active' => true,
            ],
        ],
    ];

    $this->actingAs($admin, 'admin')
        ->post(route('admin.products.store'), [
            ...$payload,
            'images' => [UploadedFile::fake()->image('mango.jpg')],
        ])
        ->assertRedirect(route('admin.products.index'));

    $product = Product::query()->where('slug', 'mango-upload-test')->sole();
    $variant = $product->variants()->sole();
    $firstImage = $product->images()->sole();

    Storage::disk('public')->assertExists($firstImage->path);

    $this->post(route('admin.products.update', $product), [
        '_method' => 'PUT',
        ...$payload,
        'name' => 'Updated Mango Upload Test',
        'variants' => [
            [
                'id' => $variant->id,
                'name' => '250g Jar',
                'size_label' => '250g',
                'sku' => 'MANGO-UPLOAD-250',
                'weight_grams' => 250,
                'price_poysha' => 18000,
                'compare_at_price_poysha' => null,
                'stock_on_hand' => 0,
                'is_active' => true,
            ],
        ],
        'images' => [UploadedFile::fake()->image('mango-detail.png')],
    ])->assertRedirect(route('admin.products.index'));

    expect($product->refresh()->images)->toHaveCount(2);
    $product->images->each(
        fn (ProductImage $image) => Storage::disk('public')->assertExists($image->path),
    );
});

test('invalid product images are rejected without creating the product', function () {
    Storage::fake('public');

    $admin = makeAdminWithPermissions(['catalog.manage']);
    $category = ProductCategory::factory()->create();

    $this->actingAs($admin, 'admin')
        ->post(route('admin.products.store'), [
            'category_id' => $category->id,
            'name' => 'Invalid Image Product',
            'slug' => 'invalid-image-product',
            'sku' => 'INVALID-IMAGE',
            'status' => 'published',
            'variants' => [
                [
                    'name' => '250g Jar',
                    'size_label' => '250g',
                    'sku' => 'INVALID-IMAGE-250',
                    'weight_grams' => 250,
                    'price_poysha' => 18000,
                    'stock_on_hand' => 0,
                ],
            ],
            'images' => [UploadedFile::fake()->create('notes.txt', 1, 'text/plain')],
        ])
        ->assertSessionHasErrors('images.0');

    $this->assertDatabaseMissing('products', ['slug' => 'invalid-image-product']);
    expect(Storage::disk('public')->allFiles())->toBe([]);
});

test('catalog managers can delete products without order or inventory history', function () {
    Storage::fake('public');

    $admin = makeAdminWithPermissions(['catalog.manage']);
    $product = Product::factory()->create();
    $imagePath = 'products/delete-product.webp';
    Storage::disk('public')->put($imagePath, 'image');
    ProductImage::factory()->for($product)->create(['path' => $imagePath]);

    $this->actingAs($admin, 'admin')
        ->delete(route('admin.products.destroy', $product))
        ->assertRedirect(route('admin.products.index'));

    $this->assertDatabaseMissing('products', ['id' => $product->id]);
    $this->assertDatabaseMissing('product_images', ['path' => $imagePath]);
    Storage::disk('public')->assertMissing($imagePath);
});

test('products with inventory history cannot be deleted', function () {
    $admin = makeAdminWithPermissions(['catalog.manage']);
    $product = Product::factory()->create();
    $variant = ProductVariant::factory()
        ->for($product)
        ->create(['stock_on_hand' => 0, 'stock_reserved' => 0]);
    StockMovement::factory()->for($variant, 'variant')->create();

    $this->actingAs($admin, 'admin')
        ->delete(route('admin.products.destroy', $product))
        ->assertSessionHasErrors('product');

    $this->assertModelExists($product);
});

test('admins without catalog management permission cannot delete products', function () {
    $admin = Admin::factory()->create();
    $product = Product::factory()->create();

    $this->actingAs($admin, 'admin')
        ->delete(route('admin.products.destroy', $product))
        ->assertForbidden();

    $this->assertModelExists($product);
});

test('catalog managers can create and update categories from separate forms', function () {
    $admin = makeAdminWithPermissions(['catalog.manage']);

    $this->actingAs($admin, 'admin')
        ->post(route('admin.categories.store'), [
            'name' => 'Fruit Achar',
            'name_bn' => 'ফলের আচার',
            'slug' => 'fruit-achar-test',
            'description' => 'Fruit-based pickles.',
            'description_bn' => 'ফল দিয়ে তৈরি আচার।',
            'search_aliases' => ['fruit achar', 'ফলের আচার'],
            'seo_title' => 'Fruit Achar',
            'seo_description' => 'Homemade fruit achar.',
            'sort_order' => 2,
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.categories.index'));

    $category = ProductCategory::query()
        ->where('slug', 'fruit-achar-test')
        ->sole();

    $this->put(route('admin.categories.update', $category), [
        'name' => 'Seasonal Fruit Achar',
        'slug' => 'seasonal-fruit-achar',
        'description' => 'Updated description.',
        'sort_order' => 3,
        'is_active' => false,
    ])->assertRedirect(route('admin.categories.index'));

    $this->assertDatabaseHas('product_categories', [
        'id' => $category->id,
        'name' => 'Seasonal Fruit Achar',
        'slug' => 'seasonal-fruit-achar',
        'is_active' => false,
    ]);
    expect($category->refresh()->search_aliases)->toBe(['fruit achar', 'ফলের আচার']);
});

test('coupon managers can create and update coupon rules', function () {
    $admin = makeAdminWithPermissions(['coupons.manage']);

    $this->actingAs($admin, 'admin')
        ->post(route('admin.coupons.store'), [
            'code' => 'NEW10',
            'discount_type' => 'percentage',
            'value' => 10,
            'minimum_subtotal_poysha' => 10000,
            'usage_limit' => 25,
            'starts_at' => null,
            'expires_at' => null,
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.coupons.index'));

    $coupon = Coupon::query()->where('code', 'NEW10')->sole();

    $this->put(route('admin.coupons.update', $coupon), [
        'code' => 'NEW15',
        'discount_type' => 'percentage',
        'value' => 15,
        'minimum_subtotal_poysha' => 20000,
        'usage_limit' => 30,
        'starts_at' => null,
        'expires_at' => null,
        'is_active' => false,
    ])->assertRedirect(route('admin.coupons.index'));

    $this->assertDatabaseHas('coupons', [
        'id' => $coupon->id,
        'code' => 'NEW15',
        'value' => 15,
        'minimum_subtotal_poysha' => 20000,
        'usage_limit' => 30,
        'is_active' => false,
        'usage_count' => 0,
    ]);
});

test('shipping managers can create and update delivery zones', function () {
    $admin = makeAdminWithPermissions(['shipping.manage']);

    $this->actingAs($admin, 'admin')
        ->post(route('admin.shipping-zones.store'), [
            'name' => 'Test zone',
            'regions' => ['Dhaka', 'Gazipur'],
            'delivery_charge_poysha' => 7000,
            'free_shipping_threshold_poysha' => 100000,
            'is_active' => true,
        ])
        ->assertRedirect(route('admin.shipping-zones.index'));

    $zone = ShippingZone::query()->where('name', 'Test zone')->sole();

    $this->put(route('admin.shipping-zones.update', $zone), [
        'name' => 'Updated test zone',
        'regions' => ['Dhaka', 'Narayanganj'],
        'delivery_charge_poysha' => 8000,
        'free_shipping_threshold_poysha' => 120000,
        'is_active' => false,
    ])->assertRedirect(route('admin.shipping-zones.index'));

    $this->assertDatabaseHas('shipping_zones', [
        'id' => $zone->id,
        'name' => 'Updated test zone',
        'delivery_charge_poysha' => 8000,
        'free_shipping_threshold_poysha' => 120000,
        'is_active' => false,
    ]);
    expect($zone->refresh()->regions)->toBe(['Dhaka', 'Narayanganj']);
});

test('admins without catalog management permission cannot open product forms', function () {
    $admin = Admin::factory()->create();

    $this->actingAs($admin, 'admin')
        ->get(route('admin.products.create'))
        ->assertForbidden();
});
