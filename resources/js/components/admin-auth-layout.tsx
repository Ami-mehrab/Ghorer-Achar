import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import { home } from '@/routes';

export default function AdminAuthLayout({ children }: PropsWithChildren) {
    return (
        <main className="grid min-h-screen place-items-center bg-[#fbf6e9] px-4 py-10 text-[#18392d] sm:px-6">
            <section className="w-full max-w-md rounded-[1.5rem] border border-[#e7dcc6] bg-[#fffdf7] p-6 shadow-xl shadow-[#18392d]/10 sm:p-8">
                <Link
                    href={home()}
                    className="mb-7 inline-flex items-center gap-3"
                >
                    <span className="grid size-10 place-items-center rounded-full bg-[#d97724] font-serif text-xl text-[#fffdf7]">
                        আ
                    </span>
                    <span>
                        <span className="block font-serif text-lg font-semibold">
                            আচার &amp; কো.
                        </span>
                        <span className="block text-xs text-[#667368]">
                            প্রশাসনিক প্রবেশ
                        </span>
                    </span>
                </Link>
                {children}
            </section>
        </main>
    );
}
