<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreProductRequest;
use App\Http\Requests\Admin\UpdateProductStatusRequest;
use App\Models\Product;
use App\Models\ProductCategory;
use App\Models\ProductImage;
use App\Services\ProductCatalogService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(Request $request): Response
    {
        $filters = $request->validate([
            'q' => ['nullable', 'string', 'max:120'],
            'status' => ['nullable', Rule::in(['draft', 'published', 'archived'])],
        ]);
        $search = trim($filters['q'] ?? '');

        return Inertia::render('admin/products/index', [
            'products' => Product::query()
                ->with([
                    'category:id,name,name_bn',
                    'variants:id,product_id,name,size_label,sku,price_poysha,stock_on_hand,stock_reserved,is_active',
                    'images:id,product_id,path,alt_text,is_primary',
                ])
                ->when($search !== '', fn ($query) => $query->where(function ($productQuery) use ($search): void {
                    $productQuery
                        ->where('name', 'like', "%{$search}%")
                        ->orWhere('name_bn', 'like', "%{$search}%")
                        ->orWhere('slug', 'like', "%{$search}%")
                        ->orWhere('sku', 'like', "%{$search}%")
                        ->orWhere('search_aliases', 'like', "%{$search}%");
                }))
                ->when($filters['status'] ?? null, fn ($query, $status) => $query->where('status', $status))
                ->latest('id')
                ->paginate(15),
            'statuses' => ['draft', 'published', 'archived'],
            'canManage' => $request->user('admin')?->hasPermissionTo('catalog.manage') ?? false,
            'filters' => [
                'q' => $filters['q'] ?? '',
                'status' => $filters['status'] ?? '',
            ],
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/products/create', [
            'categories' => ProductCategory::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'name_bn']),
        ]);
    }

    public function edit(Product $product): Response
    {
        return Inertia::render('admin/products/edit', [
            'product' => $product->load(['variants', 'images']),
            'categories' => ProductCategory::query()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'name_bn']),
        ]);
    }

    public function store(StoreProductRequest $request, ProductCatalogService $catalog): RedirectResponse
    {
        $catalog->create($request->validated(), $request->user('admin'));

        return to_route('admin.products.index')->with('status', 'Product created.');
    }

    public function update(StoreProductRequest $request, Product $product, ProductCatalogService $catalog): RedirectResponse
    {
        $catalog->update($product, $request->validated(), $request->user('admin'));

        return to_route('admin.products.index')->with('status', 'Product updated.');
    }

    public function updateStatus(UpdateProductStatusRequest $request, Product $product): RedirectResponse
    {
        $product->update($request->validated());
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Publication status updated.']);

        return back();
    }

    public function destroy(Product $product, ProductCatalogService $catalog): RedirectResponse
    {
        $catalog->delete($product);
        Inertia::flash('toast', ['type' => 'success', 'message' => 'Product deleted.']);

        return to_route('admin.products.index');
    }

    public function destroyImage(Product $product, ProductImage $image): RedirectResponse
    {
        abort_unless($image->product_id === $product->id, 404);
        $path = $image->path;
        $image->delete();
        Storage::disk('public')->delete($path);

        return back()->with('status', 'Product image removed.');
    }
}
