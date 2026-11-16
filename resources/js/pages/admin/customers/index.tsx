import { Form, Head, Link } from '@inertiajs/react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';
import { formatPoysha } from '@/lib/money';

type Customer = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    orders_count: number;
    orders_sum_total_poysha: number | null;
    created_at: string;
};

type PaginationLink = { url: string | null; label: string; active: boolean };

export default function CustomersIndex({
    customers,
    filters,
}: {
    customers: { data: Customer[]; links: PaginationLink[] };
    filters: { q?: string };
}) {
    return (
        <AdminLayout>
            <Head title="Customers" />
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        Relationships
                    </p>
                    <h1 className="mt-2 font-serif text-3xl font-semibold">
                        Customers
                    </h1>
                </div>
                <Form
                    {...Admin.CustomerController.index.form()}
                    className="flex w-full gap-2 sm:w-auto"
                >
                    <input
                        name="q"
                        defaultValue={filters.q ?? ''}
                        placeholder="Name, email or phone"
                        className="h-10 min-w-0 flex-1 rounded-lg border border-[#d9cbb8] bg-[#fffdf8] px-3 text-sm sm:w-64"
                    />
                    <button className="rounded-lg bg-[#4b281f] px-4 text-sm font-semibold text-[#fff8e9]">
                        Search
                    </button>
                </Form>
            </div>

            <div className="mt-6 overflow-hidden rounded-2xl border border-[#e4dac9] bg-[#fffdf8]">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left text-sm">
                        <thead className="bg-[#f1e9db] text-xs tracking-wide text-[#715e4d] uppercase">
                            <tr>
                                <th className="px-5 py-3">Customer</th>
                                <th className="px-5 py-3">Phone</th>
                                <th className="px-5 py-3">Orders</th>
                                <th className="px-5 py-3">Lifetime value</th>
                                <th className="px-5 py-3">Joined</th>
                                <th className="px-5 py-3" />
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#eee5d8]">
                            {customers.data.map((customer) => (
                                <tr key={customer.id}>
                                    <td className="px-5 py-4">
                                        <strong className="block">
                                            {customer.name}
                                        </strong>
                                        <span className="mt-1 block text-xs text-[#806b58]">
                                            {customer.email}
                                        </span>
                                    </td>
                                    <td className="px-5 py-4">
                                        {customer.phone || '—'}
                                    </td>
                                    <td className="px-5 py-4">
                                        {customer.orders_count}
                                    </td>
                                    <td className="px-5 py-4 font-semibold">
                                        {formatPoysha(
                                            customer.orders_sum_total_poysha ?? 0,
                                        )}
                                    </td>
                                    <td className="px-5 py-4 text-[#806b58]">
                                        {new Date(
                                            customer.created_at,
                                        ).toLocaleDateString()}
                                    </td>
                                    <td className="px-5 py-4 text-right">
                                        <Link
                                            href={Admin.CustomerController.show(
                                                customer.id,
                                            )}
                                            className="font-semibold text-[#a7462b] hover:underline"
                                        >
                                            View
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                            {customers.data.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={6}
                                        className="px-5 py-12 text-center text-[#806b58]"
                                    >
                                        No customers match this search.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                <nav
                    aria-label="Customer pagination"
                    className="flex flex-wrap gap-2 border-t border-[#eee5d8] p-4"
                >
                    {customers.links.map((link, index) =>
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
