<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreCategoryRequest;
use App\Models\ProductCategory;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CategoryController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/categories/index', [
            'categories' => ProductCategory::query()
                ->withCount('products')
                ->with('parent:id,name,name_bn')
                ->orderBy('sort_order')
                ->orderBy('name')
                ->paginate(20),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/categories/create', [
            'parentCategories' => ProductCategory::query()
                ->whereNull('parent_id')
                ->orderBy('name')
                ->get(['id', 'name', 'name_bn']),
        ]);
    }

    public function edit(ProductCategory $category): Response
    {
        return Inertia::render('admin/categories/edit', [
            'category' => $category,
            'parentCategories' => ProductCategory::query()
                ->whereNull('parent_id')
                ->where('id', '!=', $category->id)
                ->orderBy('name')
                ->get(['id', 'name', 'name_bn']),
        ]);
    }

    public function store(StoreCategoryRequest $request): RedirectResponse
    {
        ProductCategory::query()->create($request->validated());

        return to_route('admin.categories.index')->with('status', 'Category created.');
    }

    public function update(StoreCategoryRequest $request, ProductCategory $category): RedirectResponse
    {
        abort_if((int) $request->validated('parent_id') === $category->id, 422, 'A category cannot be its own parent.');
        $category->update($request->validated());

        return to_route('admin.categories.index')->with('status', 'Category updated.');
    }

    public function destroy(ProductCategory $category): RedirectResponse
    {
        abort_if($category->children()->exists(), 422, 'Move or delete child categories first.');
        $category->delete();

        return to_route('admin.categories.index')->with('status', 'Category deleted.');
    }
}
