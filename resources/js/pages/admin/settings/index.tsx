import { Head, useForm } from '@inertiajs/react';
import Admin from '@/actions/App/Http/Controllers/Admin';
import AdminLayout from '@/components/admin-layout';

type StoreSettings = {
    store_name: string;
    support_email: string;
    support_phone: string;
    whatsapp_number: string;
    messenger_url: string;
    free_shipping_threshold_poysha: number | string | null;
};

export default function SettingsIndex({
    settings,
}: {
    settings: StoreSettings;
}) {
    const form = useForm({
        store_name: settings.store_name,
        support_email: settings.support_email,
        support_phone: settings.support_phone,
        whatsapp_number: settings.whatsapp_number,
        messenger_url: settings.messenger_url,
        free_shipping_threshold_poysha:
            settings.free_shipping_threshold_poysha?.toString() ?? '',
    });

    return (
        <AdminLayout>
            <Head title="Store settings" />
            <h1 className="text-3xl font-bold">Store settings</h1>
            <form
                onSubmit={(event) => {
                    event.preventDefault();
                    form.transform((data) => ({
                        ...data,
                        free_shipping_threshold_poysha:
                            data.free_shipping_threshold_poysha === ''
                                ? null
                                : Number(data.free_shipping_threshold_poysha),
                    }));
                    form.put(Admin.SettingsController.update.url());
                }}
                className="mt-6 grid max-w-2xl gap-4 rounded-xl border p-5"
            >
                {[
                    ['store_name', 'Store name', 'text'],
                    ['support_email', 'Support email', 'email'],
                    ['support_phone', 'Support phone', 'tel'],
                    ['whatsapp_number', 'WhatsApp number (E.164)', 'tel'],
                    ['messenger_url', 'Facebook Messenger page URL', 'url'],
                    [
                        'free_shipping_threshold_poysha',
                        'Free shipping threshold (poisha)',
                        'number',
                    ],
                ].map(([name, label, type]) => (
                    <div key={name} className="grid gap-1 text-sm">
                        <label htmlFor={name}>{label}</label>
                        <input
                            id={name}
                            type={type}
                            value={form.data[name as keyof typeof form.data]}
                            onChange={(event) =>
                                form.setData(
                                    name as keyof typeof form.data,
                                    event.target.value as never,
                                )
                            }
                            className="h-10 rounded-md border bg-background px-3"
                        />
                        {name === 'whatsapp_number' && (
                            <span className="text-xs text-muted-foreground">
                                Use an international number such as
                                +8801700000000.
                            </span>
                        )}
                        {name === 'messenger_url' && (
                            <span className="text-xs text-muted-foreground">
                                Paste your page’s HTTPS Messenger link, such as
                                https://m.me/your-page.
                            </span>
                        )}
                        {form.errors[name as keyof typeof form.errors] && (
                            <span
                                role="alert"
                                className="text-xs text-destructive"
                            >
                                {form.errors[name as keyof typeof form.errors]}
                            </span>
                        )}
                    </div>
                ))}
                <button
                    disabled={form.processing}
                    className="h-10 rounded-md bg-primary px-4 text-primary-foreground"
                >
                    Save settings
                </button>
            </form>
        </AdminLayout>
    );
}
