<?php

namespace Database\Seeders;

use App\Enums\ProductStatus;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use RuntimeException;

class AcharKnowledgePackSeeder extends Seeder
{
    public function run(): void
    {
        if (app()->environment('production')) {
            throw new RuntimeException('The demo achar knowledge pack cannot be seeded in production.');
        }

        $categoryData = File::json(database_path('seeders/data/achar-categories.json'))['categories'];
        $productData = File::json(database_path('seeders/data/achar-products.json'))['products'];
        $images = collect($productData)->map(fn (array $product): string => ltrim($product['image_path'], '/'));

        foreach ($images as $image) {
            if (! File::exists(public_path($image))) {
                throw new RuntimeException("The achar demo image [{$image}] is missing from public assets.");
            }
        }

        $categoryAliases = [];

        DB::transaction(function () use ($categoryData, $productData, &$categoryAliases): void {
            foreach ($categoryData as $index => $data) {
                $category = ProductCategory::query()->firstOrNew(['slug' => $data['id']]);
                $category->fill([
                    'name' => $data['name_en'],
                    'name_bn' => $data['name_bn'],
                    'description' => null,
                    'description_bn' => $data['notes_bn'],
                    'sort_order' => $index + 1,
                    'is_active' => true,
                    'search_aliases' => array_values(array_unique([
                        $data['name_bn'],
                        $data['name_en'],
                        ...$data['aliases_bn'],
                        ...$data['aliases_en'],
                    ])),
                    'metadata' => [
                        'main_ingredient_bn' => $data['main_ingredient_bn'],
                        'main_ingredient_en' => $data['main_ingredient_en'],
                        'flavour_options' => $data['flavour_options'],
                        'notes_bn' => $data['notes_bn'],
                    ],
                ]);
                $category->save();
                $categoryAliases[$data['id']] = $category->search_aliases;
            }

            foreach ($productData as $data) {
                $product = Product::query()
                    ->where(fn ($query) => $query
                        ->where('source_id', $data['id'])
                        ->orWhere('slug', $data['slug']))
                    ->first() ?? new Product;

                $product->fill([
                    'source_id' => $data['id'],
                    'category_id' => ProductCategory::query()
                        ->where('slug', $data['category_id'])
                        ->value('id'),
                    'name' => $data['name_en'],
                    'name_bn' => $data['name_bn'],
                    'slug' => $data['slug'],
                    'sku' => $data['id'],
                    'status' => ProductStatus::Draft,
                    'short_description' => $data['short_description_en'],
                    'short_description_bn' => $data['short_description_bn'],
                    'description' => null,
                    'description_bn' => null,
                    'ingredients' => null,
                    'is_featured' => false,
                    'search_aliases' => array_values(array_unique([
                        $data['name_bn'],
                        $data['name_en'],
                        $data['slug'],
                        ...($categoryAliases[$data['category_id']] ?? []),
                        ...$this->productAliases($data['id']),
                    ])),
                    'catalog_metadata' => [
                        'is_demo_data' => true,
                        'ingredients_verified' => false,
                        'price_is_demo' => true,
                        'stock_is_demo' => true,
                        'image_is_ai_illustration' => true,
                        'main_ingredient_bn' => $data['main_ingredient_bn'],
                        'common_ingredients_not_verified_bn' => $data['common_ingredients_bn'],
                        'common_ingredients_not_verified_en' => $data['common_ingredients_en'],
                        'flavour_profile' => $data['flavour_profile'],
                        'flavour_bn' => $data['flavour_bn'],
                        'spice_level_demo' => $data['spice_level'],
                        'texture_demo_bn' => $data['texture_bn'],
                    ],
                ]);
                $product->save();

                $variantSku = $data['id'].'-250G';
                $variant = ProductVariant::query()->firstOrNew(['sku' => $variantSku]);

                if ($variant->exists && $variant->product_id !== $product->id) {
                    throw new RuntimeException("The demo variant SKU [{$variantSku}] belongs to another product.");
                }

                $variant->fill([
                    'product_id' => $product->id,
                    'name' => '250g Jar',
                    'size_label' => '250g',
                    'weight_grams' => $data['weight_g'],
                    'price_poysha' => $data['price_bdt'] * 100,
                    'stock_on_hand' => $data['stock_quantity'],
                    'stock_reserved' => 0,
                    'is_active' => true,
                ]);
                $variant->save();

                $imagePath = ltrim($data['image_path'], '/');
                ProductImage::query()->updateOrCreate(
                    ['product_id' => $product->id, 'path' => $imagePath],
                    [
                        'alt_text' => $data['image_alt_bn'],
                        'sort_order' => 0,
                        'is_primary' => true,
                    ],
                );
            }
        });
    }

    /**
     * @return list<string>
     */
    private function productAliases(string $sourceId): array
    {
        return [
            'ACH-001' => ['aam jhal', 'jhal aam', 'aamer achar', 'amer achar', 'aam achar', 'ঝাল আম', 'mango spicy pickle'],
            'ACH-002' => ['aam mishti', 'mishti aam', 'sweet mango achar'],
            'ACH-003' => ['jolpai', 'jolpai achar', 'jolpaiyer achar', 'jolpai pickle', 'জলপাই', 'জলপাইয়ের আচার', 'indian olive pickle'],
            'ACH-004' => ['boroi achar', 'kul achar', 'jujube pickle', 'বরই', 'কুলের আচার'],
            'ACH-005' => ['amra achar', 'hog plum pickle', 'আমড়া'],
            'ACH-006' => ['roshun achar', 'garlic achar', 'রসুনের আচার'],
        ][$sourceId] ?? [];
    }
}
