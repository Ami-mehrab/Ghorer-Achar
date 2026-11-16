import { Form, Head, Link } from '@inertiajs/react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';
import { formatPoysha } from '@/lib/money';

type Payment = {
    id: number;
    gateway: string;
    status: string;
    gateway_reference: string | null;
    amount_poysha: number;
    paid_at: string | null;
    created_at: string | null;
    order: {
        public_id: string;
        customer_name: string;
        customer_phone: string;
        status: string;
    } | null;
};

type PaginationLink = { url: string | null; label: string; active: boolean };

export default function PaymentsIndex({
    payments,
    statuses,
    filters,
}: {
    payments: { data: Payment[]; links: PaginationLink[] };
    statuses: string[];
    filters: { q?: string; status?: string };
}) {
    return (
        <AdminLayout>
            <Head title="Payments" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Money movement
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold">
                        Payment records
                    </h1>
                </div>
                <Form
                    {...Admin.PaymentController.index.form()}
                    className="flex w-full flex-wrap gap-2 sm:w-auto"
                >
                    <input
                        name="q"
                        defaultValue={filters.q ?? ''}
                        placeholder="Order, phone or reference"
                        className="h-10 min-w-0 flex-1 rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm sm:w-60"
                    />
                    <select
                        name="status"
                        defaultValue={filters.status ?? ''}
                        className="h-10 rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm"
                    >
                        <option value="">All statuses</option>
                        {statuses.map((status) => (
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
            <div className="mt-6 overflow-x-auto rounded-2xl border border-[#e4dac9] bg-[#fffdf8]">
                <table className="w-full min-w-[800px] text-left text-sm">
                    <thead className="bg-[#f1e9db] text-xs tracking-wide text-[#715e4d] uppercase">
                        <tr>
                            <th className="px-5 py-3">Order / customer</th>
                            <th className="px-5 py-3">Gateway</th>
                            <th className="px-5 py-3">Reference</th>
                            <th className="px-5 py-3">Payment status</th>
                            <th className="px-5 py-3">Amount</th>
                            <th className="px-5 py-3">Paid at</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#eee5d8]">
                        {payments.data.map((payment) => (
                            <tr key={payment.id}>
                                <td className="px-5 py-4">
                                    {payment.order ? (
                                        <Link
                                            href={Admin.OrderController.show(
                                                payment.order.public_id,
                                            )}
                                            className="font-semibold text-[#a7462b] hover:underline"
                                        >
                                            {payment.order.public_id.slice(0, 8).toUpperCase()}
                                        </Link>
                                    ) : (
                                        <span>Order removed</span>
                                    )}
                                    <span className="mt-1 block text-xs text-[#806b58]">
                                        {payment.order?.customer_name ?? '—'} ·{' '}
                                        {payment.order?.customer_phone ?? '—'}
                                    </span>
                                </td>
                                <td className="px-5 py-4">
                                    {payment.gateway.replaceAll('_', ' ')}
                                </td>
                                <td className="px-5 py-4 font-mono text-xs">
                                    {payment.gateway_reference || '—'}
                                </td>
                                <td className="px-5 py-4">
                                    <span className="rounded-full bg-[#f1e9db] px-3 py-1 text-xs capitalize">
                                        {payment.status}
                                    </span>
                                </td>
                                <td className="px-5 py-4 font-semibold">
                                    {formatPoysha(payment.amount_poysha)}
                                </td>
                                <td className="px-5 py-4 text-[#806b58]">
                                    {payment.paid_at
                                        ? new Date(
                                              payment.paid_at,
                                          ).toLocaleString()
                                        : '—'}
                                </td>
                            </tr>
                        ))}
                        {payments.data.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-5 py-12 text-center text-[#806b58]"
                                >
                                    No payment records match this filter.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
                <nav
                    aria-label="Payment pagination"
                    className="flex flex-wrap gap-2 border-t border-[#eee5d8] p-4"
                >
                    {payments.links.map((link, index) =>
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
