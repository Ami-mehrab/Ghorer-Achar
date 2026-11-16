import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import { storefrontText, type StorefrontLocale } from '@/lib/storefront-i18n';
import { home } from '@/routes';

export default function AuthLayout({ children }: PropsWithChildren) {
    const locale = usePage<{ locale: StorefrontLocale }>().props.locale;

    return (
        <main className="grid min-h-svh place-items-center bg-[#f7f3ea] px-4 py-8 text-[#34241c] sm:py-10">
            <div className="w-full max-w-sm space-y-5">
                <Link
                    href={home()}
                    className="block text-center font-serif text-2xl font-semibold text-[#4b281f]"
                >
                    ঘরের আচার
                    <span className="mt-1 block font-sans text-xs font-normal text-[#806b58]">
                        {storefrontText(locale, 'tagline')}
                    </span>
                </Link>
                <section className="rounded-3xl border border-[#e7dcc6] bg-[#fffdf8] p-5 shadow-[0_18px_50px_-30px_rgba(75,40,31,0.35)] sm:p-6">
                    {children}
                </section>
            </div>
        </main>
    );
}
