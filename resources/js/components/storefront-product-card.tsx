import { ArrowUpRight, ShoppingBag, Star } from 'lucide-react';
import { Link, useForm, usePage } from '@inertiajs/react';
import CartController from '@/actions/App/Http/Controllers/CartController';
import { formatPoysha } from '@/lib/money';
import { landing } from '@/routes/products';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';

export type StorefrontProduct = {
    id: number;
    name: string;
    slug: string;
    short_description: string | null;
    images: { url: string; alt_text: string | null; is_primary: boolean }[];
    variants: {
        id: number;
        size_label: string;
        price_poysha: number;
        compare_at_price_poysha: number | null;
        available_stock: number;
    }[];
    average_rating: number | null;
    reviews_count: number;
};

export default function StorefrontProductCard({
    product,
}: {
    product: StorefrontProduct;
}) {
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(locale, key);
    const image =
        product.images.find((item) => item.is_primary) ?? product.images[0];
    const variants = product.variants.filter(
        (variant) => variant.available_stock > 0,
    );
    const availableVariant = variants.reduce<
        StorefrontProduct['variants'][number] | undefined
    >(
        (lowest, variant) =>
            !lowest || variant.price_poysha < lowest.price_poysha
                ? variant
                : lowest,
        undefined,
    );
    const lowestPrice = Math.min(
        ...variants.map((variant) => variant.price_poysha),
    );
    const addToCart = useForm({
        product_variant_id: availableVariant?.id ?? 0,
        quantity: 1,
    });
    const formatNumber = (value: number) =>
        value.toLocaleString(locale === 'bn' ? 'bn-BD' : 'en-US');

    return (
        <article className="group overflow-hidden rounded-[1.35rem] bg-[#fffdf8]">
            <Link href={landing(product.slug)} className="block">
                <div className="relative aspect-[4/4.2] overflow-hidden">
                    {image ? (
                        <img
                            src={image.url}
                            alt={image.alt_text ?? product.name}
                            loading="lazy"
                            className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                    ) : (
                        <div className="grid size-full place-items-center bg-[radial-gradient(ellipse_at_55%_48%,#f4d18c_0%,#e4b75e_32%,#c6773c_68%,#91452c_100%)]">
                            <div className="grid size-36 place-items-center rounded-full border border-white/55 bg-[#fff9e9]/45 font-serif text-2xl text-[#4c2b1d] shadow-xl backdrop-blur-sm">
                                ঘরের আচার
                            </div>
                        </div>
                    )}
                    <span className="absolute top-4 left-4 rounded-full bg-[#fffaf0]/90 px-3 py-1 text-[10px] font-semibold tracking-[0.16em] text-[#6b4934] uppercase backdrop-blur">
                        {text('smallBatch')}
                    </span>
                    <span className="absolute right-4 bottom-4 grid size-10 translate-y-2 place-items-center rounded-full bg-[#fffaf0] text-[#4b281f] opacity-0 shadow-sm transition-all group-hover:translate-y-0 group-hover:opacity-100">
                        <ArrowUpRight size={18} aria-hidden="true" />
                    </span>
                </div>
                <div className="px-1 pt-3 pb-2 sm:pt-4">
                    <div className="flex items-start justify-between gap-2 sm:gap-3">
                        <h3 className="font-serif text-base font-semibold transition-colors group-hover:text-[#a7462b] sm:text-xl">
                            {product.name}
                        </h3>
                        {product.average_rating !== null &&
                            product.reviews_count > 0 && (
                                <span className="flex shrink-0 items-center gap-1 pt-1 text-xs text-[#816c59]">
                                    <Star
                                        size={13}
                                        fill="currentColor"
                                        aria-hidden="true"
                                    />
                                    {Number(
                                        product.average_rating,
                                    ).toLocaleString(
                                        locale === 'bn' ? 'bn-BD' : 'en-US',
                                        {
                                            minimumFractionDigits: 1,
                                            maximumFractionDigits: 1,
                                        },
                                    )}
                                    <span>
                                        · {formatNumber(product.reviews_count)}{' '}
                                        {text('reviewCount')}
                                    </span>
                                </span>
                            )}
                    </div>
                    {product.short_description && (
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-[#79695a] sm:text-sm sm:leading-6">
                            {product.short_description}
                        </p>
                    )}
                    <p className="mt-2 text-xs font-semibold text-[#4b281f] sm:mt-3 sm:text-sm">
                        {variants.length > 1 ? `${text('fromPrice')} ` : ''}
                        {variants.length > 0
                            ? formatPoysha(lowestPrice)
                            : text('unavailable')}
                    </p>
                </div>
            </Link>
            <div className="px-3 pb-3 sm:px-4 sm:pb-4">
                <button
                    type="button"
                    disabled={!availableVariant || addToCart.processing}
                    onClick={() => addToCart.post(CartController.store.url())}
                    aria-label={`${text('addToCart')}: ${product.name}`}
                    className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-full border border-[#4b281f] px-3 text-xs font-semibold text-[#4b281f] transition-colors hover:bg-[#f1e7d8] disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
                >
                    <ShoppingBag size={15} aria-hidden="true" />
                    {addToCart.processing
                        ? text('addingToBag')
                        : text('addToCart')}
                </button>
            </div>
        </article>
    );
}
