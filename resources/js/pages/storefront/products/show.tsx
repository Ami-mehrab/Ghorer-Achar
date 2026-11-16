import { Head, Link, router, useForm, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    ChevronLeft,
    ChevronRight,
    ShieldCheck,
    ShoppingBag,
    Star,
    Truck,
} from 'lucide-react';
import { useState } from 'react';
import CartController from '@/actions/App/Http/Controllers/CartController';
import CheckoutController from '@/actions/App/Http/Controllers/CheckoutController';
import ReviewController from '@/actions/App/Http/Controllers/ReviewController';
import StorefrontController from '@/actions/App/Http/Controllers/StorefrontController';
import StorefrontLayout from '@/components/storefront-layout';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { formatPoysha } from '@/lib/money';
import { show as categoryRoute } from '@/routes/categories';
import { home } from '@/routes';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';

type Variant = {
    id: number;
    name: string;
    size_label: string;
    price_poysha: number;
    compare_at_price_poysha: number | null;
    available_stock: number;
};

type Product = {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    short_description: string | null;
    ingredients: string | null;
    storage_instructions: string | null;
    seo_title: string | null;
    seo_description: string | null;
    og_image?: string;
    category: { name: string; slug: string } | null;
    images: { url: string; alt_text: string | null; is_primary: boolean }[];
    variants: Variant[];
    average_rating: number | null;
    reviews_count: number;
    reviews: {
        rating: number;
        title: string | null;
        body: string;
        customer: string;
        created_at: string | null;
    }[];
};

type Zone = { id: number; name: string; regions: string[] };
type Props = {
    product: Product;
    shipping_zones: Zone[];
    canonical_url: string;
};

type DeliveryFields = {
    product_variant_id: number;
    quantity: number;
    shipping_zone_id: number;
    customer_name: string;
    customer_email: string;
    customer_phone: string;
    shipping_region: string;
    shipping_city: string;
    shipping_area: string;
    shipping_postal_code: string;
    shipping_address: string;
    customer_note: string;
    payment_method: 'cash_on_delivery';
};

const faqs = {
    bn: [
        {
            question: 'কীভাবে অর্ডার দেব?',
            answer: 'জারের আকার বেছে নিয়ে ব্যাগে যোগ করুন, তারপর ডেলিভারির তথ্য দিন। সরাসরি অর্ডারের জন্য “এখনই অর্ডার করুন” বেছে নিতে পারেন।',
        },
        {
            question: 'কোথায় ডেলিভারি করা হয়?',
            answer: 'সক্রিয় ডেলিভারি জোন ও খরচ চেকআউটে দেখানো হয়।',
        },
        {
            question: 'আচার কীভাবে সংরক্ষণ করব?',
            answer: 'পণ্যের যাচাইকৃত সংরক্ষণ নির্দেশনা দেখুন। নির্দেশনা না থাকলে দোকানের সঙ্গে যাচাই করুন।',
        },
        {
            question: 'কখন মূল্য পরিশোধ করব?',
            answer: 'অর্ডার ডেলিভারির সময় ক্যাশে মূল্য পরিশোধ করুন।',
        },
    ],
    en: [
        {
            question: 'How do I place an order?',
            answer: 'Choose a jar size, add it to your bag, and enter your delivery details at checkout. You can also use Order now for a direct, single-product checkout.',
        },
        {
            question: 'Where do you deliver?',
            answer: 'Available delivery districts and charges are shown at checkout based on the active delivery zones.',
        },
        {
            question: 'How should I store my achar?',
            answer: 'Follow the verified storage instructions listed for this product. If none are available, please check with the shop.',
        },
        {
            question: 'When do I pay?',
            answer: 'Payment is collected in cash when your order is delivered.',
        },
    ],
};

export default function ProductShow({
    product,
    shipping_zones: zones,
    canonical_url,
}: Props) {
    const { auth, locale } = usePage<{
        auth: {
            customer: {
                name: string;
                email: string;
                phone?: string;
            } | null;
        };
        locale: StorefrontLocale;
    }>().props;
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(locale, key);
    const firstVariant = product.variants[0];
    const firstZone = zones[0];
    const [selectedVariantId, setSelectedVariantId] = useState(
        firstVariant?.id ?? 0,
    );
    const [quantity, setQuantity] = useState(1);
    const [zoneId, setZoneId] = useState(firstZone?.id ?? 0);
    const [region, setRegion] = useState(firstZone?.regions[0] ?? '');
    const [activeImage, setActiveImage] = useState(0);
    const [quickOrderOpen, setQuickOrderOpen] = useState(false);
    const selectedZone = zones.find((zone) => zone.id === zoneId);
    const selectedVariant = product.variants.find(
        (variant) => variant.id === selectedVariantId,
    );
    const image = product.images[activeImage];
    const addToCart = useForm({
        product_variant_id: selectedVariantId,
        quantity: 1,
    });
    const quickOrder = useForm<DeliveryFields>({
        product_variant_id: selectedVariantId,
        quantity: 1,
        shipping_zone_id: zoneId,
        customer_name: auth.customer?.name ?? '',
        customer_email: auth.customer?.email ?? '',
        customer_phone:
            typeof auth.customer?.phone === 'string' ? auth.customer.phone : '',
        shipping_region: region,
        shipping_city: '',
        shipping_area: '',
        shipping_postal_code: '',
        shipping_address: '',
        customer_note: '',
        payment_method: 'cash_on_delivery',
    });
    const review = useForm({ rating: 5, title: '', body: '' });
    const discounted =
        selectedVariant?.compare_at_price_poysha !== null &&
        selectedVariant?.compare_at_price_poysha !== undefined &&
        selectedVariant.compare_at_price_poysha > selectedVariant.price_poysha;
    const itemError = Object.entries(quickOrder.errors).find(
        ([key]) => key === 'items',
    )?.[1];

    function selectVariant(id: number) {
        setSelectedVariantId(id);
        addToCart.setData((data) => ({
            ...data,
            product_variant_id: id,
            quantity,
        }));
        quickOrder.setData((data) => ({
            ...data,
            product_variant_id: id,
            quantity,
        }));
    }

    function updateQuantity(nextQuantity: number) {
        const safeQuantity = Math.max(1, Math.min(50, nextQuantity));
        setQuantity(safeQuantity);
        addToCart.setData((data) => ({ ...data, quantity: safeQuantity }));
        quickOrder.setData((data) => ({ ...data, quantity: safeQuantity }));
    }

    function selectZone(id: number) {
        const zone = zones.find((item) => item.id === id);
        const nextRegion = zone?.regions[0] ?? '';
        setZoneId(id);
        setRegion(nextRegion);
        quickOrder.setData((data) => ({
            ...data,
            shipping_zone_id: id,
            shipping_region: nextRegion,
        }));
    }

    function checkoutFromQuickOrder() {
        addToCart.post(CartController.store.url(), {
            onSuccess: () => {
                router.visit(CheckoutController.show.url());
            },
        });
    }

    return (
        <StorefrontLayout>
            <Head title={product.seo_title ?? product.name}>
                <meta
                    head-key="description"
                    name="description"
                    content={product.seo_description ?? product.name}
                />
                <link
                    head-key="canonical"
                    rel="canonical"
                    href={canonical_url}
                />
                <meta property="og:type" content="product" />
                <meta
                    property="og:title"
                    content={product.seo_title ?? product.name}
                />
                <meta
                    property="og:description"
                    content={product.seo_description ?? product.name}
                />
                <meta property="og:url" content={canonical_url} />
                {product.og_image && (
                    <meta property="og:image" content={product.og_image} />
                )}
            </Head>

            <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#806b58]">
                <Link href={home()} className="hover:text-[#a7462b]">
                    {text('home')}
                </Link>
                <span aria-hidden="true">/</span>
                <Link
                    href={StorefrontController.catalog()}
                    className="hover:text-[#a7462b]"
                >
                    {text('allAchar')}
                </Link>
                {product.category && (
                    <>
                        <span aria-hidden="true">/</span>
                        <Link
                            href={categoryRoute(product.category.slug)}
                            className="hover:text-[#a7462b]"
                        >
                            {product.category.name}
                        </Link>
                    </>
                )}
            </div>

            <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
                <div>
                    <div className="relative overflow-hidden rounded-[1.6rem] bg-[#eee4d4]">
                        {image ? (
                            <img
                                src={image.url}
                                alt={image.alt_text ?? product.name}
                                fetchPriority="high"
                                className="aspect-square w-full object-cover"
                            />
                        ) : (
                            <div className="grid aspect-square place-items-center bg-[radial-gradient(ellipse_at_55%_48%,#f4d18c_0%,#e4b75e_32%,#c6773c_68%,#91452c_100%)]">
                                <div className="grid size-48 place-items-center rounded-full border border-white/60 bg-[#fff9e9]/45 font-serif text-4xl text-[#4c2b1d] shadow-xl backdrop-blur-sm sm:size-60">
                                    ঘরের আচার
                                </div>
                            </div>
                        )}
                        {product.images.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    aria-label={text('previousImage')}
                                    onClick={() =>
                                        setActiveImage(
                                            (activeImage -
                                                1 +
                                                product.images.length) %
                                                product.images.length,
                                        )
                                    }
                                    className="absolute top-1/2 left-4 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-[#fffaf0]/90 text-[#4b281f] shadow"
                                >
                                    <ChevronLeft size={19} />
                                </button>
                                <button
                                    type="button"
                                    aria-label={text('nextImage')}
                                    onClick={() =>
                                        setActiveImage(
                                            (activeImage + 1) %
                                                product.images.length,
                                        )
                                    }
                                    className="absolute top-1/2 right-4 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-[#fffaf0]/90 text-[#4b281f] shadow"
                                >
                                    <ChevronRight size={19} />
                                </button>
                            </>
                        )}
                    </div>
                    {product.images.length > 1 && (
                        <div className="mt-3 grid grid-cols-4 gap-3 sm:grid-cols-5">
                            {product.images.map((item, index) => (
                                <button
                                    key={item.url}
                                    type="button"
                                    onClick={() => setActiveImage(index)}
                                    aria-label={text(
                                        'viewProductImage',
                                    ).replace('{number}', String(index + 1))}
                                    aria-pressed={activeImage === index}
                                    className={`overflow-hidden rounded-xl border-2 ${activeImage === index ? 'border-[#a7462b]' : 'border-transparent'}`}
                                >
                                    <img
                                        src={item.url}
                                        alt={item.alt_text ?? product.name}
                                        loading="lazy"
                                        className="aspect-square w-full object-cover"
                                    />
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <section className="flex flex-col">
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        {text('fromOurKitchen')}
                    </p>
                    <h1 className="mt-3 font-serif text-4xl leading-tight font-medium tracking-tight sm:text-5xl">
                        {product.name}
                    </h1>
                    <p className="mt-4 max-w-xl leading-7 text-[#79695a]">
                        {product.short_description ?? product.description}
                    </p>

                    {product.reviews_count > 0 &&
                        product.average_rating !== null && (
                            <a
                                href="#reviews"
                                className="mt-4 inline-flex w-fit items-center gap-2 text-sm text-[#72583e]"
                            >
                                <span
                                    className="flex text-[#b77d2e]"
                                    aria-label={`${text('ratingSummary')}: ${product.average_rating}, ${product.reviews_count} ${text('reviewCount')}`}
                                >
                                    {Array.from(
                                        {
                                            length: Math.round(
                                                product.average_rating,
                                            ),
                                        },
                                        (_, index) => (
                                            <Star
                                                key={index}
                                                size={14}
                                                fill="currentColor"
                                            />
                                        ),
                                    )}
                                </span>
                                {product.average_rating.toLocaleString(
                                    locale === 'bn' ? 'bn-BD' : 'en-US',
                                    {
                                        minimumFractionDigits: 1,
                                        maximumFractionDigits: 1,
                                    },
                                )}
                                {' · '}
                                {product.reviews_count.toLocaleString(
                                    locale === 'bn' ? 'bn-BD' : 'en-US',
                                )}{' '}
                                {text('reviewCount')}
                            </a>
                        )}

                    <div className="mt-7">
                        <h2 className="text-xs font-semibold tracking-[0.15em] text-[#806b58] uppercase">
                            {text('chooseYourJar')}
                        </h2>
                        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {product.variants.map((variant) => {
                                const isSelected =
                                    variant.id === selectedVariantId;
                                const isUnavailable =
                                    variant.available_stock < 1;

                                return (
                                    <button
                                        key={variant.id}
                                        type="button"
                                        disabled={isUnavailable}
                                        onClick={() =>
                                            selectVariant(variant.id)
                                        }
                                        aria-pressed={isSelected}
                                        className={`rounded-xl border px-4 py-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${isSelected ? 'border-[#a7462b] bg-[#f2e7d6] ring-1 ring-[#a7462b]' : 'border-[#ded2c0] bg-white/45 hover:border-[#a7462b]'}`}
                                    >
                                        <span className="block text-sm font-semibold">
                                            {variant.size_label}
                                        </span>
                                        <span className="mt-1 block text-sm text-[#72583e]">
                                            {formatPoysha(variant.price_poysha)}
                                        </span>
                                        {isUnavailable && (
                                            <span className="mt-1 block text-xs text-[#a7462b]">
                                                {text('soldOut')}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {selectedVariant && (
                        <div className="mt-6 flex items-end gap-3">
                            <p className="font-serif text-3xl font-semibold text-[#4b281f]">
                                {formatPoysha(selectedVariant.price_poysha)}
                            </p>
                            {discounted && (
                                <p className="pb-1 text-base text-[#9b8976] line-through">
                                    {formatPoysha(
                                        selectedVariant.compare_at_price_poysha!,
                                    )}
                                </p>
                            )}
                        </div>
                    )}
                    <p className="mt-1 text-xs text-[#806b58]">
                        {text('taxesAndDelivery')}
                    </p>

                    <div className="mt-6 flex items-end gap-3">
                        <div>
                            <label
                                htmlFor="product-quantity"
                                className="mb-2 block text-xs font-semibold tracking-[0.12em] text-[#806b58] uppercase"
                            >
                                {text('quantity')}
                            </label>
                            <div className="flex h-12 items-center rounded-full border border-[#ded2c0] bg-white/60">
                                <button
                                    type="button"
                                    aria-label={text('decreaseQuantity')}
                                    onClick={() => updateQuantity(quantity - 1)}
                                    className="grid size-11 place-items-center"
                                >
                                    −
                                </button>
                                <input
                                    id="product-quantity"
                                    type="number"
                                    min={1}
                                    max={50}
                                    value={quantity}
                                    onChange={(event) =>
                                        updateQuantity(
                                            Number(event.target.value),
                                        )
                                    }
                                    className="w-10 bg-transparent text-center text-sm outline-none"
                                />
                                <button
                                    type="button"
                                    aria-label={text('increaseQuantity')}
                                    onClick={() => updateQuantity(quantity + 1)}
                                    className="grid size-11 place-items-center"
                                >
                                    +
                                </button>
                            </div>
                        </div>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-3">
                        <button
                            type="button"
                            disabled={
                                addToCart.processing ||
                                !selectedVariant ||
                                selectedVariant.available_stock < 1
                            }
                            onClick={() =>
                                addToCart.post(CartController.store.url())
                            }
                            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#4b281f] px-3 text-xs font-semibold text-[#fff8e9] transition-colors hover:bg-[#a7462b] disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm"
                        >
                            <ShoppingBag size={16} aria-hidden="true" />
                            {addToCart.processing
                                ? text('addingToBag')
                                : text('addToCart')}
                        </button>
                        <button
                            type="button"
                            onClick={() => setQuickOrderOpen(true)}
                            disabled={
                                !selectedVariant ||
                                selectedVariant.available_stock < 1
                            }
                            className="min-h-12 rounded-full border border-[#4b281f] px-3 text-xs font-semibold text-[#4b281f] transition-colors hover:bg-[#f1e7d8] disabled:cursor-not-allowed disabled:opacity-50 sm:px-5 sm:text-sm"
                        >
                            {text('orderNow')}
                        </button>
                    </div>
                    {(addToCart.errors.quantity ||
                        addToCart.errors.product_variant_id) && (
                        <p className="mt-2 text-sm text-[#a7462b]">
                            {addToCart.errors.quantity ??
                                addToCart.errors.product_variant_id}
                        </p>
                    )}

                    <div className="mt-7 grid gap-3 border-y border-[#e7ddcd] py-5 text-sm sm:grid-cols-2">
                        <div className="flex items-center gap-3">
                            <Truck
                                size={18}
                                className="shrink-0 text-[#a7462b]"
                                aria-hidden="true"
                            />
                            <span>{text('deliveryOptions')}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <ShieldCheck
                                size={18}
                                className="shrink-0 text-[#a7462b]"
                                aria-hidden="true"
                            />
                            <span>{text('payOnDelivery')}</span>
                        </div>
                    </div>

                    <a
                        href="#about-this-jar"
                        className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-medium text-[#a7462b]"
                    >
                        {text('moreAboutJar')} <ArrowDown size={15} />
                    </a>
                </section>
            </div>

            <Dialog open={quickOrderOpen} onOpenChange={setQuickOrderOpen}>
                <DialogContent
                    closeLabel={text('closeDialog')}
                    className="max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-3xl border-[#e7ddcd] bg-[#fffdf8] p-5 sm:max-w-2xl sm:p-8"
                >
                    <DialogHeader className="pr-8 text-left">
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                            {text('straightToDoor')}
                        </p>
                        <DialogTitle className="font-serif text-2xl font-medium text-[#4b281f] sm:text-3xl">
                            {text('orderThisJar')}
                        </DialogTitle>
                        <DialogDescription className="leading-6 text-[#79695a]">
                            {text('orderInstructions')}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="flex items-center gap-3 rounded-2xl bg-[#f3ecdf] p-3 sm:p-4">
                        {product.images[0] && (
                            <img
                                src={product.images[0].url}
                                alt=""
                                className="size-14 rounded-xl object-cover"
                            />
                        )}
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold">
                                {product.name}
                            </p>
                            <p className="mt-1 text-xs text-[#79695a]">
                                {selectedVariant?.size_label ??
                                    text('chooseSize')}
                                {selectedVariant
                                    ? ` · ${quantity} ${text('jar')}`
                                    : ''}
                            </p>
                        </div>
                        {selectedVariant && (
                            <p className="shrink-0 font-serif text-lg font-semibold text-[#4b281f]">
                                {formatPoysha(
                                    selectedVariant.price_poysha * quantity,
                                )}
                            </p>
                        )}
                    </div>

                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            quickOrder.post(
                                CheckoutController.quickOrder.url(product.slug),
                                {
                                    onSuccess: () => setQuickOrderOpen(false),
                                },
                            );
                        }}
                        className="grid gap-4 sm:grid-cols-2"
                    >
                        {(
                            [
                                {
                                    name: 'customer_name',
                                    label: text('fullName'),
                                    type: 'text',
                                    placeholder: text('fullName'),
                                    required: true,
                                },
                                {
                                    name: 'customer_phone',
                                    label: text('bangladeshPhone'),
                                    type: 'tel',
                                    placeholder: '01XXXXXXXXX',
                                    required: true,
                                },
                                {
                                    name: 'customer_email',
                                    label: text('emailOptional'),
                                    type: 'email',
                                    placeholder: 'you@example.com',
                                    required: false,
                                },
                                {
                                    name: 'shipping_postal_code',
                                    label: text('postalCodeOptional'),
                                    type: 'text',
                                    placeholder: '1205',
                                    required: false,
                                },
                                {
                                    name: 'shipping_city',
                                    label: text('upazila'),
                                    type: 'text',
                                    placeholder: text('upazila'),
                                    required: true,
                                },
                                {
                                    name: 'shipping_area',
                                    label: text('area'),
                                    type: 'text',
                                    placeholder: text('area'),
                                    required: true,
                                },
                            ] as const
                        ).map((field) => (
                            <label
                                key={field.name}
                                htmlFor={`quick-order-${field.name}`}
                                className="grid gap-1.5 text-xs"
                            >
                                <span className="font-semibold text-[#695747]">
                                    {field.label}
                                </span>
                                <input
                                    id={`quick-order-${field.name}`}
                                    type={field.type}
                                    required={field.required}
                                    placeholder={field.placeholder}
                                    value={quickOrder.data[field.name]}
                                    onChange={(event) =>
                                        quickOrder.setData(
                                            field.name,
                                            event.target.value,
                                        )
                                    }
                                    className="h-11 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3 text-sm outline-none focus:border-[#a7462b]"
                                />
                                {quickOrder.errors[field.name] && (
                                    <span className="text-[#a7462b]">
                                        {quickOrder.errors[field.name]}
                                    </span>
                                )}
                            </label>
                        ))}

                        <label className="grid gap-1.5 text-xs">
                            <span className="font-semibold text-[#695747]">
                                {text('deliveryZone')}
                            </span>
                            <select
                                required
                                value={zoneId || ''}
                                onChange={(event) =>
                                    selectZone(Number(event.target.value))
                                }
                                className="h-11 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3 text-sm"
                            >
                                {zones.map((zone) => (
                                    <option key={zone.id} value={zone.id}>
                                        {zone.name}
                                    </option>
                                ))}
                            </select>
                            {quickOrder.errors.shipping_zone_id && (
                                <span className="text-[#a7462b]">
                                    {quickOrder.errors.shipping_zone_id}
                                </span>
                            )}
                        </label>

                        <label className="grid gap-1.5 text-xs">
                            <span className="font-semibold text-[#695747]">
                                {text('district')}
                            </span>
                            <select
                                required
                                value={region}
                                onChange={(event) => {
                                    setRegion(event.target.value);
                                    quickOrder.setData(
                                        'shipping_region',
                                        event.target.value,
                                    );
                                }}
                                className="h-11 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3 text-sm"
                            >
                                {(selectedZone?.regions ?? []).map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                            {quickOrder.errors.shipping_region && (
                                <span className="text-[#a7462b]">
                                    {quickOrder.errors.shipping_region}
                                </span>
                            )}
                        </label>

                        <label className="grid gap-1.5 text-xs sm:col-span-2">
                            <span className="font-semibold text-[#695747]">
                                {text('deliveryAddress')}
                            </span>
                            <textarea
                                required
                                value={quickOrder.data.shipping_address}
                                onChange={(event) =>
                                    quickOrder.setData(
                                        'shipping_address',
                                        event.target.value,
                                    )
                                }
                                placeholder={text('addressPlaceholder')}
                                className="min-h-20 rounded-lg border border-[#ded2c0] bg-[#fffdf8] p-3 text-sm outline-none focus:border-[#a7462b]"
                            />
                            {quickOrder.errors.shipping_address && (
                                <span className="text-[#a7462b]">
                                    {quickOrder.errors.shipping_address}
                                </span>
                            )}
                        </label>

                        {itemError && (
                            <p className="text-sm text-[#a7462b] sm:col-span-2">
                                {itemError}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={
                                quickOrder.processing ||
                                !selectedVariant ||
                                selectedVariant.available_stock < quantity ||
                                zones.length === 0 ||
                                !selectedZone?.regions.length
                            }
                            className="min-h-12 rounded-full bg-[#a7462b] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#7f3525] disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2"
                        >
                            {quickOrder.processing
                                ? text('placingOrder')
                                : text('placeOrderCash')}
                        </button>
                    </form>

                    <DialogFooter className="gap-2 sm:justify-between">
                        <Link
                            href={CartController.index.url()}
                            className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#ded2c0] px-5 text-sm font-semibold text-[#4b281f] hover:bg-[#f3ecdf]"
                        >
                            {text('viewBag')}
                        </Link>
                        <button
                            type="button"
                            disabled={
                                addToCart.processing ||
                                !selectedVariant ||
                                selectedVariant.available_stock < quantity
                            }
                            onClick={checkoutFromQuickOrder}
                            className="min-h-11 rounded-full bg-[#4b281f] px-5 text-sm font-semibold text-[#fff8e9] hover:bg-[#a7462b] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {text('continueCheckout')}
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <section
                id="about-this-jar"
                className="grid gap-10 border-b border-[#e7ddcd] py-14 md:grid-cols-2"
            >
                <article>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        {text('goodStuff')}
                    </p>
                    <h2 className="mt-3 font-serif text-3xl font-medium">
                        {text('moreToLove')}
                    </h2>
                    <p className="mt-4 leading-7 whitespace-pre-line text-[#79695a]">
                        {product.description ??
                            product.short_description ??
                            product.name}
                    </p>
                    {product.ingredients && (
                        <div className="mt-5 border-t border-[#e7ddcd] pt-4">
                            <h3 className="text-sm font-semibold">
                                {text('ingredients')}
                            </h3>
                            <p className="mt-2 leading-6 text-[#79695a]">
                                {product.ingredients}
                            </p>
                        </div>
                    )}
                    {!product.ingredients && (
                        <p className="mt-5 border-t border-[#e7ddcd] pt-4 text-sm leading-6 text-[#79695a]">
                            {text('noIngredientsInfo')}
                        </p>
                    )}
                    {product.storage_instructions && (
                        <div className="mt-5 border-t border-[#e7ddcd] pt-4">
                            <h3 className="text-sm font-semibold">
                                {text('keepJarLovely')}
                            </h3>
                            <p className="mt-2 leading-6 text-[#79695a]">
                                {product.storage_instructions}
                            </p>
                        </div>
                    )}
                    {!product.storage_instructions && (
                        <p className="mt-5 border-t border-[#e7ddcd] pt-4 text-sm leading-6 text-[#79695a]">
                            {text('noStorageInfo')}
                        </p>
                    )}
                </article>
                <article>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        {text('goodToKnow')}
                    </p>
                    <h2 className="mt-3 font-serif text-3xl font-medium">
                        {text('goodToKnow')}
                    </h2>
                    <div className="mt-5 divide-y divide-[#e7ddcd]">
                        {faqs[locale].map((faq) => (
                            <details key={faq.question} className="group py-4">
                                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold marker:hidden">
                                    {faq.question}
                                    <span className="text-lg font-normal text-[#a7462b] transition-transform group-open:rotate-45">
                                        +
                                    </span>
                                </summary>
                                <p className="mt-3 pr-7 text-sm leading-6 text-[#79695a]">
                                    {faq.answer}
                                </p>
                            </details>
                        ))}
                    </div>
                </article>
            </section>

            <section id="reviews" className="scroll-mt-24 py-14">
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                            {text('reviews')}
                        </p>
                        <h2 className="mt-2 font-serif text-3xl font-medium">
                            {text('customerNotes')}
                        </h2>
                    </div>
                    <span className="text-sm text-[#79695a]">
                        {product.reviews.length} {text('reviews')}
                    </span>
                </div>
                {product.reviews.length > 0 ? (
                    <div className="mt-6 grid gap-4 md:grid-cols-2">
                        {product.reviews.map((item, index) => (
                            <article
                                key={`${item.customer}-${index}`}
                                className="rounded-2xl border border-[#e7ddcd] bg-white/45 p-5"
                            >
                                <div className="flex gap-1 text-[#b77d2e]">
                                    {Array.from(
                                        { length: item.rating },
                                        (_, starIndex) => (
                                            <Star
                                                key={starIndex}
                                                size={14}
                                                fill="currentColor"
                                            />
                                        ),
                                    )}
                                </div>
                                {item.title && (
                                    <h3 className="mt-3 font-serif text-lg font-semibold">
                                        {item.title}
                                    </h3>
                                )}
                                <p className="mt-2 text-sm leading-6 text-[#695747]">
                                    {item.body}
                                </p>
                                <p className="mt-4 text-xs font-semibold text-[#806b58]">
                                    {item.customer}
                                </p>
                            </article>
                        ))}
                    </div>
                ) : (
                    <p className="mt-5 rounded-xl bg-[#f1e9db] p-5 text-sm text-[#79695a]">
                        {text('firstReviews')}
                    </p>
                )}
                {auth.customer && (
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            review.post(
                                ReviewController.store.url(product.slug),
                            );
                        }}
                        className="mt-6 grid gap-3 rounded-2xl border border-[#e7ddcd] bg-white/45 p-5 sm:grid-cols-2"
                    >
                        <h3 className="font-serif text-xl font-semibold sm:col-span-2">
                            {text('reviewDeliveredOrder')}
                        </h3>
                        <label className="grid gap-1 text-sm">
                            {text('rating')}
                            <select
                                value={review.data.rating}
                                onChange={(event) =>
                                    review.setData(
                                        'rating',
                                        Number(event.target.value),
                                    )
                                }
                                className="h-11 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3"
                            >
                                {[5, 4, 3, 2, 1].map((rating) => (
                                    <option key={rating} value={rating}>
                                        {rating}{' '}
                                        {locale === 'bn' ? 'তারকা' : 'stars'}
                                    </option>
                                ))}
                            </select>
                        </label>
                        <label className="grid gap-1 text-sm">
                            {text('reviewTitleOptional')}
                            <input
                                value={review.data.title}
                                onChange={(event) =>
                                    review.setData('title', event.target.value)
                                }
                                className="h-11 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3"
                            />
                        </label>
                        <label className="grid gap-1 text-sm sm:col-span-2">
                            {text('yourNote')}
                            <textarea
                                required
                                value={review.data.body}
                                onChange={(event) =>
                                    review.setData('body', event.target.value)
                                }
                                className="min-h-20 rounded-lg border border-[#ded2c0] bg-[#fffdf8] p-3"
                            />
                        </label>
                        <button
                            disabled={review.processing}
                            className="min-h-11 w-fit rounded-full bg-[#4b281f] px-5 text-sm font-semibold text-white sm:col-span-2"
                        >
                            {text('submitReview')}
                        </button>
                        {review.errors.body && (
                            <p className="text-sm text-[#a7462b] sm:col-span-2">
                                {review.errors.body}
                            </p>
                        )}
                    </form>
                )}
            </section>

            <div className="fixed right-0 bottom-0 left-0 z-20 border-t border-[#e7ddcd] bg-[#faf7f0]/95 p-3 backdrop-blur sm:hidden">
                <div className="mx-auto flex max-w-lg items-center gap-2">
                    <div className="min-w-0 flex-1">
                        <p className="max-w-40 truncate text-xs text-[#79695a]">
                            {product.name}
                        </p>
                        {selectedVariant && (
                            <p className="font-serif text-lg font-semibold text-[#4b281f]">
                                {formatPoysha(selectedVariant.price_poysha)}
                            </p>
                        )}
                    </div>
                    <button
                        type="button"
                        aria-label={text('addToCart')}
                        disabled={
                            addToCart.processing ||
                            !selectedVariant ||
                            selectedVariant.available_stock < 1
                        }
                        onClick={() =>
                            addToCart.post(CartController.store.url())
                        }
                        className="grid size-11 shrink-0 place-items-center rounded-full border border-[#4b281f] text-[#4b281f] disabled:opacity-50"
                    >
                        <ShoppingBag size={18} aria-hidden="true" />
                    </button>
                    <button
                        type="button"
                        aria-label={text('orderNow')}
                        onClick={() => setQuickOrderOpen(true)}
                        disabled={
                            !selectedVariant ||
                            selectedVariant.available_stock < 1
                        }
                        className="min-h-11 rounded-full bg-[#a7462b] px-4 text-xs font-semibold text-white disabled:opacity-50"
                    >
                        {text('orderNow')}
                    </button>
                </div>
            </div>
        </StorefrontLayout>
    );
}
