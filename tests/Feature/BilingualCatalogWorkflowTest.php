<?php

use App\Models\Admin;
use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\Role;
use Database\Seeders\AcharKnowledgePackSeeder;
use Database\Seeders\BilingualCatalogContentSeeder;
use Illuminate\Http\Client\Request as ClientRequest;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;

test('new visitors see a clear Bengali translation gap instead of English catalog text', function () {
    $category = ProductCategory::factory()->create([
        'name' => 'Mango achar',
    ]);
    $product = Product::factory()
        ->for($category, 'category')
        ->create(['name' => 'Green mango achar']);
    ProductVariant::factory()->for($product)->create();

    $this->get(route('products.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'bn')
            ->where('products.data.0.name', 'বাংলা অনুবাদ অনুপস্থিত')
            ->where('products.data.0.translation_missing', true)
            ->where('categories.0.name', 'বাংলা অনুবাদ অনুপস্থিত')
            ->where('categories.0.translation_missing', true));
});

test('known legacy catalog entries receive Bengali content without overwriting existing translations', function () {
    $category = ProductCategory::factory()->create([
        'name' => 'ফলের আচার',
        'slug' => 'fruit-achar',
        'description' => 'বাছাই করা ফল দিয়ে অল্প পরিমাণে তৈরি টক-মজার আচার।',
    ]);
    $product = Product::factory()
        ->for($category, 'category')
        ->create([
            'name' => 'মসলাদার জলপাইয়ের আচার',
            'slug' => 'olive-achar',
            'description' => 'সরিষার তেলের মৃদু ঝাঁজ ও সুগন্ধি মসলায় তৈরি মজাদার জলপাইয়ের আচার।',
            'short_description_bn' => null,
            'description_bn' => null,
            'ingredients_bn' => null,
            'storage_instructions_bn' => null,
        ]);
    ProductVariant::factory()->for($product)->create();

    $this->seed(BilingualCatalogContentSeeder::class);

    expect($product->fresh()->name)->toBe('Spiced Olive Achar')
        ->and($product->fresh()->description)
        ->toBe('A savory olive pickle with a balanced blend of aromatic spices and the gentle warmth of mustard oil.');

    $this->get(route('products.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('products.data.0.name', 'মশলাদার অলিভ আচার')
            ->where('products.data.0.short_description', 'সুগন্ধি ও ভারসাম্যপূর্ণ মসলায় তৈরি মজাদার সবুজ অলিভের আচার।')
            ->where('categories.0.name', 'ফলের আচার'));

    $this->withSession(['locale' => 'en'])
        ->get(route('products.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('products.data.0.name', 'Spiced Olive Achar')
            ->where('categories.0.name', 'Fruit Achar'));

    $product->update([
        'name_bn' => 'নিজস্ব অলিভ আচার',
        'search_aliases' => ['merchant olive alias'],
    ]);
    $category->update([
        'name_bn' => 'নিজস্ব ফলের বিভাগ',
        'search_aliases' => ['merchant category alias'],
    ]);

    $this->seed(BilingualCatalogContentSeeder::class);

    expect($product->fresh()->name_bn)->toBe('নিজস্ব অলিভ আচার')
        ->and($product->fresh()->search_aliases)->toContain('merchant olive alias')
        ->and($category->fresh()->name_bn)->toBe('নিজস্ব ফলের বিভাগ')
        ->and($category->fresh()->search_aliases)->toContain('merchant category alias');
});

test('catalog search accepts Bengali names and English transliteration aliases while excluding demo products', function () {
    $category = ProductCategory::factory()->create([
        'name' => 'Fruit achar',
        'name_bn' => 'ফলের আচার',
        'search_aliases' => ['fruit achar', 'jolpaiyer achar', 'ফলের আচার'],
    ]);
    $product = Product::factory()
        ->for($category, 'category')
        ->create([
            'name' => 'Spicy mango achar',
            'name_bn' => 'ঝাল আমের আচার',
            'search_aliases' => ['aam jhal', 'aamer achar', 'ঝাল আম'],
        ]);
    ProductVariant::factory()->for($product)->create();

    $demo = Product::factory()
        ->for($category, 'category')
        ->create([
            'name' => 'Demo aam jhal',
            'name_bn' => 'ডেমো ঝাল আম',
            'catalog_metadata' => ['is_demo_data' => true],
        ]);
    ProductVariant::factory()->for($demo)->create();

    $this->get(route('products.index', ['q' => 'ঝাল আম']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('products.data', 1)
            ->where('products.data.0.id', $product->id)
            ->where('products.data.0.name', 'ঝাল আমের আচার'));

    $this->get(route('products.index', ['q' => 'aam jhal']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('products.data', 1)
            ->where('products.data.0.id', $product->id));

    $this->get(route('products.index', ['q' => 'jolpaiyer achar']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('products.data', 1)
            ->where('products.data.0.id', $product->id));
});

test('visitors can persist their preferred storefront language', function () {
    $this->post(route('locale.update'), ['locale' => 'en'])
        ->assertRedirect();

    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('locale', 'en'));
});

test('knowledge pack seeding is repeatable and keeps all demo products unpublished', function () {
    $this->seed(AcharKnowledgePackSeeder::class);
    $this->seed(AcharKnowledgePackSeeder::class);

    expect(ProductCategory::query()->count())->toBe(9)
        ->and(Product::query()->count())->toBe(6)
        ->and(ProductVariant::query()->count())->toBe(6)
        ->and(ProductImage::query()->count())->toBe(6);

    $product = Product::query()->where('source_id', 'ACH-001')->sole();

    expect($product->status->value)->toBe('draft')
        ->and($product->catalog_metadata['is_demo_data'])->toBeTrue()
        ->and($product->ingredients)->toBeNull()
        ->and($product->images()->sole()->path)->toBe('images/products/aam-jhal.jpg');
});

test('assistant refuses requests when its server-side provider is not configured', function () {
    config([
        'services.ai.api_key' => null,
        'services.ai.base_url' => null,
        'services.ai.model' => null,
    ]);

    $this->postJson(route('assistant.ask'), ['question' => 'What is jolpai achar?'])
        ->assertServiceUnavailable()
        ->assertJsonStructure(['message']);
});

test('authorized catalog managers can request a Bengali translation preview', function () {
    config([
        'services.ai.api_key' => 'test-key',
        'services.ai.base_url' => 'https://ai.example.test/v1',
        'services.ai.model' => 'test-model',
    ]);
    Http::fake([
        '*' => Http::response([
            'choices' => [
                [
                    'message' => [
                        'content' => '{"name":"আমের আচার"}',
                    ],
                ],
            ],
        ]),
    ]);

    $permission = Permission::factory()->create([
        'name' => 'catalog.manage',
        'slug' => 'catalog.manage',
    ]);
    $role = Role::factory()->create();
    $role->permissions()->attach($permission);
    $admin = Admin::factory()->create();
    $admin->roles()->attach($role);

    $this->actingAs($admin, 'admin')
        ->postJson(route('admin.translations.preview'), [
            'texts' => ['name' => 'Mango Achar'],
        ])
        ->assertOk()
        ->assertJsonPath('translations.name', 'আমের আচার');

    Http::assertSent(fn (ClientRequest $request): bool => $request['model'] === 'test-model'
        && str_contains($request['messages'][0]['content'], 'Bangladeshi Bengali')
        && $request['messages'][1]['content'] === '{"name":"Mango Achar"}');
});

test('assistant receives only published non-demo products and selected-language product details', function () {
    config([
        'services.ai.api_key' => 'test-key',
        'services.ai.base_url' => 'https://ai.example.test/v1',
        'services.ai.model' => 'test-model',
    ]);
    Http::fake([
        '*' => Http::response([
            'choices' => [
                ['message' => ['content' => 'জলপাইয়ের আচার সম্পর্কে তথ্য।']],
            ],
        ]),
    ]);

    $published = Product::factory()->create([
        'name' => 'Olive achar',
        'name_bn' => 'জলপাইয়ের আচার',
        'ingredients' => 'English ingredient text',
        'ingredients_bn' => 'বাংলা উপকরণের তথ্য',
    ]);
    ProductVariant::factory()->for($published)->create();

    $demo = Product::factory()->create([
        'name' => 'Demo achar',
        'catalog_metadata' => ['is_demo_data' => true],
    ]);
    ProductVariant::factory()->for($demo)->create();

    $draft = Product::factory()->create([
        'name' => 'Unpublished achar',
        'status' => 'draft',
    ]);
    ProductVariant::factory()->for($draft)->create();

    $this->withSession(['locale' => 'bn'])
        ->postJson(route('assistant.ask'), ['question' => 'জলপাইয়ের আচার কী?'])
        ->assertOk()
        ->assertJson(['answer' => 'জলপাইয়ের আচার সম্পর্কে তথ্য।']);

    Http::assertSent(function (ClientRequest $request) use ($published): bool {
        $systemPrompt = $request['messages'][0]['content'];

        return str_contains($systemPrompt, 'Olive achar')
            && str_contains($systemPrompt, 'জলপাইয়ের আচার')
            && str_contains($systemPrompt, 'বাংলা উপকরণের তথ্য')
            && ! str_contains($systemPrompt, 'English ingredient text')
            && ! str_contains($systemPrompt, 'Demo achar')
            && ! str_contains($systemPrompt, 'Unpublished achar')
            && $published->name === 'Olive achar';
    });
});
