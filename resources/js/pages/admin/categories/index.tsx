import { Head, Link, useForm } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import StorefrontController from '@/actions/App/Http/Controllers/StorefrontController';
import AdminLayout from '@/components/admin-layout';

type Category = {
    id: number;
    name: string;
    slug: string;
    products_count: number;
    parent: { id: number; name: string } | null;
};
type PaginationLink = { url: string | null; label: string; active: boolean };

export default function CategoriesIndex({
    categories,
}: {
    categories: { data: Category[]; links: PaginationLink[] };
}) {
    const deleteForm = useForm({});

    function deleteCategory(category: Category) {
        if (
            window.confirm(
                `Delete ${category.name}? Categories with products or child categories may be blocked.`,
            )
        ) {
            deleteForm.delete(
                Admin.CategoryController.destroy.url(category.id),
                { preserveScroll: true },
            );
        }
    }

    return (
        <AdminLayout>
            <Head title="Categories" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Catalog
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold">
                        Categories
                    </h1>
                    <p className="mt-2 text-sm text-[#806b58]">
                        Organize products into browsable storefront categories.
                    </p>
                </div>
                <Link
                    href={Admin.CategoryController.create()}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#4b281f] px-5 text-sm font-semibold text-[#fff8e9]"
                >
                    <Plus aria-hidden="true" className="size-4" />
                    Add category
                </Link>
            </div>

            <section className="mt-6 overflow-hidden rounded-2xl border border-[#e4dac9] bg-[#fffdf8]">
                <div className="hidden grid-cols-[minmax(0,1fr)_10rem_8rem_auto] gap-4 bg-[#f1e9db] px-5 py-3 text-xs font-semibold tracking-wide text-[#715e4d] uppercase sm:grid">
                    <span>Category</span>
                    <span>Parent</span>
                    <span>Products</span>
                    <span className="text-right">Actions</span>
                </div>
                {categories.data.map((category) => (
                    <article
                        key={category.id}
                        className="grid gap-3 border-b border-[#eee5d8] p-4 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_10rem_8rem_auto] sm:items-center sm:px-5"
                    >
                        <div className="min-w-0">
                            <Link
                                href={StorefrontController.index({
                                    query: { category: category.slug },
                                })}
                                className="font-semibold text-[#34241c] hover:text-[#a7462b] hover:underline"
                            >
                                {category.name}
                            </Link>
                            <p className="mt-1 truncate text-xs text-[#806b58]">
                                /categories/{category.slug}
                            </p>
                        </div>
                        <span className="text-sm text-[#806b58]">
                            {category.parent?.name ?? 'Top level'}
                        </span>
                        <span className="text-sm">
                            {category.products_count} products
                        </span>
                        <div className="flex items-center gap-2 sm:justify-end">
                            <Link
                                href={Admin.CategoryController.edit(
                                    category.id,
                                )}
                                className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#d9cbb8] px-3 text-sm font-medium hover:border-[#a7462b]"
                            >
                                <Pencil aria-hidden="true" className="size-4" />
                                Edit
                            </Link>
                            <button
                                type="button"
                                onClick={() => deleteCategory(category)}
                                disabled={deleteForm.processing}
                                className="grid size-9 place-items-center rounded-lg text-[#98513f] hover:bg-[#f8e8e4]"
                                aria-label={`Delete ${category.name}`}
                            >
                                <Trash2 aria-hidden="true" className="size-4" />
                            </button>
                        </div>
                    </article>
                ))}
                {categories.data.length === 0 && (
                    <p className="p-12 text-center text-sm text-[#806b58]">
                        No categories yet. Add one to organize your products.
                    </p>
                )}
                <nav
                    aria-label="Category pagination"
                    className="flex flex-wrap gap-2 border-t border-[#eee5d8] p-4"
                >
                    {categories.links.map((link, index) =>
                        link.url ? (
                            <Link
                                key={`${link.label}-${index}`}
                                href={link.url}
                                className={`rounded-lg px-3 py-2 text-xs ${
                                    link.active
                                        ? 'bg-[#4b281f] text-[#fff8e9]'
                                        : 'border border-[#e4dac9] text-[#59483a]'
                                }`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span
                                key={`${link.label}-${index}`}
                                className="rounded-lg border border-[#eee5d8] px-3 py-2 text-xs text-[#b8a896]"
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ),
                    )}
                </nav>
            </section>
        </AdminLayout>
    );
}
