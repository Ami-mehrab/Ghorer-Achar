<?php

use App\Mail\ContactMessage;
use App\Models\Order;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\StoreSetting;
use Database\Seeders\HomeBannerSeeder;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;

test('homepage, product catalog and category pages use published inventory', function () {
    $this->withSession(['locale' => 'en']);
    $category = ProductCategory::factory()->create([
        'name' => 'Mango achar',
        'slug' => 'mango-achar',
    ]);
    $product = Product::factory()->for($category, 'category')->create([
        'name' => 'Homestyle mango achar',
        'slug' => 'homestyle-mango-achar',
        'is_featured' => true,
    ]);
    ProductVariant::factory()->for($product)->create([
        'stock_on_hand' => 12,
        'stock_reserved' => 0,
    ]);
    ProductImage::factory()->for($product)->create([
        'path' => 'images/products/mango.jpg',
        'alt_text' => 'Mango achar in a jar',
        'is_primary' => true,
    ]);

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('storefront/home')
            ->where('featured_products.0.name', $product->name)
            ->where('categories.0.slug', $category->slug));

    $this->get(route('products.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('storefront/index')
            ->where('products.data.0.name', $product->name));

    $this->get(route('categories.show', $category->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('storefront/index')
            ->where('category.slug', $category->slug)
            ->where('products.data.0.name', $product->name)
            ->where(
                'products.data.0.images.0.url',
                asset('images/products/mango.jpg'),
            ));
});

test('homepage loads public bilingual banners and only public contact channels', function () {
    StoreSetting::query()->create([
        'key' => 'home_banners',
        'value' => [[
            'key' => 'mango-achar',
            'image' => 'images/banners/aamer-achar.svg',
            'eyebrow' => ['bn' => 'আমের স্বাদ', 'en' => 'Mango season'],
            'headline' => ['bn' => 'আমের', 'en' => 'Mango'],
            'emphasis' => ['bn' => 'আচার', 'en' => 'achar'],
            'description' => ['bn' => 'ঘরের স্বাদ', 'en' => 'A taste of home'],
            'cta' => ['bn' => 'দেখুন', 'en' => 'Shop now'],
            'category_slug' => 'mango-achar',
        ]],
        'is_public' => true,
    ]);
    StoreSetting::query()->create([
        'key' => 'whatsapp_number',
        'value' => '+8801700000000',
        'is_public' => true,
    ]);
    StoreSetting::query()->create([
        'key' => 'messenger_url',
        'value' => 'https://m.me/private-page',
        'is_public' => false,
    ]);

    $this->withSession(['locale' => 'en'])
        ->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('home_banners.0.headline.en', 'Mango')
            ->where('home_banners.0.image_url', asset('images/banners/aamer-achar.svg'))
            ->where('contactChannels.whatsappNumber', '+8801700000000')
            ->where('contactChannels.messengerUrl', null));
});

test('home banner seeder stores bilingual mango and jolpai campaigns', function () {
    $this->seed(HomeBannerSeeder::class);

    $this->withSession(['locale' => 'bn'])
        ->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('home_banners.0.headline.bn', 'মিষ্টি-ঝাল আমের')
            ->where('home_banners.0.category_slug', 'mango')
            ->where('home_banners.1.headline.bn', 'জলপাইয়ের')
            ->where('home_banners.1.category_slug', 'jolpai')
            ->where('home_banners.1.image_url', asset('images/banners/jolpai-achar.svg')));

    $this->assertDatabaseHas('store_settings', [
        'key' => 'home_banners',
        'is_public' => true,
    ]);
});

test('product landing pages load their database content and canonical url', function () {
    $this->withSession(['locale' => 'en']);
    $product = Product::factory()->create([
        'name' => 'Garlic achar',
        'slug' => 'garlic-achar',
        'seo_title' => 'Small-batch garlic achar',
        'seo_description' => 'A savory homemade garlic achar.',
    ]);
    $variant = ProductVariant::factory()->for($product)->create([
        'size_label' => '300g',
        'price_poysha' => 24000,
        'compare_at_price_poysha' => 28000,
    ]);
    ProductImage::factory()->for($product)->create([
        'path' => 'images/products/aam-jhal.jpg',
        'is_primary' => true,
    ]);

    $this->get(route('products.landing', $product->slug))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('storefront/products/show')
            ->where('product.name', $product->name)
            ->where('product.variants.0.id', $variant->id)
            ->where('product.variants.0.price_poysha', 24000)
            ->where('product.images.0.url', asset('images/products/aam-jhal.jpg'))
            ->where('product.og_image', asset('images/products/aam-jhal.jpg'))
            ->where('canonical_url', route('products.landing', $product->slug)));
});

test('unpublished products and inactive categories are not publicly visible', function () {
    $product = Product::factory()->create(['status' => 'draft']);
    $category = ProductCategory::factory()->create(['is_active' => false]);

    $this->get(route('products.landing', $product->slug))->assertNotFound();
    $this->get(route('categories.show', $category->slug))->assertNotFound();
});

test('guests can find their order using its reference and checkout phone', function () {
    $order = Order::factory()->create([
        'customer_phone' => '+8801700000000',
    ]);

    $this->get(route('orders.track'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('storefront/tracking'));

    $response = $this->post(route('orders.track.store'), [
        'order_id' => $order->public_id,
        'customer_phone' => '+8801700000000',
    ]);

    $response->assertRedirect();
    expect($response->headers->get('Location'))
        ->toContain(route('orders.confirmation', $order->public_id));
});

test('order tracking does not disclose orders when the phone does not match', function () {
    $order = Order::factory()->create([
        'customer_phone' => '+8801700000000',
    ]);

    $this->post(route('orders.track.store'), [
        'order_id' => $order->public_id,
        'customer_phone' => '+8801800000000',
    ])->assertSessionHasErrors([
        'order_id' => 'We could not verify that order. Check the order ID and phone number.',
    ]);
});

test('contact messages are sent only to the configured store support address', function () {
    StoreSetting::query()->create([
        'key' => 'support_email',
        'value' => 'support@example.test',
        'is_public' => true,
    ]);
    Mail::fake();

    $this->post(route('contact.store'), [
        'name' => 'Ayesha Rahman',
        'email' => 'ayesha@example.test',
        'message' => 'I have a question about my order.',
    ])->assertSessionHasNoErrors();

    Mail::assertSent(
        ContactMessage::class,
        fn (ContactMessage $message): bool => $message->hasTo('support@example.test')
            && $message->senderEmail === 'ayesha@example.test'
            && $message->body === 'I have a question about my order.',
    );
});

test('contact messages are not sent when the support destination is missing', function () {
    StoreSetting::query()->create([
        'key' => 'support_email',
        'value' => '',
        'is_public' => true,
    ]);
    Mail::fake();

    $this->post(route('contact.store'), [
        'name' => 'Ayesha Rahman',
        'email' => 'ayesha@example.test',
        'message' => 'I have a question about my order.',
    ])->assertSessionHasErrors([
        'contact' => 'The contact form is temporarily unavailable. Please try again later.',
    ]);

    Mail::assertNothingOutgoing();
});
