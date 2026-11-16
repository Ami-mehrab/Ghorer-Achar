import { Head, useForm } from '@inertiajs/react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';

type Variant = {
    id: number;
    name: string;
    size_label: string;
    sku: string;
    stock_on_hand: number;
    stock_reserved: number;
    product: { name: string };
};

function StockRow({ variant }: { variant: Variant }) {
    const form = useForm({ stock_on_hand: variant.stock_on_hand, note: '' });
    return (
        <form
            onSubmit={(event) => {
                event.preventDefault();
                form.patch(Admin.InventoryController.update.url(variant.id));
            }}
            className="grid gap-3 border-b p-4 sm:grid-cols-[1fr_8rem_1fr_auto] sm:items-center"
        >
            <div>
                <p className="font-medium">
                    {variant.product.name} · {variant.size_label}
                </p>
                <p className="text-sm text-muted-foreground">
                    {variant.sku} · Reserved {variant.stock_reserved}
                </p>
            </div>
            <input
                type="number"
                min={variant.stock_reserved}
                value={form.data.stock_on_hand}
                onChange={(event) =>
                    form.setData('stock_on_hand', Number(event.target.value))
                }
                aria-label="Stock on hand"
                className="h-10 rounded-md border bg-background px-3"
            />
            <input
                value={form.data.note}
                onChange={(event) => form.setData('note', event.target.value)}
                placeholder="Adjustment note"
                className="h-10 rounded-md border bg-background px-3"
            />
            <button
                disabled={form.processing}
                className="h-10 rounded-md border px-4"
            >
                Save
            </button>
            {form.errors.stock_on_hand && (
                <p className="text-sm text-destructive sm:col-span-4">
                    {form.errors.stock_on_hand}
                </p>
            )}
        </form>
    );
}

export default function InventoryIndex({
    variants,
}: {
    variants: { data: Variant[] };
}) {
    return (
        <AdminLayout>
            <Head title="Inventory" />
            <h1 className="text-3xl font-bold">Inventory</h1>
            <div className="mt-6 rounded-xl border">
                {variants.data.map((variant) => (
                    <StockRow key={variant.id} variant={variant} />
                ))}
            </div>
        </AdminLayout>
    );
}
