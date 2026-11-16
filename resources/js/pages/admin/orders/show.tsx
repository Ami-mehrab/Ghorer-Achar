import { Head, Link, useForm } from '@inertiajs/react';
import { ArrowLeft, Printer } from 'lucide-react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';
import { formatPoysha } from '@/lib/money';

type Order = {
    public_id: string;
    status: string;
    payment_method: string;
    payment_status: string;
    customer_name: string;
    customer_email: string | null;
    customer_phone: string;
    shipping_region: string;
    shipping_city: string;
    shipping_postal_code: string | null;
    shipping_address: string;
    customer_note: string | null;
    subtotal_poysha: number;
    discount_poysha: number;
    shipping_poysha: number;
    total_poysha: number;
    created_at: string | null;
    items: {
        product_name: string;
        variant_name: string;
        sku: string;
        quantity: number;
        unit_price_poysha: number;
        line_total_poysha: number;
    }[];
    payments: {
        gateway: string;
        status: string;
        gateway_reference: string | null;
        amount_poysha: number;
        paid_at: string | null;
    }[];
    history: {
        from_status: string | null;
        to_status: string;
        note: string | null;
        actor: string;
        created_at: string | null;
    }[];
};

export default function OrderShow({
    order,
    statuses,
}: {
    order: Order;
    statuses: string[];
}) {
    const form = useForm({ status: order.status, note: '' });

    return (
        <AdminLayout>
            <Head title={`Order ${order.public_id.slice(0, 8)}`} />
            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <Link
                        href={Admin.OrderController.index()}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#a7462b]"
                    >
                        <ArrowLeft size={15} /> Orders
                    </Link>
                    <p className="mt-5 text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Order management
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold">
                        {order.public_id}
                    </h1>
                    <p className="mt-2 text-sm text-[#806b58]">
                        Placed{' '}
                        {order.created_at
                            ? new Date(order.created_at).toLocaleString()
                            : '—'}
                    </p>
                </div>
                <Link
                    href={Admin.OrderController.invoice(order.public_id)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#d9cbb8] bg-[#fffdf8] px-4 py-2.5 text-sm font-semibold hover:border-[#a7462b]"
                >
                    <Printer size={16} /> Print invoice
                </Link>
            </div>

            <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_21rem]">
                <div className="grid gap-6">
                    <section className="rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 sm:p-6">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <h2 className="font-serif text-2xl font-semibold">
                                Items
                            </h2>
                            <span className="rounded-full bg-[#f1e9db] px-3 py-1 text-xs capitalize">
                                {order.status.replaceAll('_', ' ')}
                            </span>
                        </div>
                        <div className="mt-4 divide-y divide-[#eee5d8]">
                            {order.items.map((item, index) => (
                                <div
                                    key={`${item.sku}-${index}`}
                                    className="flex flex-wrap justify-between gap-3 py-4 text-sm"
                                >
                                    <div>
                                        <strong>{item.product_name}</strong>
                                        <p className="mt-1 text-xs text-[#806b58]">
                                            {item.variant_name} · SKU {item.sku} · Qty{' '}
                                            {item.quantity}
                                        </p>
                                    </div>
                                    <span className="text-right">
                                        {formatPoysha(item.line_total_poysha)}
                                        <span className="mt-1 block text-xs text-[#806b58]">
                                            {formatPoysha(item.unit_price_poysha)} each
                                        </span>
                                    </span>
                                </div>
                            ))}
                        </div>
                        <div className="mt-3 grid gap-2 border-t border-[#eee5d8] pt-4 text-sm">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span>
                                    {formatPoysha(order.subtotal_poysha)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span>Discount</span>
                                <span>
                                    -{formatPoysha(order.discount_poysha)}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span>Delivery</span>
                                <span>
                                    {formatPoysha(order.shipping_poysha)}
                                </span>
                            </div>
                            <div className="flex justify-between border-t border-[#eee5d8] pt-3 font-semibold">
                                <span>Total</span>
                                <span>{formatPoysha(order.total_poysha)}</span>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5 sm:p-6">
                        <h2 className="font-serif text-2xl font-semibold">
                            Status history
                        </h2>
                        <ol className="mt-4 grid gap-4">
                            {order.history.map((entry, index) => (
                                <li
                                    key={`${entry.to_status}-${index}`}
                                    className="border-l-2 border-[#d5b98b] pl-4"
                                >
                                    <p className="text-sm font-semibold capitalize">
                                        {entry.from_status
                                            ? `${entry.from_status.replaceAll('_', ' ')} → `
                                            : ''}
                                        {entry.to_status.replaceAll('_', ' ')}
                                    </p>
                                    <p className="mt-1 text-xs text-[#806b58]">
                                        {entry.actor} ·{' '}
                                        {entry.created_at
                                            ? new Date(
                                                  entry.created_at,
                                              ).toLocaleString()
                                            : ''}
                                    </p>
                                    {entry.note && (
                                        <p className="mt-1 text-sm text-[#59483a]">
                                            {entry.note}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ol>
                    </section>
                </div>

                <aside className="grid content-start gap-5">
                    <section className="rounded-2xl bg-[#efe6d7] p-5">
                        <h2 className="font-serif text-xl font-semibold">
                            Customer &amp; delivery
                        </h2>
                        <p className="mt-3 text-sm font-semibold">
                            {order.customer_name}
                        </p>
                        <p className="mt-1 text-sm text-[#79695a]">
                            {order.customer_phone}
                            {order.customer_email && (
                                <>
                                    <br />
                                    {order.customer_email}
                                </>
                            )}
                        </p>
                        <p className="mt-4 whitespace-pre-line text-sm leading-6 text-[#79695a]">
                            {order.shipping_address}
                            {'\n'}
                            {order.shipping_city}, {order.shipping_region}
                            {order.shipping_postal_code
                                ? ` ${order.shipping_postal_code}`
                                : ''}
                        </p>
                        {order.customer_note && (
                            <p className="mt-4 border-t border-[#dfd2c0] pt-3 text-sm">
                                <strong>Customer note:</strong>{' '}
                                {order.customer_note}
                            </p>
                        )}
                    </section>

                    <section className="rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5">
                        <h2 className="font-serif text-xl font-semibold">
                            Payment
                        </h2>
                        <p className="mt-3 text-sm capitalize">
                            {order.payment_method.replaceAll('_', ' ')} ·{' '}
                            {order.payment_status}
                        </p>
                        <div className="mt-3 grid gap-2">
                            {order.payments.map((payment, index) => (
                                <p
                                    key={`${payment.gateway}-${index}`}
                                    className="text-xs text-[#806b58]"
                                >
                                    {payment.gateway} · {payment.status} ·{' '}
                                    {formatPoysha(payment.amount_poysha)}
                                </p>
                            ))}
                        </div>
                    </section>

                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.patch(
                                Admin.OrderController.updateStatus.url(
                                    order.public_id,
                                ),
                            );
                        }}
                        className="grid gap-3 rounded-2xl border border-[#e4dac9] bg-[#fffdf8] p-5"
                    >
                        <h2 className="font-serif text-xl font-semibold">
                            Update order status
                        </h2>
                        <select
                            value={form.data.status}
                            onChange={(event) =>
                                form.setData('status', event.target.value)
                            }
                            className="h-10 rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm"
                        >
                            {statuses.map((status) => (
                                <option key={status} value={status}>
                                    {status}
                                </option>
                            ))}
                        </select>
                        <textarea
                            value={form.data.note}
                            onChange={(event) =>
                                form.setData('note', event.target.value)
                            }
                            rows={3}
                            maxLength={1000}
                            placeholder="Internal note (optional)"
                            className="rounded-lg border border-[#d9cbb8] bg-[#fffdf8] p-3 text-sm"
                        />
                        {form.errors.status && (
                            <p className="text-xs text-destructive">
                                {form.errors.status}
                            </p>
                        )}
                        <button
                            disabled={
                                form.processing ||
                                form.data.status === order.status
                            }
                            className="h-10 rounded-full bg-[#4b281f] text-sm font-semibold text-[#fff8e9] disabled:opacity-50"
                        >
                            Save status
                        </button>
                    </form>
                </aside>
            </div>
        </AdminLayout>
    );
}
