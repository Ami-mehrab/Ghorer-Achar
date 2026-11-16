import { Form, Head, Link, useForm } from '@inertiajs/react';
import {
    Copy,
    ExternalLink,
    Pencil,
    Plus,
    Search,
    Trash2,
    X,
} from 'lucide-react';
import { toast } from 'sonner';
import Admin from '@/actions/App/Http/Controllers/Admin';
import StorefrontController from '@/actions/App/Http/Controllers/StorefrontController';
import AdminLayout from '@/components/admin-layout';
import { formatPoysha } from '@/lib/money';
import { productImageUrl } from '@/lib/product-image';

type Category = { id: number; name: string };
type Product = {
    id: number;
    name: string;
    slug: string;
    sku: string | null;
    status: string;
    catalog_metadata: { is_demo_data?: boolean } | null;
    category: Category | null;
    variants: {
        id: number;
        size_label: string;
        sku: string;
        price_poysha: number;
        stock_on_hand: number;
        stock_reserved: number;
        is_active: boolean;
    }[];
    images: { path: string; alt_text: string | null; is_primary: boolean }[];
};
type PaginationLink = { url: string | null; label: string; active: boolean };
type Filters = { q: string; status: string };

const statusLabels: Record<string, string> = {
    draft: 'Draft',
    published: 'Published',
    archived: 'Archived',
};

function ProductRow({
    product,
    onDelete,
    isDeleting,
    canManage,
    statuses,
}: {
    product: Product;
    onDelete: (product: Product) => void;
    isDeleting: boolean;
    canManage: boolean;
    statuses: string[];
}) {
    const statusForm = useForm({ status: product.status });
    const image =
        product.images.find((productImage) => productImage.is_primary) ??
        product.images[0];
    const activeVariants = product.variants.filter(
        (variant) => variant.is_active,
    );
    const availableStock = activeVariants.reduce(
        (total, variant) =>
            total + variant.stock_on_hand - variant.stock_reserved,
        0,
    );

    return (
        <article className="grid gap-4 border-b border-[#eee5d8] p-4 last:border-b-0 lg:grid-cols-[minmax(0,1.3fr)_minmax(12rem,1.2fr)_minmax(9rem,0.9fr)_minmax(13rem,auto)] lg:items-center lg:px-5">
            <div className="flex min-w-0 items-center gap-3">
                {image ? (
                    <img
                        src={productImageUrl(image.path)}
                        alt={image.alt_text ?? product.name}
                        className="size-14 shrink-0 rounded-xl border border-[#e4dac9] object-cover"
                    />
                ) : (
                    <div className="grid size-14 shrink-0 place-items-center rounded-xl bg-[#f1e9db] text-xs text-[#806b58]">
                        No image
                    </div>
                )}
                <div className="min-w-0">
                    <h2 className="truncate font-semibold text-[#34241c]">
                        {product.name}
                    </h2>
                    {product.catalog_metadata?.is_demo_data && (
                        <span className="mt-1 inline-flex rounded-full bg-[#fff1d9] px-2 py-0.5 text-[10px] font-semibold text-[#855c1e]">
                            Demo only
                        </span>
                    )}
                    <p className="mt-1 truncate text-xs text-[#806b58]">
                        {product.category?.name ?? 'Uncategorized'} ·{' '}
                        {product.sku || product.slug}
                    </p>
                </div>
            </div>

            <div className="grid max-w-[18rem] grid-cols-2 items-center gap-2">
                <p className="col-span-2 text-[10px] font-semibold tracking-wide text-[#806b58] uppercase lg:hidden">
                    Variants &amp; price
                </p>
                {product.variants.map((variant) => (
                    <span
                        key={variant.id}
                        className={`flex w-full min-w-0 items-center justify-between gap-1 rounded-lg px-2 py-1.5 text-[11px] leading-4 whitespace-nowrap ${
                            variant.is_active
                                ? 'bg-[#f1e9db] text-[#59483a]'
                                : 'bg-[#f8e8e4] text-[#98513f]'
                        }`}
                    >
                        <span>{variant.size_label}</span>
                        <span>{formatPoysha(variant.price_poysha)}</span>
                    </span>
                ))}
                {product.variants.length === 0 && (
                    <span className="col-span-2 text-sm text-[#806b58]">
                        No variants yet
                    </span>
                )}
            </div>

            <div>
                <p className="mb-1 text-[10px] font-semibold tracking-wide text-[#806b58] uppercase lg:hidden">
                    Publication &amp; stock
                </p>
                {canManage ? (
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            statusForm.patch(
                                Admin.ProductController.updateStatus.url(
                                    product.id,
                                ),
                                {
                                    preserveScroll: true,
                                    onError: (errors) =>
                                        toast.error(
                                            errors.status ??
                                                'Could not update publication status.',
                                        ),
                                },
                            );
                        }}
                        className="grid gap-1.5"
                    >
                        <label
                            htmlFor={`product-status-${product.id}`}
                            className="sr-only"
                        >
                            Publication status for {product.name}
                        </label>
                        <select
                            id={`product-status-${product.id}`}
                            value={statusForm.data.status}
                            onChange={(event) =>
                                statusForm.setData('status', event.target.value)
                            }
                            disabled={statusForm.processing}
                            className="h-9 min-w-28 rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-2 text-xs font-semibold disabled:opacity-60"
                        >
                            {statuses.map((status) => (
                                <option key={status} value={status}>
                                    {statusLabels[status] ?? status}
                                </option>
                            ))}
                        </select>
                        <button
                            type="submit"
                            disabled={
                                statusForm.processing ||
                                statusForm.data.status === product.status
                            }
                            className="w-fit rounded-lg px-2 py-1 text-xs font-semibold text-[#426444] hover:bg-[#e9f0e5] disabled:opacity-40"
                        >
                            {statusForm.processing ? 'Saving...' : 'Save status'}
                        </button>
                    </form>
                ) : (
                    <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            product.status === 'published'
                                ? 'bg-[#e9f0e5] text-[#426444]'
                                : product.status === 'archived'
                                  ? 'bg-[#f1e9db] text-[#806b58]'
                                  : 'bg-[#fff1d9] text-[#855c1e]'
                        }`}
                    >
                        {statusLabels[product.status] ?? product.status}
                    </span>
                )}
                <p className="mt-1 text-xs text-[#806b58]">
                    {availableStock} available
                </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                <p className="w-full text-[10px] font-semibold tracking-wide text-[#806b58] uppercase lg:hidden">
                    Actions
                </p>
                <Link
                    href={Admin.ProductController.edit(product.id)}
                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm font-medium hover:border-[#a7462b]"
                >
                    <Pencil aria-hidden="true" className="size-4" />
                    Edit
                </Link>
                <a
                    href={StorefrontController.show['/p/{product}'].url(
                        product.slug,
                    )}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`Preview ${product.name}`}
                    className="grid size-9 place-items-center rounded-lg border border-[#d9cbb8] bg-[#fffdf8] hover:border-[#a7462b]"
                >
                    <ExternalLink aria-hidden="true" className="size-4" />
                </a>
                <button
                    type="button"
                    onClick={() => {
                        const url = new URL(
                            StorefrontController.show['/p/{product}'].url(
                                product.slug,
                            ),
                            window.location.origin,
                        ).toString();

                        if (!navigator.clipboard) {
                            toast.error(
                                'Clipboard access is unavailable in this browser.',
                            );

                            return;
                        }

                        void navigator.clipboard
                            .writeText(url)
                            .then(() => toast.success('Product link copied.'))
                            .catch(() =>
                                toast.error('Could not copy the product link.'),
                            );
                    }}
                    aria-label={`Copy landing page URL for ${product.name}`}
                    title="Copy landing page URL"
                    className="grid size-9 place-items-center rounded-lg border border-[#d9cbb8] bg-[#fffdf8] hover:border-[#a7462b]"
                >
                    <Copy aria-hidden="true" className="size-4" />
                </button>
                <button
                    type="button"
                    onClick={() => onDelete(product)}
                    disabled={isDeleting}
                    className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-[#98513f] hover:bg-[#f8e8e4] disabled:opacity-50"
                >
                    <Trash2 aria-hidden="true" className="size-4" />
                    Delete
                </button>
            </div>
        </article>
    );
}

export default function ProductsIndex({
    products,
    statuses,
    filters,
    canManage,
}: {
    products: { data: Product[]; links: PaginationLink[] };
    categories: Category[];
    statuses: string[];
    filters: Filters;
    canManage: boolean;
}) {
    const deleteForm = useForm({});

    function deleteProduct(product: Product) {
        if (
            window.confirm(
                `Permanently delete ${product.name}? Products with order, review, or inventory history cannot be deleted.`,
            )
        ) {
            deleteForm.delete(Admin.ProductController.destroy.url(product.id), {
                preserveScroll: true,
                onError: (errors) =>
                    toast.error(
                        errors.product ?? 'Could not delete this product.',
                    ),
            });
        }
    }

    return (
        <AdminLayout>
            <Head title="Products" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Catalog
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold">
                        Products
                    </h1>
                    <p className="mt-2 text-sm text-[#806b58]">
                        Manage product details, variants, pricing, images, and
                        availability.
                    </p>
                </div>
                <Link
                    href={Admin.ProductController.create()}
                    className="inline-flex h-11 items-center gap-2 rounded-full bg-[#4b281f] px-5 text-sm font-semibold text-[#fff8e9] transition hover:bg-[#63382c]"
                >
                    <Plus aria-hidden="true" className="size-4" />
                    Add product
                </Link>
            </div>

            <section className="mt-6 overflow-hidden rounded-2xl border border-[#e4dac9] bg-[#fffdf8]">
                <Form
                    {...Admin.ProductController.index.form()}
                    className="grid gap-3 border-b border-[#eee5d8] bg-[#fbf8f1] p-4 sm:grid-cols-[minmax(12rem,1fr)_12rem_auto_auto] sm:items-center"
                >
                    <label className="relative">
                        <span className="sr-only">Search products</span>
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-[#806b58]"
                        />
                        <input
                            name="q"
                            defaultValue={filters.q}
                            placeholder="Name, SKU, or URL"
                            className="h-10 w-full rounded-lg border border-[#d9cbb8] bg-[#fffdf8] pr-3 pl-9 text-sm"
                        />
                    </label>
                    <label>
                        <span className="sr-only">Filter by status</span>
                        <select
                            name="status"
                            defaultValue={filters.status}
                            className="h-10 w-full rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm"
                        >
                            <option value="">All statuses</option>
                            {statuses.map((status) => (
                                <option key={status} value={status}>
                                    {statusLabels[status] ?? status}
                                </option>
                            ))}
                        </select>
                    </label>
                    <button className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#4b281f] px-4 text-sm font-semibold text-[#fff8e9]">
                        <Search aria-hidden="true" className="size-4" />
                        Filter
                    </button>
                    {(filters.q || filters.status) && (
                        <Link
                            href={Admin.ProductController.index()}
                            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm text-[#806b58] hover:bg-[#f1e9db]"
                        >
                            <X aria-hidden="true" className="size-4" />
                            Clear
                        </Link>
                    )}
                </Form>

                <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(12rem,1.2fr)_minmax(9rem,0.9fr)_minmax(13rem,auto)] gap-4 bg-[#f1e9db] px-5 py-3 text-xs font-semibold tracking-wide text-[#715e4d] uppercase lg:grid">
                    <span>Product</span>
                    <span>Variants &amp; price</span>
                    <span>Publication &amp; stock</span>
                    <span className="text-right">Actions</span>
                </div>

                {products.data.map((product) => (
                    <ProductRow
                        key={product.id}
                        product={product}
                        onDelete={deleteProduct}
                        isDeleting={deleteForm.processing}
                        canManage={canManage}
                        statuses={statuses}
                    />
                ))}

                {products.data.length === 0 && (
                    <div className="px-6 py-16 text-center">
                        <h2 className="font-serif text-xl font-semibold">
                            No products found
                        </h2>
                        <p className="mt-2 text-sm text-[#806b58]">
                            Try another search, or add your first product.
                        </p>
                        <Link
                            href={Admin.ProductController.create()}
                            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[#4b281f] px-4 text-sm font-semibold text-[#fff8e9]"
                        >
                            <Plus aria-hidden="true" className="size-4" />
                            Add product
                        </Link>
                    </div>
                )}

                <nav
                    aria-label="Product pagination"
                    className="flex flex-wrap gap-2 border-t border-[#eee5d8] p-4"
                >
                    {products.links.map((link, index) =>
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
