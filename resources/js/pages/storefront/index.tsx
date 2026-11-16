import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowRight, Search } from 'lucide-react';
import { useState } from 'react';
import StorefrontLayout from '@/components/storefront-layout';
import StorefrontProductCard, {
    type StorefrontProduct,
} from '@/components/storefront-product-card';
import { catalog } from '@/actions/App/Http/Controllers/StorefrontController';
import { show as categoryRoute } from '@/routes/categories';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';

type Props = {
    products: {
        data: StorefrontProduct[];
        links: { url: string | null; label: string; active: boolean }[];
    };
    categories: { id: number; name: string; slug: string }[];
    filters: { q?: string | null };
    category: { name: string; slug: string; description: string | null } | null;
};

export default function StorefrontIndex({
    products,
    categories,
    filters,
    category,
}: Props) {
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(locale, key);
    const [query, setQuery] = useState(filters.q ?? '');
    const title = category ? category.name : text('allProducts');

    return (
        <StorefrontLayout>
            <Head title={category?.name ?? text('allProducts')}>
                <meta
                    head-key="description"
                    name="description"
                    content={
                        (category?.description ?? locale === 'bn')
                            ? 'ঘরে তৈরি আচার যত্নে প্রস্তুত করে সারা বাংলাদেশে পৌঁছে দেওয়া হয়।'
                            : 'Explore our collection of homemade achar, made in small batches and delivered across Bangladesh.'
                    }
                />
            </Head>
            <div className="mb-9 flex flex-col justify-between gap-6 border-b border-[#e7ddcd] pb-8 sm:flex-row sm:items-end">
                <div>
                    <Link
                        href="/"
                        className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase"
                    >
                        {text('home')}
                    </Link>
                    <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-5xl">
                        {title}
                    </h1>
                    <p className="mt-3 max-w-xl text-sm leading-6 text-[#79695a]">
                        {category?.description ??
                            (locale === 'bn'
                                ? 'প্রতিটি জারে পরিচিত টক-ঝাল স্বাদ আর অনেক যত্ন।'
                                : 'A little tang, a little warmth, and a lot of care in every jar.')}
                    </p>
                </div>
                <form
                    action={catalog.url()}
                    method="get"
                    className="flex w-full max-w-md items-center gap-2 rounded-full border border-[#ded2c0] bg-white/70 p-1.5 pl-4 focus-within:border-[#a7462b]"
                >
                    <Search
                        size={17}
                        className="text-[#8b7865]"
                        aria-hidden="true"
                    />
                    <input
                        name="q"
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        placeholder={text('findFavorite')}
                        className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#9b8976]"
                    />
                    <button className="rounded-full bg-[#4b281f] px-5 py-2.5 text-xs font-semibold text-[#fff8e9] transition-colors hover:bg-[#a7462b]">
                        {text('search')}
                    </button>
                </form>
            </div>

            <nav
                aria-label={
                    locale === 'bn' ? 'পণ্যের বিভাগ' : 'Product categories'
                }
                className="mb-9 flex gap-2 overflow-x-auto pb-2"
            >
                <Link
                    href={catalog()}
                    className={`shrink-0 rounded-full px-4 py-2 text-sm transition-colors ${category === null ? 'bg-[#4b281f] text-[#fff8e9]' : 'border border-[#ded2c0] hover:border-[#a7462b]'}`}
                >
                    {text('everything')}
                </Link>
                {categories.map((item) => (
                    <Link
                        key={item.id}
                        href={categoryRoute(item.slug)}
                        className={`shrink-0 rounded-full px-4 py-2 text-sm transition-colors ${category?.slug === item.slug ? 'bg-[#4b281f] text-[#fff8e9]' : 'border border-[#ded2c0] hover:border-[#a7462b]'}`}
                    >
                        {item.name}
                    </Link>
                ))}
            </nav>

            {products.data.length > 0 ? (
                <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-3 xl:grid-cols-4">
                    {products.data.map((product) => (
                        <StorefrontProductCard
                            key={product.id}
                            product={product}
                        />
                    ))}
                </div>
            ) : (
                <div className="rounded-[1.5rem] border border-dashed border-[#d8c9b5] bg-[#f5efe4] px-6 py-16 text-center">
                    <p className="font-serif text-2xl">{text('emptyTitle')}</p>
                    <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-[#79695a]">
                        {text('emptyDescription')}
                    </p>
                    <Link
                        href={catalog()}
                        className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#a7462b]"
                    >
                        {text('backToShop')} <ArrowRight size={16} />
                    </Link>
                </div>
            )}

            <nav
                aria-label="Pagination"
                className="mt-12 flex flex-wrap justify-center gap-2"
            >
                {products.links.map((link, index) =>
                    link.url ? (
                        <Link
                            key={`${link.label}-${index}`}
                            href={link.url}
                            className={`rounded-full border px-4 py-2 text-sm ${link.active ? 'border-[#4b281f] bg-[#4b281f] text-white' : 'border-[#ded2c0] hover:border-[#a7462b]'}`}
                        >
                            {link.label
                                .replace('&laquo;', '‹')
                                .replace('&raquo;', '›')}
                        </Link>
                    ) : null,
                )}
            </nav>
        </StorefrontLayout>
    );
}
