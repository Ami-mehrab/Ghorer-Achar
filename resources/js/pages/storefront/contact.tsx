import { Head, useForm, usePage } from '@inertiajs/react';
import { Mail, MapPin, Phone } from 'lucide-react';
import ContactController from '@/actions/App/Http/Controllers/ContactController';
import StorefrontLayout from '@/components/storefront-layout';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';

type Props = {
    support_email: string;
    support_phone: string;
    contact_form_available: boolean;
};

export default function ContactPage({
    support_email,
    support_phone,
    contact_form_available,
}: Props) {
    const form = useForm({ name: '', email: '', message: '' });
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;
    const text = (key: Parameters<typeof storefrontText>[1]) =>
        storefrontText(locale, key);

    return (
        <StorefrontLayout>
            <Head title={text('contact')}>
                <meta
                    name="description"
                    content="Questions about an order or a jar? Get in touch with ঘরের আচার."
                />
            </Head>
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
                <section>
                    <p className="text-xs font-semibold tracking-[0.18em] text-[#a7462b] uppercase">
                        {text('contactEyebrow')}
                    </p>
                    <h1 className="mt-3 font-serif text-5xl font-medium tracking-tight">
                        {text('contactHeading')}
                    </h1>
                    <p className="mt-5 max-w-md leading-7 text-[#79695a]">
                        {text('contactIntro')}
                    </p>
                    <div className="mt-8 grid gap-4">
                        {support_email && (
                            <a
                                href={`mailto:${support_email}`}
                                className="flex items-center gap-4 rounded-xl bg-[#f1e9db] p-4"
                            >
                                <span className="grid size-10 place-items-center rounded-full bg-[#fff8e9] text-[#a7462b]">
                                    <Mail size={18} />
                                </span>
                                <span>
                                    <span className="block text-xs text-[#806b58]">
                                        {text('emailAddress')}
                                    </span>
                                    <span className="mt-1 block text-sm font-semibold">
                                        {support_email}
                                    </span>
                                </span>
                            </a>
                        )}
                        {support_phone && (
                            <a
                                href={`tel:${support_phone}`}
                                className="flex items-center gap-4 rounded-xl bg-[#f1e9db] p-4"
                            >
                                <span className="grid size-10 place-items-center rounded-full bg-[#fff8e9] text-[#a7462b]">
                                    <Phone size={18} />
                                </span>
                                <span>
                                    <span className="block text-xs text-[#806b58]">
                                        {text('phone')}
                                    </span>
                                    <span className="mt-1 block text-sm font-semibold">
                                        {support_phone}
                                    </span>
                                </span>
                            </a>
                        )}
                        <div className="flex items-center gap-4 rounded-xl bg-[#f1e9db] p-4">
                            <span className="grid size-10 place-items-center rounded-full bg-[#fff8e9] text-[#a7462b]">
                                <MapPin size={18} />
                            </span>
                            <span>
                                <span className="block text-xs text-[#806b58]">
                                    {text('delivery')}
                                </span>
                                <span className="mt-1 block text-sm font-semibold">
                                    {text('acrossBangladesh')}
                                </span>
                            </span>
                        </div>
                    </div>
                </section>

                {contact_form_available ? (
                    <form
                        onSubmit={(event) => {
                            event.preventDefault();
                            form.post(ContactController.store.url());
                        }}
                        className="rounded-[1.5rem] border border-[#e7ddcd] bg-white/55 p-5 sm:p-8"
                    >
                        <h2 className="font-serif text-2xl font-semibold">
                            {text('sendNote')}
                        </h2>
                        <p className="mt-2 text-sm text-[#79695a]">
                            {text('responseSoon')}
                        </p>
                        <div className="mt-6 grid gap-4">
                            {[
                                ['name', text('yourName'), 'text'],
                                ['email', text('emailAddress'), 'email'],
                            ].map(([name, label, type]) => (
                                <label
                                    key={name}
                                    className="grid gap-1.5 text-sm"
                                >
                                    {label}
                                    <input
                                        required
                                        type={type}
                                        autoComplete={
                                            name === 'name' ? 'name' : 'email'
                                        }
                                        value={
                                            form.data[name as 'name' | 'email']
                                        }
                                        onChange={(event) =>
                                            form.setData(
                                                name as 'name' | 'email',
                                                event.target.value,
                                            )
                                        }
                                        className="h-12 rounded-lg border border-[#ded2c0] bg-[#fffdf8] px-3 outline-none focus:border-[#a7462b]"
                                    />
                                    {form.errors[name as 'name' | 'email'] && (
                                        <span className="text-xs text-[#a7462b]">
                                            {
                                                form.errors[
                                                    name as 'name' | 'email'
                                                ]
                                            }
                                        </span>
                                    )}
                                </label>
                            ))}
                            <label className="grid gap-1.5 text-sm">
                                {text('howHelp')}
                                <textarea
                                    required
                                    rows={6}
                                    value={form.data.message}
                                    onChange={(event) =>
                                        form.setData(
                                            'message',
                                            event.target.value,
                                        )
                                    }
                                    className="resize-y rounded-lg border border-[#ded2c0] bg-[#fffdf8] p-3 outline-none focus:border-[#a7462b]"
                                />
                                {form.errors.message && (
                                    <span className="text-xs text-[#a7462b]">
                                        {form.errors.message}
                                    </span>
                                )}
                            </label>
                            {Object.entries(form.errors).find(
                                ([key]) => key === 'contact',
                            )?.[1] && (
                                <p
                                    role="alert"
                                    className="text-sm text-[#a7462b]"
                                >
                                    {
                                        Object.entries(form.errors).find(
                                            ([key]) => key === 'contact',
                                        )?.[1]
                                    }
                                </p>
                            )}
                            {form.wasSuccessful && (
                                <p
                                    role="status"
                                    className="text-sm font-medium text-green-800"
                                >
                                    {text('thankYouMessage')}
                                </p>
                            )}
                            <button
                                disabled={form.processing}
                                className="min-h-12 rounded-full bg-[#4b281f] px-6 text-sm font-semibold text-[#fff8e9] transition-colors hover:bg-[#a7462b] disabled:opacity-50"
                            >
                                {form.processing
                                    ? text('sending')
                                    : text('sendMessage')}
                            </button>
                        </div>
                    </form>
                ) : (
                    <div className="rounded-[1.5rem] border border-[#e7ddcd] bg-white/55 p-6 sm:p-8">
                        <h2 className="font-serif text-2xl font-semibold">
                            {text('sendNote')}
                        </h2>
                        <p className="mt-3 text-sm leading-6 text-[#79695a]">
                            {text('contactFormUnavailable')}
                        </p>
                    </div>
                )}
            </div>
        </StorefrontLayout>
    );
}
