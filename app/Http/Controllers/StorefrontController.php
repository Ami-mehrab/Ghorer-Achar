<?php

namespace App\Http\Controllers;

use App\Enums\ProductStatus;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ShippingZone;
use App\Models\StoreSetting;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;

class StorefrontController extends Controller
{
    public function index(): Response
    {
        $featuredProducts = $this->availableProducts()
            ->where('is_featured', true)
            ->take(4)
            ->get();

        if ($featuredProducts->isEmpty()) {
            $featuredProducts = $this->availableProducts()->take(4)->get();
        }

        $locale = app()->getLocale();
        $bannerSetting = StoreSetting::query()
            ->where('key', 'home_banners')
            ->where('is_public', true)
            ->first();
        $homeBanners = is_array($bannerSetting?->value)
            ? collect($bannerSetting->value)
                ->filter(fn (mixed $banner): bool => is_array($banner) && isset($banner['image']))
                ->map(fn (array $banner): array => [
                    ...$banner,
                    'image_url' => asset(ltrim((string) $banner['image'], '/')),
                ])
                ->values()
            : collect();

        return Inertia::render('storefront/home', [
            'home_banners' => $homeBanners,
            'featured_products' => $featuredProducts
                ->map(fn (Product $product): array => $this->present($product, locale: $locale))
                ->values(),
            'categories' => ProductCategory::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get(['id', 'name', 'name_bn', 'slug'])
                ->map(fn (ProductCategory $category): array => $this->presentCategory($category, $locale)),
            'published_product_count' => $this->availableProducts()->count(),
        ]);
    }

    public function catalog(Request $request): Response
    {
        return $this->catalogResponse($request);
    }

    public function category(Request $request, ProductCategory $category): Response
    {
        abort_unless($category->is_active, 404);

        return $this->catalogResponse($request, $category);
    }

    private function catalogResponse(Request $request, ?ProductCategory $category = null): Response
    {
        $validated = $request->validate([
            'q' => ['nullable', 'string', 'max:80'],
        ]);

        $locale = app()->getLocale();
        $products = $this->availableProducts()
            ->when($category !== null, fn (Builder $query) => $query->where('category_id', $category->id))
            ->when($validated['q'] ?? null, fn ($query, $search) => $query->where(function ($query) use ($search): void {
                $pattern = "%{$search}%";
                $query
                    ->where('name', 'like', $pattern)
                    ->orWhere('name_bn', 'like', $pattern)
                    ->orWhere('short_description', 'like', $pattern)
                    ->orWhere('short_description_bn', 'like', $pattern)
                    ->orWhere('search_aliases', 'like', $pattern)
                    ->orWhereHas('category', fn (Builder $categoryQuery) => $categoryQuery
                        ->where('name', 'like', $pattern)
                        ->orWhere('name_bn', 'like', $pattern)
                        ->orWhere('search_aliases', 'like', $pattern));
            }))
            ->orderByDesc('is_featured')
            ->orderBy('name')
            ->orderBy('id')
            ->paginate(12)
            ->withQueryString()
            ->through(fn (Product $product): array => $this->present($product, locale: $locale));

        return Inertia::render('storefront/index', [
            'products' => $products,
            'categories' => ProductCategory::query()
                ->where('is_active', true)
                ->orderBy('sort_order')
                ->orderBy('name')
                ->get(['id', 'name', 'name_bn', 'slug'])
                ->map(fn (ProductCategory $item): array => $this->presentCategory($item, $locale)),
            'filters' => ['q' => $validated['q'] ?? null],
            'category' => $category === null ? null : $this->presentCategory($category, $locale, includeDescription: true),
        ]);
    }

    private function availableProducts(): Builder
    {
        return Product::query()
            ->published()
            ->with([
                'category',
                'images',
                'variants' => fn ($query) => $query->where('is_active', true),
            ])
            ->withAvg('reviews', 'rating')
            ->withCount('reviews')
            ->whereHas('variants', fn ($query) => $query
                ->where('is_active', true)
                ->whereColumn('stock_on_hand', '>', 'stock_reserved'))
            ->where(function (Builder $query): void {
                $query->whereNull('catalog_metadata')
                    ->orWhereNull('catalog_metadata->is_demo_data')
                    ->orWhere('catalog_metadata->is_demo_data', false);
            });
    }

    public function show(Product $product): Response
    {
        abort_unless(
            $product->status === ProductStatus::Published
                && ! ($product->catalog_metadata['is_demo_data'] ?? false),
            404,
        );

        $product->load([
            'category',
            'images',
            'variants' => fn ($query) => $query->where('is_active', true)->orderBy('weight_grams'),
            'reviews' => fn ($query) => $query->with('user:id,name')->latest()->limit(10),
        ]);
        $product->loadAvg('reviews', 'rating')->loadCount('reviews');

        return Inertia::render('storefront/products/show', [
            'product' => $this->present($product, includeReviews: true, locale: app()->getLocale()),
            'canonical_url' => route('products.landing', $product->slug),
            'shipping_zones' => ShippingZone::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'regions']),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function present(Product $product, bool $includeReviews = false, string $locale = 'bn'): array
    {
        $isBengali = $locale === 'bn';
        $name = $isBengali ? $product->name_bn : $product->name;
        $shortDescription = $isBengali ? $product->short_description_bn : $product->short_description;
        $description = $isBengali ? $product->description_bn : $product->description;

        $payload = [
            'id' => $product->id,
            'name' => $name ?: ($isBengali ? 'বাংলা অনুবাদ অনুপস্থিত' : 'Translation unavailable'),
            'translation_missing' => blank($name),
            'name_en' => $product->name,
            'name_bn' => $product->name_bn,
            'slug' => $product->slug,
            'sku' => $product->sku,
            'short_description' => $shortDescription,
            'description' => $description,
            'ingredients' => $isBengali ? $product->ingredients_bn : $product->ingredients,
            'storage_instructions' => $isBengali
                ? $product->storage_instructions_bn
                : $product->storage_instructions,
            'seo_title' => $isBengali ? $product->name_bn : ($product->seo_title ?? $product->name),
            'seo_description' => $isBengali
                ? ($shortDescription ?? $description)
                : ($product->seo_description ?? $shortDescription ?? Str::limit(strip_tags((string) $description), 155)),
            'category' => $product->category === null
                ? null
                : $this->presentCategory($product->category, $locale),
            'images' => $product->images->map(fn ($image): array => [
                'url' => Str::startsWith($image->path, 'images/')
                    ? asset($image->path)
                    : Storage::disk('public')->url($image->path),
                'alt_text' => $image->alt_text,
                'is_primary' => $image->is_primary,
            ])->values(),
            'variants' => $product->variants->map(fn ($variant): array => [
                'id' => $variant->id,
                'name' => $variant->name,
                'size_label' => $variant->size_label,
                'sku' => $variant->sku,
                'weight_grams' => $variant->weight_grams,
                'price_poysha' => $variant->price_poysha,
                'compare_at_price_poysha' => $variant->compare_at_price_poysha,
                'available_stock' => $variant->available_stock,
            ])->values(),
            'average_rating' => $product->reviews_avg_rating,
            'reviews_count' => $product->reviews_count,
        ];

        if ($product->images->isNotEmpty()) {
            $primaryImage = $product->images->firstWhere('is_primary') ?? $product->images->first();
            $payload['og_image'] = Str::startsWith($primaryImage->path, 'images/')
                ? asset($primaryImage->path)
                : url(Storage::disk('public')->url($primaryImage->path));
        }

        if ($includeReviews) {
            $payload['reviews'] = $product->reviews->map(fn ($review): array => [
                'rating' => $review->rating,
                'title' => $review->title,
                'body' => $review->body,
                'customer' => $review->user?->name ?? 'Customer',
                'created_at' => $review->created_at?->toDateString(),
            ])->values();
        }

        return $payload;
    }

    /**
     * @return array<string, mixed>
     */
    private function presentCategory(ProductCategory $category, string $locale, bool $includeDescription = false): array
    {
        $isBengali = $locale === 'bn';
        $name = $isBengali ? $category->name_bn : $category->name;
        $payload = [
            'id' => $category->id,
            'name' => $name ?: ($isBengali ? 'বাংলা অনুবাদ অনুপস্থিত' : 'Translation unavailable'),
            'translation_missing' => blank($name),
            'slug' => $category->slug,
        ];

        if ($includeDescription) {
            $payload['description'] = $isBengali ? $category->description_bn : $category->description;
        }

        return $payload;
    }
}
