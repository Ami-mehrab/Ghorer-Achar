<?php

namespace Database\Seeders;

use App\Models\Admin;
use App\Models\Permission;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\Role;
use App\Models\ShippingZone;
use App\Models\StockMovement;
use App\Models\StoreSetting;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use RuntimeException;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $permissions = collect([
            'catalog.view' => 'পণ্য তালিকা দেখা',
            'catalog.manage' => 'পণ্য ব্যবস্থাপনা',
            'inventory.manage' => 'মজুত ব্যবস্থাপনা',
            'orders.view' => 'অর্ডার দেখা',
            'orders.manage' => 'অর্ডার ব্যবস্থাপনা',
            'coupons.manage' => 'কুপন ব্যবস্থাপনা',
            'shipping.manage' => 'ডেলিভারি ব্যবস্থাপনা',
            'reviews.moderate' => 'রিভিউ পর্যালোচনা',
            'settings.manage' => 'স্টোর সেটিংস ব্যবস্থাপনা',
            'staff.manage' => 'কর্মী ব্যবস্থাপনা',
            'customers.view' => 'গ্রাহক দেখা',
            'payments.view' => 'পেমেন্টের তথ্য দেখা',
        ])->mapWithKeys(fn (string $name, string $slug): array => [
            $slug => Permission::query()->updateOrCreate(['slug' => $slug], ['name' => $name]),
        ]);

        $adminRole = Role::query()->updateOrCreate(
            ['slug' => 'admin'],
            ['name' => 'অ্যাডমিন', 'description' => 'স্টোর ব্যবস্থাপনার পূর্ণ অনুমতি।'],
        );
        $adminRole->permissions()->sync($permissions->pluck('id'));

        $adminEmail = config('auth.seed_admin.email');
        $adminPassword = config('auth.seed_admin.password');

        if (! is_string($adminPassword) || $adminPassword === '') {
            throw new RuntimeException('Set ADMIN_PASSWORD before seeding the administrator account.');
        }

        if (app()->isProduction() && $adminPassword === 'password') {
            throw new RuntimeException('The default administrator password is not permitted in production.');
        }

        $admin = Admin::query()->firstOrCreate(
            ['email' => $adminEmail],
            ['name' => 'স্টোর অ্যাডমিন', 'password' => $adminPassword, 'is_active' => true],
        );
        $admin->roles()->syncWithoutDetaching([$adminRole->id]);

        $catalogRole = Role::query()->updateOrCreate(
            ['slug' => 'catalog-manager'],
            ['name' => 'ক্যাটালগ ব্যবস্থাপক', 'description' => 'পণ্য, বিভাগ ও মজুত পরিচালনা।'],
        );
        $catalogRole->permissions()->sync(
            $permissions->only(['catalog.view', 'catalog.manage', 'inventory.manage'])->pluck('id'),
        );

        $fulfillmentRole = Role::query()->updateOrCreate(
            ['slug' => 'order-manager'],
            ['name' => 'অর্ডার ব্যবস্থাপক', 'description' => 'গ্রাহকের অর্ডার দেখা ও সম্পন্ন করা।'],
        );
        $fulfillmentRole->permissions()->sync(
            $permissions->only(['orders.view', 'orders.manage'])->pluck('id'),
        );

        $category = ProductCategory::query()->firstOrCreate(
            ['slug' => 'achar'],
            ['name' => 'আচার', 'description' => 'ঐতিহ্যবাহী ঘরোয়া আচার, যত্নে তৈরি।', 'is_active' => true],
        );

        $products = [
            [
                'slug' => 'mango-achar',
                'name' => 'টক-মিষ্টি আমের আচার',
                'sku' => 'ACHAR-MANGO',
                'description' => 'দেশি কাঁচা আম, সরিষার তেল ও সুগন্ধি মসলায় অল্প পরিমাণে যত্ন করে তৈরি টক-মিষ্টি আচার।',
                'ingredients' => 'কাঁচা আম, সরিষার তেল, লবণ ও মসলা।',
                'variants' => [
                    ['name' => '250g', 'size_label' => '250g', 'sku' => 'ACHAR-MANGO-250', 'weight_grams' => 250, 'price_poysha' => 18000],
                    ['name' => '500g', 'size_label' => '500g', 'sku' => 'ACHAR-MANGO-500', 'weight_grams' => 500, 'price_poysha' => 33000],
                    ['name' => '1kg', 'size_label' => '1kg', 'sku' => 'ACHAR-MANGO-1000', 'weight_grams' => 1000, 'price_poysha' => 62000],
                ],
            ],
            [
                'slug' => 'olive-achar',
                'name' => 'মসলাদার জলপাইয়ের আচার',
                'sku' => 'ACHAR-OLIVE',
                'description' => 'সরিষার তেল ও বাছাই করা সুগন্ধি মসলার ভারসাম্যে তৈরি মজাদার জলপাইয়ের আচার।',
                'ingredients' => 'জলপাই, সরিষার তেল, লবণ ও মসলা।',
                'variants' => [
                    ['name' => '250g', 'size_label' => '250g', 'sku' => 'ACHAR-OLIVE-250', 'weight_grams' => 250, 'price_poysha' => 20000],
                    ['name' => '500g', 'size_label' => '500g', 'sku' => 'ACHAR-OLIVE-500', 'weight_grams' => 500, 'price_poysha' => 37000],
                    ['name' => '1kg', 'size_label' => '1kg', 'sku' => 'ACHAR-OLIVE-1000', 'weight_grams' => 1000, 'price_poysha' => 70000],
                ],
            ],
        ];

        foreach ($products as $productData) {
            $variants = $productData['variants'];
            unset($productData['variants']);
            $product = Product::query()->firstOrCreate(
                ['slug' => $productData['slug']],
                [
                    ...$productData,
                    'category_id' => $category->id,
                    'status' => 'published',
                    'short_description' => $productData['description'],
                    'is_featured' => true,
                ],
            );

            foreach ($variants as $variantData) {
                $variant = ProductVariant::query()->firstOrCreate(
                    ['sku' => $variantData['sku']],
                    ['product_id' => $product->id, ...$variantData, 'stock_on_hand' => 50, 'is_active' => true],
                );

                if ($variant->wasRecentlyCreated) {
                    StockMovement::query()->firstOrCreate(
                        [
                            'product_variant_id' => $variant->id,
                            'type' => 'opening_balance',
                            'reference' => 'seed:'.$variant->sku,
                        ],
                        [
                            'quantity_delta' => $variant->stock_on_hand,
                            'note' => 'প্রাথমিক মজুতের পরিমাণ।',
                        ],
                    );
                }
            }
        }

        $fruitCategory = ProductCategory::query()->updateOrCreate(
            ['slug' => 'fruit-achar'],
            [
                'parent_id' => $category->id,
                'name' => 'ফলের আচার',
                'description' => 'বাছাই করা ফল দিয়ে অল্প পরিমাণে তৈরি টক-মজার আচার।',
                'seo_title' => 'ফলের আচার | আচার & কো.',
                'seo_description' => 'আম ও জলপাইয়ের ঘরোয়া আচার—বাংলাদেশে যত্নে তৈরি।',
                'sort_order' => 1,
                'is_active' => true,
            ],
        );
        $spiceCategory = ProductCategory::query()->updateOrCreate(
            ['slug' => 'spicy-achar'],
            [
                'parent_id' => $category->id,
                'name' => 'ঝাল আচার',
                'description' => 'সুগন্ধি মসলায় তৈরি ঝাল ও মজাদার আচার।',
                'seo_title' => 'ঝাল আচার | আচার & কো.',
                'seo_description' => 'রসুন ও নাগা মরিচের আচার—বাংলার সুগন্ধি মসলায় তৈরি।',
                'sort_order' => 2,
                'is_active' => true,
            ],
        );

        ProductCategory::query()->where('slug', 'achar')->update([
            'description' => 'বাংলাদেশের ঐতিহ্যবাহী ঘরোয়া আচার, অল্প পরিমাণে যত্নে তৈরি।',
            'seo_title' => 'ঘরোয়া বাংলাদেশি আচার',
            'seo_description' => 'ফল ও মসলার ঘরোয়া আচার—বাংলাদেশে যত্নে তৈরি।',
            'sort_order' => 0,
            'is_active' => true,
        ]);

        Product::query()->whereIn('slug', ['mango-achar', 'olive-achar'])->update([
            'category_id' => $fruitCategory->id,
            'status' => 'published',
            'is_featured' => true,
        ]);

        Product::query()->where('slug', 'mango-achar')->update([
            'name' => 'টক-মিষ্টি আমের আচার',
            'description' => 'সরিষার তেল ও বাংলার সুগন্ধি মসলায় অল্প পরিমাণে যত্ন করে তৈরি কাঁচা আমের টক-মিষ্টি আচার।',
            'short_description' => 'সরিষার তেল ও বাছাই করা মসলায় তৈরি ঐতিহ্যবাহী কাঁচা আমের আচার।',
            'ingredients' => 'কাঁচা আম, সরিষার তেল, লবণ, মরিচ, হলুদ, মেথি ও ঐতিহ্যবাহী মসলা।',
            'storage_instructions' => 'শুকনো ও ঠান্ডা স্থানে মুখবন্ধ করে রাখুন। খোলার পর ফ্রিজে রাখুন এবং সব সময় পরিষ্কার, শুকনো চামচ ব্যবহার করুন।',
            'seo_title' => 'টক-মিষ্টি আমের আচার | আচার & কো.',
            'seo_description' => 'সরিষার তেল ও ঘরোয়া মসলায় তৈরি কাঁচা আমের আচার। পছন্দের বয়াম বেছে নিয়ে অনলাইনে অর্ডার করুন।',
        ]);
        Product::query()->where('slug', 'olive-achar')->update([
            'name' => 'মসলাদার জলপাইয়ের আচার',
            'description' => 'সরিষার তেলের মৃদু ঝাঁজ ও সুগন্ধি মসলার ভারসাম্যে তৈরি মজাদার জলপাইয়ের আচার।',
            'short_description' => 'সুগন্ধি মসলায় তৈরি টক-মজার জলপাইয়ের আচার।',
            'ingredients' => 'জলপাই, সরিষার তেল, লবণ, মরিচ, হলুদ, মেথি ও ঐতিহ্যবাহী মসলা।',
            'storage_instructions' => 'শুকনো ও ঠান্ডা স্থানে মুখবন্ধ করে রাখুন। খোলার পর ফ্রিজে রাখুন এবং সব সময় পরিষ্কার, শুকনো চামচ ব্যবহার করুন।',
            'seo_title' => 'মসলাদার জলপাইয়ের আচার | আচার & কো.',
            'seo_description' => 'সরিষার তেল ও সুগন্ধি মসলায় অল্প পরিমাণে তৈরি ঘরোয়া জলপাইয়ের আচার।',
        ]);

        $catalogProducts = [
            [
                'category_id' => $fruitCategory->id,
                'slug' => 'mango-achar',
                'image' => 'products/mango-achar.svg',
                'alt' => 'তাজা আম ও মসলায় তৈরি ঐতিহ্যবাহী আমের আচার',
                'prices' => [
                    'ACHAR-MANGO-250' => [18000, 20000],
                    'ACHAR-MANGO-500' => [33000, 36000],
                    'ACHAR-MANGO-1000' => [62000, 68000],
                ],
            ],
            [
                'category_id' => $fruitCategory->id,
                'slug' => 'olive-achar',
                'image' => 'products/olive-achar.svg',
                'alt' => 'তাজা সবুজ জলপাই দিয়ে তৈরি মসলাদার আচার',
                'prices' => [
                    'ACHAR-OLIVE-250' => [20000, 22000],
                    'ACHAR-OLIVE-500' => [37000, 40000],
                    'ACHAR-OLIVE-1000' => [70000, 76000],
                ],
            ],
            [
                'category_id' => $spiceCategory->id,
                'slug' => 'garlic-achar',
                'name' => 'মসলাদার রসুনের আচার',
                'sku' => 'ACHAR-GARLIC',
                'description' => 'সরিষার তেলে মজে থাকা আস্ত রসুনের কোয়া আর গভীর স্বাদের সুগন্ধি মসলায় তৈরি রসুনের আচার।',
                'short_description' => 'সরিষার তেল ও সুগন্ধি মসলায় তৈরি আস্ত রসুনের আচার।',
                'ingredients' => 'রসুন, সরিষার তেল, লবণ, মরিচ, হলুদ, কালোজিরা ও ঐতিহ্যবাহী মসলা।',
                'storage_instructions' => 'শুকনো ও ঠান্ডা স্থানে মুখবন্ধ করে রাখুন। খোলার পর ফ্রিজে রাখুন এবং সব সময় পরিষ্কার, শুকনো চামচ ব্যবহার করুন।',
                'seo_title' => 'মসলাদার রসুনের আচার | আচার & কো.',
                'seo_description' => 'সরিষার তেল ও বাংলার সুগন্ধি মসলায় তৈরি রসুনের ঘরোয়া আচার। তিনটি বয়ামের মাপে পাওয়া যায়।',
                'image' => 'products/garlic-achar.svg',
                'alt' => 'আস্ত রসুনের কোয়া দিয়ে তৈরি ঘরোয়া আচার',
                'prices' => [
                    'ACHAR-GARLIC-250' => [19000, 21000],
                    'ACHAR-GARLIC-500' => [35000, 38000],
                    'ACHAR-GARLIC-1000' => [66000, 72000],
                ],
                'variants' => [
                    ['name' => '250g', 'size_label' => '250g', 'sku' => 'ACHAR-GARLIC-250', 'weight_grams' => 250],
                    ['name' => '500g', 'size_label' => '500g', 'sku' => 'ACHAR-GARLIC-500', 'weight_grams' => 500],
                    ['name' => '1kg', 'size_label' => '1kg', 'sku' => 'ACHAR-GARLIC-1000', 'weight_grams' => 1000],
                ],
            ],
            [
                'category_id' => $spiceCategory->id,
                'slug' => 'naga-chili-achar',
                'name' => 'নাগা মরিচের আচার',
                'sku' => 'ACHAR-NAGA',
                'description' => 'সরিষার তেল, রসুন, লেবুর হালকা টক আর সুগন্ধি মসলায় তৈরি ঝাঁঝালো নাগা মরিচের আচার।',
                'short_description' => 'সরিষার তেল, রসুন ও মসলায় তৈরি ঝাল নাগা মরিচের আচার।',
                'ingredients' => 'নাগা মরিচ, সরিষার তেল, লবণ, রসুন, লেবু ও ঐতিহ্যবাহী মসলা।',
                'storage_instructions' => 'শুকনো ও ঠান্ডা স্থানে মুখবন্ধ করে রাখুন। খোলার পর ফ্রিজে রাখুন এবং সব সময় পরিষ্কার, শুকনো চামচ ব্যবহার করুন।',
                'seo_title' => 'নাগা মরিচের আচার | আচার & কো.',
                'seo_description' => 'সরিষার তেল, রসুন ও সুগন্ধি মসলায় অল্প পরিমাণে তৈরি ঝাল নাগা মরিচের আচার।',
                'image' => 'products/naga-chili-achar.svg',
                'alt' => 'তাজা লাল নাগা মরিচ দিয়ে তৈরি ঝাল আচার',
                'prices' => [
                    'ACHAR-NAGA-250' => [22000, 24000],
                    'ACHAR-NAGA-500' => [41000, 45000],
                    'ACHAR-NAGA-1000' => [78000, 84000],
                ],
                'variants' => [
                    ['name' => '250g', 'size_label' => '250g', 'sku' => 'ACHAR-NAGA-250', 'weight_grams' => 250],
                    ['name' => '500g', 'size_label' => '500g', 'sku' => 'ACHAR-NAGA-500', 'weight_grams' => 500],
                    ['name' => '1kg', 'size_label' => '1kg', 'sku' => 'ACHAR-NAGA-1000', 'weight_grams' => 1000],
                ],
            ],
        ];

        foreach ($catalogProducts as $productData) {
            $variants = $productData['variants'] ?? [];
            $product = Product::query()->where('slug', $productData['slug'])->first();

            if ($product === null) {
                $product = Product::query()->create([
                    'category_id' => $productData['category_id'],
                    'name' => $productData['name'],
                    'slug' => $productData['slug'],
                    'sku' => $productData['sku'],
                    'status' => 'published',
                    'short_description' => $productData['short_description'],
                    'description' => $productData['description'],
                    'ingredients' => $productData['ingredients'],
                    'storage_instructions' => $productData['storage_instructions'],
                    'seo_title' => $productData['seo_title'],
                    'seo_description' => $productData['seo_description'],
                    'is_featured' => true,
                ]);
            } elseif (isset($productData['name'])) {
                $product->update([
                    'category_id' => $productData['category_id'],
                    'name' => $productData['name'],
                    'sku' => $productData['sku'],
                    'status' => 'published',
                    'short_description' => $productData['short_description'],
                    'description' => $productData['description'],
                    'ingredients' => $productData['ingredients'],
                    'storage_instructions' => $productData['storage_instructions'],
                    'seo_title' => $productData['seo_title'],
                    'seo_description' => $productData['seo_description'],
                    'is_featured' => true,
                ]);
            }

            foreach ($productData['prices'] as $sku => [$price, $compareAtPrice]) {
                $variant = ProductVariant::query()->where('sku', $sku)->first();

                if ($variant !== null) {
                    $variant->update([
                        'price_poysha' => $price,
                        'compare_at_price_poysha' => $compareAtPrice,
                    ]);
                }
            }

            foreach ($variants as $variantData) {
                $variant = ProductVariant::query()->firstOrCreate(
                    ['sku' => $variantData['sku']],
                    [
                        ...$variantData,
                        'product_id' => $product->id,
                        'price_poysha' => $productData['prices'][$variantData['sku']][0],
                        'compare_at_price_poysha' => $productData['prices'][$variantData['sku']][1],
                        'stock_on_hand' => 50,
                        'is_active' => true,
                    ],
                );

                if ($variant->wasRecentlyCreated) {
                    StockMovement::query()->firstOrCreate(
                        [
                            'product_variant_id' => $variant->id,
                            'type' => 'opening_balance',
                            'reference' => 'seed:'.$variant->sku,
                        ],
                        [
                            'quantity_delta' => $variant->stock_on_hand,
                            'note' => 'Initial seeded stock.',
                        ],
                    );
                }
            }

            ProductImage::query()->updateOrCreate(
                ['product_id' => $product->id, 'path' => $productData['image']],
                ['alt_text' => $productData['alt'], 'sort_order' => 0, 'is_primary' => true],
            );
        }

        foreach ([
            ['name' => 'ঢাকার ভেতরে', 'regions' => ['Dhaka'], 'delivery_charge_poysha' => 6000],
            ['name' => 'ঢাকার বাইরে', 'regions' => ['Chattogram', 'Rajshahi', 'Khulna', 'Sylhet', 'Barishal', 'Rangpur', 'Mymensingh'], 'delivery_charge_poysha' => 12000],
        ] as $zone) {
            $shippingZone = ShippingZone::query()->get()->first(
                fn (ShippingZone $existingZone): bool => in_array(
                    $zone['regions'][0],
                    $existingZone->regions ?? [],
                    true,
                ),
            );

            if ($shippingZone === null) {
                ShippingZone::query()->create([
                    ...$zone,
                    'free_shipping_threshold_poysha' => 150000,
                    'is_active' => true,
                ]);
            } else {
                $shippingZone->update([
                    ...$zone,
                    'free_shipping_threshold_poysha' => 150000,
                    'is_active' => true,
                ]);
            }
        }

        StoreSetting::query()->firstOrCreate(
            ['key' => 'store_name'],
            ['value' => 'আচার & কো.', 'is_public' => true],
        );
        StoreSetting::query()->firstOrCreate(
            ['key' => 'support_email'],
            ['value' => '', 'is_public' => true],
        );
        StoreSetting::query()->firstOrCreate(
            ['key' => 'support_phone'],
            ['value' => '', 'is_public' => true],
        );
        StoreSetting::query()->firstOrCreate(
            ['key' => 'whatsapp_number'],
            ['value' => '', 'is_public' => true],
        );
        StoreSetting::query()->firstOrCreate(
            ['key' => 'messenger_url'],
            ['value' => '', 'is_public' => true],
        );
        StoreSetting::query()->firstOrCreate(
            ['key' => 'free_shipping_threshold_poysha'],
            ['value' => 150000, 'is_public' => false],
        );

        $this->call([
            DemoCouponSeeder::class,
            BilingualCatalogContentSeeder::class,
            HomeBannerSeeder::class,
        ]);
    }
}
