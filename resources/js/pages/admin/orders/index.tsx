import { Form, Head, Link } from '@inertiajs/react';
import { ArrowUpRight } from 'lucide-react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';
import { formatPoysha } from '@/lib/money';

type Order = {
    public_id: string;
    customer_name: string;
    customer_phone: string;
    status: string;
    payment_status: string;
    total_poysha: number;
    items_count: number;
    created_at: string;
};

function OrderRow({ order }: { order: Order }) {
    return (
        <article className="flex flex-wrap items-center justify-between gap-4 border-b border-[#eee5d8] p-4 last:border-b-0 sm:p-5">
            <div className="min-w-0">
                <Link
                    href={Admin.OrderController.show(order.public_id)}
                    className="font-semibold text-[#4b281f] hover:text-[#a7462b]"
                >
                    {order.customer_name} · {order.customer_phone}
                </Link>
                <p className="mt-1 text-xs text-[#806b58]">
                    {order.public_id} · {order.items_count} items ·{' '}
                    {new Date(order.created_at).toLocaleDateString()}
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
                <div className="text-right">
                    <strong className="text-sm">
                        {formatPoysha(order.total_poysha)}
                    </strong>
                    <div className="mt-1 flex flex-wrap justify-end gap-1.5">
                        <span className="rounded-full bg-[#f1e9db] px-2.5 py-1 text-xs text-[#59483a] capitalize">
                            {order.status.replaceAll('_', ' ')}
                        </span>
                        <span className="rounded-full bg-[#edf1e8] px-2.5 py-1 text-xs text-[#526a42] capitalize">
                            Payment: {order.payment_status}
                        </span>
                    </div>
                </div>
                <Link
                    href={Admin.OrderController.show(order.public_id)}
                    className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm font-semibold hover:border-[#a7462b]"
                >
                    Manage
                    <ArrowUpRight aria-hidden="true" className="size-4" />
                </Link>
            </div>
        </article>
    );
}

type PaginationLink = { url: string | null; label: string; active: boolean };

export default function OrdersIndex({
    orders,
    statuses,
    payment_statuses: paymentStatuses,
    filters,
}: {
    orders: { data: Order[]; links: PaginationLink[] };
    statuses: string[];
    payment_statuses: string[];
    filters: { q?: string; status?: string; payment_status?: string };
}) {
    return (
        <AdminLayout>
            <Head title="Orders" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Fulfillment
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold">
                        Orders
                    </h1>
                </div>
                <Form
                    {...Admin.OrderController.index.form()}
                    className="flex w-full flex-wrap gap-2 sm:w-auto"
                >
                    <input
                        name="q"
                        defaultValue={filters.q ?? ''}
                        placeholder="Order, phone or customer"
                        className="h-10 min-w-0 flex-1 rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm sm:w-56"
                    />
                    <select
                        name="status"
                        defaultValue={filters.status ?? ''}
                        className="h-10 rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm"
                    >
                        <option value="">All order statuses</option>
                        {statuses.map((status) => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                    </select>
                    <select
                        name="payment_status"
                        defaultValue={filters.payment_status ?? ''}
                        className="h-10 rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm"
                    >
                        <option value="">All payment statuses</option>
                        {paymentStatuses.map((status) => (
                            <option key={status} value={status}>
                                {status}
                            </option>
                        ))}
                    </select>
                    <button className="rounded-lg bg-[#4b281f] px-4 text-sm font-semibold text-[#fff8e9]">
                        Filter
                    </button>
                </Form>
            </div>
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#e4dac9] bg-[#fffdf8]">
                {orders.data.map((order) => (
                    <OrderRow key={order.public_id} order={order} />
                ))}
                {orders.data.length === 0 && (
                    <p className="p-8 text-center text-sm text-[#806b58]">
                        No orders match these filters.
                    </p>
                )}
                <nav
                    aria-label="Order pagination"
                    className="flex flex-wrap gap-2 p-4"
                >
                    {orders.links.map((link, index) =>
                        link.url ? (
                            <Link
                                key={`${link.label}-${index}`}
                                href={link.url}
                                className={`rounded-lg px-3 py-2 text-xs ${link.active ? 'bg-[#4b281f] text-[#fff8e9]' : 'border border-[#e4dac9] text-[#59483a]'}`}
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
            </div>
        </AdminLayout>
    );
}
