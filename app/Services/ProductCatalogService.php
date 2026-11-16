<?php

namespace App\Services;

use App\Enums\ProductStatus;
use App\Models\Admin;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\ProductImage;
use App\Models\ProductVariant;
use App\Models\Review;
use App\Models\StockMovement;
use App\Models\StockReservation;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use RuntimeException;
use Throwable;

class ProductCatalogService
{
    public function __construct(private InventoryService $inventory) {}

    /**
     * @param  array<string, mixed>  $data
     */
    public function create(array $data, Admin $actor): Product
    {
        return $this->persist(null, $data, $actor);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    public function update(Product $product, array $data, Admin $actor): Product
    {
        return $this->persist($product, $data, $actor);
    }

    public function archive(Product $product): Product
    {
        $product->update(['status' => ProductStatus::Archived]);
        $product->variants()->update(['is_active' => false]);

        return $product->refresh();
    }

    public function delete(Product $product): void
    {
        $imagePaths = DB::transaction(function () use ($product): array {
            $lockedProduct = Product::query()
                ->lockForUpdate()
                ->findOrFail($product->id);
            $variants = $lockedProduct->variants()
                ->lockForUpdate()
                ->get(['id', 'stock_on_hand', 'stock_reserved']);
            $variantIds = $variants->modelKeys();
            $hasStock = $variants->contains(
                fn (ProductVariant $variant): bool => $variant->stock_on_hand > 0
                    || $variant->stock_reserved > 0,
            );
            $hasHistory = $hasStock
                || OrderItem::query()->whereIn('product_variant_id', $variantIds)->exists()
                || Review::query()->where('product_id', $lockedProduct->id)->exists()
                || StockMovement::query()->whereIn('product_variant_id', $variantIds)->exists()
                || StockReservation::query()->whereIn('product_variant_id', $variantIds)->exists();

            if ($hasHistory) {
                throw ValidationException::withMessages([
                    'product' => 'Products with order, review, or inventory history cannot be deleted. Change the status to archived from the edit form instead.',
                ]);
            }

            $imagePaths = $lockedProduct->images()->pluck('path')->all();
            $lockedProduct->delete();

            return $imagePaths;
        }, 3);

        Storage::disk('public')->delete($imagePaths);
    }

    /**
     * @param  array<string, mixed>  $data
     */
    private function persist(?Product $product, array $data, Admin $actor): Product
    {
        $variants = $data['variants'];
        $images = $data['images'] ?? [];
        $attributes = Arr::except($data, ['variants', 'images']);
        $storedPaths = [];

        if (blank($attributes['slug'] ?? null)) {
            $attributes['slug'] = Str::slug($attributes['name']).'-'.Str::lower(Str::random(6));
        }

        try {
            return DB::transaction(function () use ($product, $attributes, $variants, $images, $actor, &$storedPaths): Product {
                $product ??= Product::query()->newModelInstance();
                $product->fill($attributes);
                $product->save();

                foreach ($variants as $variantData) {
                    $variantId = $variantData['id'] ?? null;
                    $variantData = Arr::except($variantData, ['id']);
                    $stockOnHand = (int) $variantData['stock_on_hand'];
                    unset($variantData['stock_on_hand']);

                    if (isset($variantData['is_active'])) {
                        $variantData['is_active'] = (bool) $variantData['is_active'];
                    } else {
                        $variantData['is_active'] = true;
                    }

                    $variant = $variantId !== null
                        ? $product->variants()->findOrFail($variantId)
                        : $product->variants()->make(['stock_on_hand' => 0]);

                    $variant->fill($variantData);
                    $variant->save();
                    $this->inventory->setStock($variant, $stockOnHand, $actor, 'Catalog stock update');
                }

                foreach ($images as $image) {
                    if (! $image instanceof UploadedFile) {
                        continue;
                    }

                    $path = $image->store('products', 'public');

                    if ($path === false) {
                        throw new RuntimeException('Unable to store the uploaded product image.');
                    }

                    $storedPaths[] = $path;

                    ProductImage::query()->create([
                        'product_id' => $product->id,
                        'path' => $path,
                        'alt_text' => $product->name,
                        'sort_order' => $product->images()->count(),
                        'is_primary' => ! $product->images()->exists(),
                    ]);
                }

                return $product->load(['category', 'variants', 'images']);
            });
        } catch (Throwable $exception) {
            Storage::disk('public')->delete($storedPaths);

            throw $exception;
        }
    }
}
