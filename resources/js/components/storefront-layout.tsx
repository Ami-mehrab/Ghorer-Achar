import { Link, router, useHttp, usePage } from '@inertiajs/react';
import { Menu, PackageSearch, ShoppingBag, UserRound, X } from 'lucide-react';
import { useState, type PropsWithChildren } from 'react';
import CartController from '@/actions/App/Http/Controllers/CartController';
import CheckoutController from '@/actions/App/Http/Controllers/CheckoutController';
import ContactController from '@/actions/App/Http/Controllers/ContactController';
import OrderTrackingController from '@/actions/App/Http/Controllers/OrderTrackingController';
import StorefrontController from '@/actions/App/Http/Controllers/StorefrontController';
import LanguageController from '@/actions/App/Http/Controllers/LanguageController';
import AcharAssistant from '@/components/achar-assistant';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { about, privacy, terms } from '@/routes';
import { login } from '@/routes';
import { landing as productLanding } from '@/routes/products';
import customer from '@/routes/customer';
import { getHttpErrorMessage } from '@/lib/http-response';
import { formatPoysha } from '@/lib/money';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';

type CartSummaryItem = {
    id: number;
    quantity: number;
    line_total_poysha: number;
    variant: {
        size_label: string;
        product: { name: string; slug: string; image: string | null };
    };
};

type CartSummary = {
    items: CartSummaryItem[];
    subtotal_poysha: number;
};

export default function StorefrontLayout({ children }: PropsWithChildren) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [cartOpen, setCartOpen] = useState(false);
    const [cartSummary, setCartSummary] = useState<CartSummary | null>(null);
    const [cartError, setCartError] = useState('');
    const cartRequest = useHttp<Record<string, never>, CartSummary>({});
    const { auth, locale } = usePage<{
        auth: { customer: { name: string } | null };
        locale: StorefrontLocale;
    }>().props;
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(locale, key);

    function setCartDrawerOpen(open: boolean) {
        setCartOpen(open);

        if (!open) {
            return;
        }

        setCartError('');
        void cartRequest.get(CartController.summary.url(), {
            onSuccess: (summary) => setCartSummary(summary),
            onHttpException: (response) => {
                setCartError(
                    getHttpErrorMessage(response.data) ??
                        text('cartLoadFailed'),
                );
            },
            onNetworkError: () => setCartError(text('cartLoadFailed')),
        });
    }

    function toggleLocale() {
        router.post(
            LanguageController.update.url(),
            { locale: locale === 'bn' ? 'en' : 'bn' },
            { preserveScroll: true },
        );
    }

    return (
        <div className="min-h-screen bg-[#faf7f0] font-sans text-[#34241c] selection:bg-[#d9a441]/30">
            <div className="bg-[#4b281f] px-4 py-2 text-center text-xs tracking-wide text-[#fff8e9] sm:text-sm">
                {text('topBanner')}
            </div>
            <header className="sticky top-0 z-30 border-b border-[#e9dfd0] bg-[#faf7f0]/95 backdrop-blur">
                <nav className="mx-auto flex max-w-7xl items-center justify-between gap-5 px-4 py-4 sm:px-6 lg:px-8">
                    <Link
                        href={StorefrontController.index()}
                        className="group flex items-center gap-2.5 sm:gap-3"
                    >
                        <span className="grid size-9 place-items-center rounded-full bg-[#a7462b] font-serif text-lg text-[#fff8e9] transition-transform group-hover:rotate-[-8deg] sm:size-10 sm:text-xl">
                            a
                        </span>
                        <span>
                            <span className="block font-serif text-lg leading-none font-semibold tracking-tight sm:text-xl">
                                ঘরের আচার
                            </span>
                            <span className="mt-1 block text-[10px] tracking-[0.2em] text-[#816c59] uppercase">
                                {text('tagline')}
                            </span>
                        </span>
                    </Link>

                    <div className="hidden items-center gap-8 text-sm font-medium lg:flex">
                        <Link
                            href={StorefrontController.index()}
                            className="transition-colors hover:text-[#a7462b]"
                        >
                            {text('home')}
                        </Link>
                        <Link
                            href={StorefrontController.catalog()}
                            className="transition-colors hover:text-[#a7462b]"
                        >
                            {text('allAchar')}
                        </Link>
                        <Link
                            href={about()}
                            className="transition-colors hover:text-[#a7462b]"
                        >
                            {text('ourStory')}
                        </Link>
                        <Link
                            href={ContactController.show()}
                            className="transition-colors hover:text-[#a7462b]"
                        >
                            {text('contact')}
                        </Link>
                    </div>

                    <div className="flex items-center gap-2">
                        <div className="hidden items-center gap-2 lg:flex">
                            <button
                                type="button"
                                onClick={() => setCartDrawerOpen(true)}
                                aria-label={text('bag')}
                                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#dfd2c0] px-4 text-sm font-medium transition-colors hover:border-[#a7462b] hover:text-[#a7462b]"
                            >
                                <ShoppingBag size={17} aria-hidden="true" />
                                {text('bag')}
                            </button>
                            <Link
                                href={
                                    auth.customer
                                        ? customer.dashboard()
                                        : login()
                                }
                                className="inline-flex min-h-10 items-center gap-2 rounded-full border border-[#dfd2c0] px-4 text-sm font-medium transition-colors hover:border-[#a7462b] hover:text-[#a7462b]"
                            >
                                <UserRound size={17} aria-hidden="true" />
                                {auth.customer
                                    ? text('account')
                                    : text('signIn')}
                            </Link>
                        </div>
                        <button
                            type="button"
                            onClick={toggleLocale}
                            aria-label={
                                locale === 'bn'
                                    ? 'Switch language to English'
                                    : 'ভাষা বাংলায় পরিবর্তন করুন'
                            }
                            className="min-h-10 rounded-full border border-[#dfd2c0] px-3 text-xs font-semibold transition-colors hover:border-[#a7462b] hover:text-[#a7462b]"
                        >
                            {locale === 'bn' ? 'English' : 'বাংলা'}
                        </button>
                        <button
                            type="button"
                            aria-label={
                                menuOpen ? text('closeMenu') : text('openMenu')
                            }
                            aria-expanded={menuOpen}
                            onClick={() => setMenuOpen(!menuOpen)}
                            className="grid size-10 place-items-center rounded-full border border-[#dfd2c0] lg:hidden"
                        >
                            {menuOpen ? (
                                <X size={18} aria-hidden="true" />
                            ) : (
                                <Menu size={18} aria-hidden="true" />
                            )}
                        </button>
                    </div>
                </nav>
                {menuOpen && (
                    <div className="grid gap-1 border-t border-[#e9dfd0] px-4 py-3 lg:hidden">
                        {[
                            {
                                label: text('home'),
                                href: StorefrontController.index(),
                            },
                            {
                                label: text('allAchar'),
                                href: StorefrontController.catalog(),
                            },
                            { label: text('ourStory'), href: about() },
                            {
                                label: text('trackOrder'),
                                href: OrderTrackingController.show(),
                            },
                            {
                                label: text('contact'),
                                href: ContactController.show(),
                            },
                        ].map(({ label, href }) => (
                            <Link
                                key={label}
                                href={href}
                                onClick={() => setMenuOpen(false)}
                                className="rounded-lg px-3 py-3 text-sm font-medium hover:bg-[#f1e9db]"
                            >
                                {label}
                            </Link>
                        ))}
                    </div>
                )}
            </header>

            <main className="mx-auto w-full max-w-7xl px-4 py-7 pb-28 sm:px-6 sm:py-10 lg:px-8 lg:pb-10">
                {children}
            </main>

            <footer className="border-t border-[#e9dfd0] bg-[#f3ecdf]">
                <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
                    <div className="max-w-sm">
                        <Link
                            href={StorefrontController.index()}
                            className="font-serif text-2xl font-semibold"
                        >
                            ঘরের আচার
                        </Link>
                        <p className="mt-3 text-sm leading-6 text-[#756354]">
                            {text('footerDescription')}
                        </p>
                    </div>
                    <div>
                        <h2 className="text-xs font-semibold tracking-[0.18em] text-[#806b58] uppercase">
                            {text('explore')}
                        </h2>
                        <div className="mt-4 grid gap-3 text-sm">
                            <Link href={StorefrontController.catalog()}>
                                {text('shopAll')}
                            </Link>
                            <Link href={about()}>{text('ourStory')}</Link>
                            <Link href={ContactController.show()}>
                                {text('contactUs')}
                            </Link>
                        </div>
                    </div>
                    <div>
                        <h2 className="text-xs font-semibold tracking-[0.18em] text-[#806b58] uppercase">
                            {text('help')}
                        </h2>
                        <div className="mt-4 grid gap-3 text-sm">
                            <Link href={OrderTrackingController.show()}>
                                {text('trackOrder')}
                            </Link>
                            <Link href={privacy()}>{text('privacy')}</Link>
                            <Link href={terms()}>{text('terms')}</Link>
                        </div>
                    </div>
                </div>
                <div className="border-t border-[#e3d8c8] px-4 py-4 text-center text-xs text-[#806b58]">
                    {text('footerCopyright').replace(
                        '{year}',
                        String(new Date().getFullYear()),
                    )}
                </div>
            </footer>
            <nav
                aria-label={text('quickActions')}
                className="fixed right-3 bottom-24 z-30 flex flex-col gap-2 sm:right-6 sm:bottom-28 lg:hidden"
            >
                <button
                    type="button"
                    onClick={() => setCartDrawerOpen(true)}
                    aria-label={text('bag')}
                    title={text('bag')}
                    className="grid size-12 place-items-center rounded-full border border-[#dfd2c0] bg-[#fffdf8] text-[#4b281f] shadow-lg transition-colors hover:border-[#a7462b] hover:bg-[#a7462b] hover:text-white"
                >
                    <ShoppingBag aria-hidden="true" size={19} />
                </button>
                <Link
                    href={OrderTrackingController.show()}
                    aria-label={text('trackOrder')}
                    title={text('trackOrder')}
                    className="grid size-12 place-items-center rounded-full border border-[#dfd2c0] bg-[#fffdf8] text-[#4b281f] shadow-lg transition-colors hover:border-[#a7462b] hover:bg-[#a7462b] hover:text-white"
                >
                    <PackageSearch aria-hidden="true" size={19} />
                </Link>
                <Link
                    href={auth.customer ? customer.dashboard() : login()}
                    aria-label={
                        auth.customer ? text('account') : text('signIn')
                    }
                    title={auth.customer ? text('account') : text('signIn')}
                    className="grid size-12 place-items-center rounded-full border border-[#dfd2c0] bg-[#fffdf8] text-[#4b281f] shadow-lg transition-colors hover:border-[#a7462b] hover:bg-[#a7462b] hover:text-white"
                >
                    <UserRound aria-hidden="true" size={19} />
                </Link>
            </nav>
            <Sheet open={cartOpen} onOpenChange={setCartDrawerOpen}>
                <SheetContent
                    side="right"
                    closeLabel={text('closeDialog')}
                    className="w-full border-l border-[#e7ddcd] bg-[#fffdf8] p-0 text-[#34241c] sm:max-w-md"
                >
                    <SheetHeader className="border-b border-[#e7ddcd] p-5">
                        <SheetTitle className="font-serif text-2xl text-[#4b281f]">
                            {text('bag')}
                        </SheetTitle>
                        <SheetDescription className="text-[#806b58]">
                            {text('cartContents')}
                        </SheetDescription>
                    </SheetHeader>
                    <div className="flex-1 overflow-y-auto px-5">
                        {cartRequest.processing ? (
                            <div role="status" className="grid gap-4 py-6">
                                <span className="h-20 animate-pulse rounded-xl bg-[#f1e9db]" />
                                <span className="h-20 animate-pulse rounded-xl bg-[#f1e9db]" />
                                <span className="sr-only">
                                    {text('cartLoading')}
                                </span>
                            </div>
                        ) : cartError ? (
                            <p
                                role="alert"
                                className="rounded-xl bg-[#f8e8e2] p-4 text-sm text-[#8b3c28]"
                            >
                                {cartError}
                            </p>
                        ) : cartSummary === null ? (
                            <p
                                role="status"
                                className="py-6 text-sm text-[#806b58]"
                            >
                                {text('cartLoading')}
                            </p>
                        ) : cartSummary.items.length === 0 ? (
                            <div className="py-14 text-center">
                                <ShoppingBag
                                    className="mx-auto text-[#a7462b]"
                                    size={32}
                                    aria-hidden="true"
                                />
                                <p className="mt-4 font-serif text-xl">
                                    {text('emptyCart')}
                                </p>
                            </div>
                        ) : (
                            <div className="divide-y divide-[#e7ddcd]">
                                {cartSummary.items.map((item) => (
                                    <article
                                        key={item.id}
                                        className="flex gap-3 py-5"
                                    >
                                        <Link
                                            href={productLanding(
                                                item.variant.product.slug,
                                            )}
                                            onClick={() =>
                                                setCartDrawerOpen(false)
                                            }
                                            className="size-20 shrink-0 overflow-hidden rounded-xl bg-[#efe5d4]"
                                        >
                                            {item.variant.product.image ? (
                                                <img
                                                    src={
                                                        item.variant.product
                                                            .image
                                                    }
                                                    alt={
                                                        item.variant.product
                                                            .name
                                                    }
                                                    className="size-full object-cover"
                                                />
                                            ) : (
                                                <span className="grid size-full place-items-center font-serif text-xl text-[#a7462b]">
                                                    {item.variant.product.name.charAt(
                                                        0,
                                                    )}
                                                </span>
                                            )}
                                        </Link>
                                        <div className="min-w-0 flex-1">
                                            <Link
                                                href={productLanding(
                                                    item.variant.product.slug,
                                                )}
                                                onClick={() =>
                                                    setCartDrawerOpen(false)
                                                }
                                                className="line-clamp-2 font-serif font-semibold hover:text-[#a7462b]"
                                            >
                                                {item.variant.product.name}
                                            </Link>
                                            <p className="mt-1 text-xs text-[#806b58]">
                                                {item.variant.size_label} ·{' '}
                                                {text('quantity')}:{' '}
                                                {item.quantity}
                                            </p>
                                            <p className="mt-2 text-sm font-semibold text-[#4b281f]">
                                                {formatPoysha(
                                                    item.line_total_poysha,
                                                )}
                                            </p>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </div>
                    <SheetFooter className="border-t border-[#e7ddcd] bg-[#faf7f0] p-5">
                        {cartSummary && cartSummary.items.length > 0 && (
                            <>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-[#806b58]">
                                        {text('subtotal')}
                                    </span>
                                    <strong className="text-base text-[#4b281f]">
                                        {formatPoysha(
                                            cartSummary.subtotal_poysha,
                                        )}
                                    </strong>
                                </div>
                                <Link
                                    href={CheckoutController.show()}
                                    className="flex min-h-12 items-center justify-center rounded-full bg-[#4b281f] px-5 text-sm font-semibold text-[#fff8e9] transition-colors hover:bg-[#a7462b]"
                                >
                                    {text('continueCheckout')}
                                </Link>
                            </>
                        )}
                        <Link
                            href={
                                cartSummary?.items.length
                                    ? CartController.index()
                                    : StorefrontController.catalog()
                            }
                            onClick={() => setCartDrawerOpen(false)}
                            className="flex min-h-11 items-center justify-center rounded-full border border-[#d9cbb8] px-5 text-sm font-semibold text-[#4b281f] transition-colors hover:border-[#a7462b] hover:text-[#a7462b]"
                        >
                            {cartSummary?.items.length
                                ? text('viewBag')
                                : text('explorePantry')}
                        </Link>
                    </SheetFooter>
                </SheetContent>
            </Sheet>
            <AcharAssistant />
        </div>
    );
}
