import { Head, Link, usePage } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Leaf,
    PackageCheck,
    Sparkles,
} from 'lucide-react';
import { useState } from 'react';
import StorefrontController from '@/actions/App/Http/Controllers/StorefrontController';
import StorefrontLayout from '@/components/storefront-layout';
import StorefrontProductCard, {
    type StorefrontProduct,
} from '@/components/storefront-product-card';
import { about } from '@/routes';
import { show as categoryRoute } from '@/routes/categories';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';

type LocalizedText = Record<StorefrontLocale, string>;

type HomeBanner = {
    key: string;
    image_url: string;
    eyebrow: LocalizedText;
    headline: LocalizedText;
    emphasis: LocalizedText;
    description: LocalizedText;
    cta: LocalizedText;
    category_slug: string;
};

type Props = {
    home_banners: HomeBanner[];
    featured_products: StorefrontProduct[];
    categories: { id: number; name: string; slug: string }[];
    published_product_count: number;
};

export default function StorefrontHome({
    home_banners,
    featured_products,
    categories,
    published_product_count,
}: Props) {
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const [activeBannerIndex, setActiveBannerIndex] = useState(0);
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(locale, key);
    const activeBanner = home_banners[activeBannerIndex] ?? null;
    const bannerHref = activeBanner
        ? categoryRoute(activeBanner.category_slug)
        : StorefrontController.catalog();

    function moveBanner(direction: -1 | 1) {
        setActiveBannerIndex(
            (index) =>
                (index + direction + home_banners.length) % home_banners.length,
        );
    }

    return (
        <StorefrontLayout>
            <Head title={text('homeTitle')}>
                <meta
                    head-key="description"
                    name="description"
                    content={text('homeDescription')}
                />
                <meta property="og:type" content="website" />
                <meta property="og:title" content={text('homeTitle')} />
                <meta
                    property="og:description"
                    content={
                        activeBanner?.description[locale] ??
                        text('heroDescription')
                    }
                />
            </Head>

            <section
                aria-label={text('homeTitle')}
                aria-roledescription="carousel"
                className="relative isolate overflow-hidden rounded-[1.75rem] bg-[#4b281f] text-[#fff8e9]"
            >
                <img
                    key={activeBanner?.key ?? 'fallback'}
                    src={
                        activeBanner?.image_url ??
                        '/images/banners/aamer-achar.svg'
                    }
                    alt=""
                    fetchPriority="high"
                    className="absolute inset-0 -z-20 size-full object-cover object-center"
                />
                <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#291811]/90 via-[#3c241a]/72 to-[#39251a]/10" />
                <div className="grid min-h-[400px] items-center px-5 py-10 sm:min-h-[480px] sm:px-12 sm:py-14 lg:min-h-[560px] lg:px-16">
                    <div className="max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs tracking-[0.12em] text-[#fff1d2] uppercase backdrop-blur">
                            <Sparkles size={14} aria-hidden="true" />
                            {activeBanner?.eyebrow[locale] ??
                                text('heroEyebrow')}
                        </span>
                        <h1 className="mt-6 font-serif text-4xl leading-[1.05] font-medium tracking-tight sm:mt-7 sm:text-6xl lg:text-7xl">
                            {activeBanner?.headline[locale] ??
                                text('heroTitle')}
                            <br />
                            <span className="text-[#efc46d] italic">
                                {activeBanner?.emphasis[locale] ??
                                    text('heroTitleEmphasis')}
                            </span>
                        </h1>
                        <p className="mt-6 max-w-lg text-base leading-7 text-[#f4e7d2]/90 sm:text-lg">
                            {activeBanner?.description[locale] ??
                                text('heroDescription')}
                        </p>
                        <div className="mt-8 flex flex-wrap items-center gap-4">
                            <Link
                                href={bannerHref}
                                className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[#efc46d] px-6 text-sm font-semibold text-[#40261a] transition-transform hover:-translate-y-0.5"
                            >
                                {activeBanner?.cta[locale] ??
                                    text('findYourFavorite')}
                                <ArrowRight size={17} aria-hidden="true" />
                            </Link>
                            <span className="text-sm text-[#f4e7d2]/80">
                                {new Intl.NumberFormat(
                                    locale === 'bn' ? 'bn-BD' : 'en',
                                ).format(published_product_count)}{' '}
                                {text('handcraftedFavorites')}
                            </span>
                        </div>
                    </div>
                </div>
                {home_banners.length > 1 && (
                    <div className="absolute right-5 bottom-5 flex items-center gap-2 sm:right-8 sm:bottom-8">
                        <button
                            type="button"
                            onClick={() => moveBanner(-1)}
                            aria-label={text('previousBanner')}
                            className="grid size-10 place-items-center rounded-full border border-white/40 bg-black/15 text-white backdrop-blur transition-colors hover:bg-white/20"
                        >
                            <ChevronLeft size={18} aria-hidden="true" />
                        </button>
                        {home_banners.map((banner, index) => (
                            <button
                                key={banner.key}
                                type="button"
                                onClick={() => setActiveBannerIndex(index)}
                                aria-label={text('showBanner').replace(
                                    '{number}',
                                    String(index + 1),
                                )}
                                aria-current={
                                    index === activeBannerIndex
                                        ? 'true'
                                        : undefined
                                }
                                className={`h-2.5 rounded-full transition-all ${index === activeBannerIndex ? 'w-7 bg-[#efc46d]' : 'w-2.5 bg-white/70 hover:bg-white'}`}
                            />
                        ))}
                        <button
                            type="button"
                            onClick={() => moveBanner(1)}
                            aria-label={text('nextBanner')}
                            className="grid size-10 place-items-center rounded-full border border-white/40 bg-black/15 text-white backdrop-blur transition-colors hover:bg-white/20"
                        >
                            <ChevronRight size={18} aria-hidden="true" />
                        </button>
                    </div>
                )}
                <a
                    href="#our-pantry"
                    aria-label="Scroll to the pantry"
                    className="absolute bottom-5 left-5 hidden size-11 place-items-center rounded-full border border-white/40 text-white transition-colors hover:bg-white/15 lg:grid"
                >
                    <ArrowDown size={17} aria-hidden="true" />
                </a>
            </section>

            <section className="grid gap-5 border-b border-[#e8dece] py-8 sm:grid-cols-3">
                {[
                    {
                        icon: Leaf,
                        title: text('thoughtful'),
                        detail: text('thoughtfulDetail'),
                    },
                    {
                        icon: Sparkles,
                        title: text('rooted'),
                        detail: text('rootedDetail'),
                    },
                    {
                        icon: PackageCheck,
                        title: text('doorstep'),
                        detail: text('doorstepDetail'),
                    },
                ].map(({ icon: Icon, title, detail }) => (
                    <div
                        key={title}
                        className="flex items-center gap-4 sm:justify-center"
                    >
                        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-[#efe5d4] text-[#a7462b]">
                            <Icon size={19} aria-hidden="true" />
                        </span>
                        <div>
                            <p className="text-sm font-semibold">{title}</p>
                            <p className="mt-1 text-xs text-[#79695a]">
                                {detail}
                            </p>
                        </div>
                    </div>
                ))}
            </section>

            {categories.length > 0 && (
                <section className="py-14 sm:py-16">
                    <div className="mb-7 flex items-end justify-between gap-4">
                        <div>
                            <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                                {text('browseMood')}
                            </p>
                            <h2 className="mt-2 font-serif text-3xl font-medium sm:text-4xl">
                                {text('craving')}
                            </h2>
                        </div>
                        <Link
                            href={StorefrontController.catalog()}
                            className="hidden items-center gap-2 text-sm font-semibold text-[#a7462b] sm:inline-flex"
                        >
                            {text('shopAll')} <ArrowRight size={16} />
                        </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        {categories.map((category, index) => (
                            <Link
                                key={category.id}
                                href={categoryRoute(category.slug)}
                                className={`group flex min-h-28 items-end justify-between gap-2 rounded-2xl p-4 transition-transform hover:-translate-y-1 sm:min-h-32 sm:p-5 ${['bg-[#ead9be]', 'bg-[#e4d8c8]', 'bg-[#ecd9ce]', 'bg-[#e5e3ce]'][index % 4]}`}
                            >
                                <span className="font-serif text-lg font-medium sm:text-2xl">
                                    {category.name}
                                </span>
                                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fff8e9]/70 text-[#4b281f] transition-transform group-hover:rotate-45 sm:size-9">
                                    <ArrowRight size={16} />
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            <section id="our-pantry" className="py-7 sm:py-10">
                <div className="mb-7 flex items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                            {text('fromKitchen')}
                        </p>
                        <h2 className="mt-2 font-serif text-3xl font-medium sm:text-4xl">
                            {text('jarForTable')}
                        </h2>
                    </div>
                    <Link
                        href={StorefrontController.catalog()}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#a7462b]"
                    >
                        {text('viewAll')} <ArrowRight size={16} />
                    </Link>
                </div>
                {featured_products.length > 0 ? (
                    <div className="grid grid-cols-2 gap-x-3 gap-y-7 sm:gap-x-6 sm:gap-y-9 lg:grid-cols-4">
                        {featured_products.map((product) => (
                            <StorefrontProductCard
                                key={product.id}
                                product={product}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="rounded-2xl bg-[#f1e9db] px-6 py-12 text-center">
                        <p className="font-serif text-2xl">
                            {text('pantryEmpty')}
                        </p>
                        <p className="mt-2 text-sm text-[#79695a]">
                            {text('pantryEmptyDetail')}
                        </p>
                    </div>
                )}
            </section>

            <section className="mt-16 overflow-hidden rounded-[1.5rem] bg-[#e8d8c0] px-6 py-10 sm:px-10 lg:flex lg:items-center lg:justify-between lg:px-14">
                <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        {text('kitchenNote')}
                    </p>
                    <h2 className="mt-3 max-w-2xl font-serif text-3xl leading-tight font-medium sm:text-4xl">
                        {text('together')}
                    </h2>
                </div>
                <Link
                    href={about()}
                    className="mt-6 inline-flex min-h-12 shrink-0 items-center gap-3 rounded-full bg-[#4b281f] px-6 text-sm font-semibold text-[#fff8e9] transition-colors hover:bg-[#a7462b] lg:mt-0"
                >
                    {text('readStory')} <ArrowRight size={17} />
                </Link>
            </section>
        </StorefrontLayout>
    );
}
