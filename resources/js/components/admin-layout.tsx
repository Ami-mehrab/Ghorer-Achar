import { Link, usePage } from '@inertiajs/react';
import {
    Boxes,
    CircleDollarSign,
    ExternalLink,
    LayoutDashboard,
    LogOut,
    Package,
    Settings,
    ShoppingBag,
    Star,
    Tags,
    TicketPercent,
    Truck,
    Users,
    UsersRound,
} from 'lucide-react';
import type { PropsWithChildren } from 'react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import { toUrl } from '@/lib/utils';
import adminRoutes from '@/routes/admin';
import { home } from '@/routes';

const links = [
    {
        label: 'Dashboard',
        href: toUrl(Admin.DashboardController()),
        icon: LayoutDashboard,
    },
    {
        label: 'Products',
        href: toUrl(Admin.ProductController.index()),
        icon: Package,
    },
    {
        label: 'Categories',
        href: toUrl(Admin.CategoryController.index()),
        icon: Tags,
    },
    {
        label: 'Inventory',
        href: toUrl(Admin.InventoryController.index()),
        icon: Boxes,
    },
    {
        label: 'Orders',
        href: toUrl(Admin.OrderController.index()),
        icon: ShoppingBag,
    },
    {
        label: 'Customers',
        href: toUrl(Admin.CustomerController.index()),
        icon: Users,
    },
    {
        label: 'Payments',
        href: toUrl(Admin.PaymentController.index()),
        icon: CircleDollarSign,
    },
    {
        label: 'Coupons',
        href: toUrl(Admin.CouponController.index()),
        icon: TicketPercent,
    },
    {
        label: 'Shipping',
        href: toUrl(Admin.ShippingZoneController.index()),
        icon: Truck,
    },
    {
        label: 'Reviews',
        href: toUrl(Admin.ReviewController.index()),
        icon: Star,
    },
    {
        label: 'Settings',
        href: toUrl(Admin.SettingsController.edit()),
        icon: Settings,
    },
    {
        label: 'Staff',
        href: toUrl(Admin.StaffController.index()),
        icon: UsersRound,
    },
];

export default function AdminLayout({ children }: PropsWithChildren) {
    const currentPath = usePage().url.split('?')[0];

    return (
        <div
            data-admin-panel
            className="min-h-screen bg-[#f7f3ea] text-[#34241c] md:grid md:h-dvh md:grid-cols-[13rem_minmax(0,1fr)] md:overflow-hidden lg:grid-cols-[17rem_minmax(0,1fr)]"
        >
            <aside className="flex flex-col bg-[#281b17] px-4 py-5 text-[#fff8e9] md:sticky md:top-0 md:h-dvh md:min-h-0 md:overflow-hidden md:px-4 md:py-5 lg:px-5 lg:py-7">
                <Link
                    href={Admin.DashboardController()}
                    className="flex shrink-0 items-center gap-3 px-2"
                >
                    <span className="grid size-10 place-items-center rounded-full bg-[#a7462b] font-serif text-xl">
                        a
                    </span>
                    <span>
                        <span className="block font-serif text-lg font-semibold">
                            ঘরের আচার
                        </span>
                        <span className="block text-[10px] tracking-[0.18em] text-[#c8aa99] uppercase">
                            Store operations
                        </span>
                    </span>
                </Link>
                <p className="mt-9 px-3 text-[10px] font-semibold tracking-[0.2em] text-[#c8aa99] uppercase">
                    Workspace
                </p>
                <nav
                    aria-label="Admin navigation"
                    className="scrollbar-hidden mt-3 flex flex-wrap gap-1 overflow-y-auto overscroll-y-contain md:min-h-0 md:flex-1 md:flex-col md:flex-nowrap"
                >
                    {links.map((link) => {
                        const isActive =
                            currentPath === link.href ||
                            currentPath.startsWith(`${link.href}/`);

                        return (
                            <Link
                                key={link.label}
                                href={link.href}
                                aria-current={isActive ? 'page' : undefined}
                                className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                                    isActive
                                        ? 'bg-[#46322a] text-white shadow-sm'
                                        : 'text-[#eadbd2] hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                <link.icon
                                    aria-hidden="true"
                                    className="size-4 shrink-0"
                                />
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>
                <div className="mt-5 flex shrink-0 flex-wrap gap-3 border-t border-white/10 pt-5 md:mt-auto md:flex-col">
                    <Link
                        href={home()}
                        className="flex items-center gap-2 text-sm text-[#ddcabb] hover:text-white"
                    >
                        <ExternalLink aria-hidden="true" className="size-4" />
                        View storefront
                    </Link>
                    <Link
                        href={adminRoutes.logout()}
                        method="post"
                        as="button"
                        className="flex items-center gap-2 text-left text-sm font-medium text-[#e2bd82] hover:text-white"
                    >
                        <LogOut aria-hidden="true" className="size-4" />
                        Sign out
                    </Link>
                </div>
            </aside>
            <div className="scrollbar-hidden min-h-0 min-w-0 md:h-dvh md:overflow-y-auto md:overscroll-y-contain">
                <header className="sticky top-0 z-20 border-b border-[#e4dac9] bg-[#fffdf8]/95 backdrop-blur">
                    <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-7">
                        <Link
                            href={Admin.DashboardController()}
                            className="font-serif text-lg font-semibold"
                        >
                            Administration
                        </Link>
                        <span className="rounded-full bg-[#edf1e8] px-3 py-1 text-xs font-medium text-[#526a42]">
                            Admin portal
                        </span>
                    </div>
                </header>
                <main className="min-w-0 px-4 py-6 sm:px-7 lg:px-9 lg:py-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
