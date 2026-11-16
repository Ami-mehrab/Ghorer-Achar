import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { ArrowLeft, ArrowRight, Trash2 } from 'lucide-react';
import CartController from '@/actions/App/Http/Controllers/CartController';
import CheckoutController from '@/actions/App/Http/Controllers/CheckoutController';
import StorefrontLayout from '@/components/storefront-layout';
import { formatPoysha } from '@/lib/money';
import StorefrontController from '@/actions/App/Http/Controllers/StorefrontController';
import { landing as productLanding } from '@/routes/products';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';

type Item = {
    id: number;
    quantity: number;
    line_total_poysha: number;
    variant: {
        id: number;
        name: string;
        size_label: string;
        price_poysha: number;
        available_stock: number;
        product: { name: string; slug: string; image: string | null };
    };
};

function CartLine({ item }: { item: Item }) {
    const update = useForm({ quantity: item.quantity });
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(locale, key);

    return (
        <article className="grid gap-4 border-b border-[#e7ddcd] py-6 sm:grid-cols-[6rem_1fr_auto] sm:items-center">
            {item.variant.product.image ? (
                <img
                    src={item.variant.product.image}
                    alt={item.variant.product.name}
                    className="size-24 rounded-xl object-cover"
                />
            ) : (
                <div
                    className="grid size-24 place-items-center rounded-xl bg-[radial-gradient(ellipse_at_55%_48%,#f4d18c_0%,#e4b75e_32%,#c6773c_68%,#91452c_100%)] font-serif text-lg text-[#4c2b1d]"
                    aria-hidden="true"
                >
                    ঘরের আচার
                </div>
            )}
            <div>
                <Link
                    href={productLanding(item.variant.product.slug)}
                    className="font-serif text-xl font-semibold hover:text-[#a7462b]"
                >
                    {item.variant.product.name}
                </Link>
                <p className="mt-1 text-sm text-[#79695a]">
                    {item.variant.size_label} ·{' '}
                    {formatPoysha(item.variant.price_poysha)} {text('each')}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            update.patch(CartController.update.url(item.id));
                        }}
                        className="flex items-center gap-2"
                    >
                        <label
                            htmlFor={`quantity-${item.id}`}
                            className="sr-only"
                        >
                            {text('quantity')} · {item.variant.product.name}
                        </label>
                        <input
                            id={`quantity-${item.id}`}
                            type="number"
                            min={1}
                            max={50}
                            value={update.data.quantity}
                            onChange={(event) =>
                                update.setData(
                                    'quantity',
                                    Number(event.target.value),
                                )
                            }
                            className="h-10 w-20 rounded-full border border-[#ded2c0] bg-[#fffdf8] px-3 text-center"
                        />
                        <button
                            disabled={update.processing}
                            className="rounded-full border border-[#ded2c0] px-4 py-2 text-xs font-semibold transition-colors hover:border-[#a7462b] hover:text-[#a7462b]"
                        >
                            {text('update')}
                        </button>
                    </form>
                    <Link
                        href={CartController.destroy(item.id)}
                        method="delete"
                        as="button"
                        className="inline-flex items-center gap-1.5 text-xs text-[#8b6a58] transition-colors hover:text-[#a7462b]"
                    >
                        <Trash2 size={14} aria-hidden="true" />
                        {text('remove')}
                    </Link>
                </div>
                {update.errors.quantity && (
                    <p className="mt-2 text-xs text-[#a7462b]">
                        {update.errors.quantity}
                    </p>
                )}
            </div>
            <p className="font-semibold text-[#4b281f]">
                {formatPoysha(item.line_total_poysha)}
            </p>
        </article>
    );
}

export default function CartIndex({
    items,
    subtotal_poysha,
}: {
    items: Item[];
    subtotal_poysha: number;
}) {
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(locale, key);

    return (
        <StorefrontLayout>
            <Head title={text('yourBag')} />
            <div className="mb-7">
                <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                    {text('goodChoice')}
                </p>
                <h1 className="mt-2 font-serif text-4xl font-medium sm:text-5xl">
                    {text('yourBag')}
                </h1>
            </div>
            {items.length === 0 ? (
                <div className="rounded-[1.5rem] bg-[#efe6d7] px-6 py-16 text-center">
                    <p className="font-serif text-3xl">{text('bagWaiting')}</p>
                    <p className="mt-2 text-sm text-[#79695a]">
                        {text('findJar')}
                    </p>
                    <Link
                        href={StorefrontController.catalog()}
                        className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#4b281f] px-6 text-sm font-semibold text-[#fff8e9] transition-colors hover:bg-[#a7462b]"
                    >
                        {text('explorePantry')} <ArrowRight size={16} />
                    </Link>
                </div>
            ) : (
                <div className="grid gap-8 lg:grid-cols-[1fr_21rem]">
                    <section>
                        {items.map((item) => (
                            <CartLine key={item.id} item={item} />
                        ))}
                        <Link
                            href={StorefrontController.catalog()}
                            className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-[#a7462b]"
                        >
                            <ArrowLeft size={15} /> {text('keepBrowsing')}
                        </Link>
                    </section>
                    <aside className="h-fit rounded-[1.35rem] bg-[#efe6d7] p-5 sm:p-6">
                        <h2 className="font-serif text-2xl font-semibold">
                            {text('quickSummary')}
                        </h2>
                        <div className="mt-5 flex justify-between text-sm">
                            <span className="text-[#79695a]">
                                {text('subtotal')}
                            </span>
                            <strong>{formatPoysha(subtotal_poysha)}</strong>
                        </div>
                        <p className="mt-3 text-xs leading-5 text-[#806b58]">
                            {text('deliveryDiscountCheckout')}
                        </p>
                        <Link
                            href={CheckoutController.show()}
                            className="mt-6 flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#4b281f] px-5 text-sm font-semibold text-[#fff8e9] transition-colors hover:bg-[#a7462b]"
                        >
                            {text('continueCheckout')} <ArrowRight size={16} />
                        </Link>
                        <p className="mt-4 text-center text-xs text-[#806b58]">
                            {text('secureGuestCash')}
                        </p>
                    </aside>
                </div>
            )}
        </StorefrontLayout>
    );
}
