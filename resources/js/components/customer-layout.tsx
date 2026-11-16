import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import {
    ArrowLeft,
    MapPin,
    Package,
    ShieldCheck,
    UserRound,
} from 'lucide-react';
import { logout } from '@/routes';
import customer from '@/routes/customer';
import { home } from '@/routes';
import { edit as profileEdit } from '@/routes/profile';
import { edit as securityEdit } from '@/routes/security';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';

export default function CustomerLayout({ children }: PropsWithChildren) {
    const page = usePage<{ locale: StorefrontLocale }>();
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(page.props.locale, key);
    const navigation = [
        {
            label: text('accountOverview'),
            href: customer.dashboard(),
            icon: UserRound,
        },
        {
            label: text('myOrders'),
            href: customer.orders.index(),
            icon: Package,
        },
        {
            label: text('savedAddresses'),
            href: customer.addresses.index(),
            icon: MapPin,
        },
        { label: text('profile'), href: profileEdit(), icon: UserRound },
        { label: text('security'), href: securityEdit(), icon: ShieldCheck },
    ];

    return (
        <div className="min-h-screen bg-[#f7f3ea] text-[#34241c]">
            <header className="border-b border-[#e4dac9] bg-[#fffdf8]">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
                    <Link href={home()} className="flex items-center gap-3">
                        <span className="grid size-10 place-items-center rounded-full bg-[#a7462b] font-serif text-xl text-[#fff8e9]">
                            a
                        </span>
                        <span>
                            <span className="block font-serif text-lg font-semibold">
                                ঘরের আচার
                            </span>
                            <span className="block text-[10px] tracking-[0.18em] text-[#806b58] uppercase">
                                {text('account')}
                            </span>
                        </span>
                    </Link>
                    <div className="flex items-center gap-3">
                        <Link
                            href={home()}
                            className="inline-flex items-center gap-2 rounded-full border border-[#dfd2c0] px-4 py-2 text-sm font-medium hover:border-[#a7462b]"
                        >
                            <ArrowLeft size={15} />
                            <span className="hidden sm:inline">
                                {text('backToShop')}
                            </span>
                        </Link>
                        <Link
                            href={logout()}
                            method="post"
                            as="button"
                            className="rounded-full bg-[#4b281f] px-4 py-2 text-sm font-semibold text-[#fff8e9] hover:bg-[#a7462b]"
                        >
                            {text('signOut')}
                        </Link>
                    </div>
                </div>
            </header>

            <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[15rem_1fr] lg:px-8 lg:py-12">
                <aside>
                    <p className="px-3 text-xs font-semibold tracking-[0.18em] text-[#806b58] uppercase">
                        {text('account')}
                    </p>
                    <nav
                        aria-label={text('accountNavigation')}
                        className="mt-3 flex gap-2 overflow-x-auto lg:flex-col"
                    >
                        {navigation.map(({ label, href, icon: Icon }) => {
                            const hrefUrl =
                                typeof href === 'string' ? href : href.url;
                            const isActive =
                                page.url === hrefUrl ||
                                page.url.startsWith(`${hrefUrl}/`);

                            return (
                                <Link
                                    key={label}
                                    href={href}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={`inline-flex shrink-0 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors hover:bg-[#eee6d8] hover:text-[#a7462b] ${
                                        isActive
                                            ? 'bg-[#eee6d8] text-[#a7462b]'
                                            : 'text-[#59483a]'
                                    }`}
                                >
                                    <Icon size={17} aria-hidden="true" />
                                    {label}
                                </Link>
                            );
                        })}
                    </nav>
                </aside>
                <main className="min-w-0">{children}</main>
            </div>
        </div>
    );
}
