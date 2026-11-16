import { createInertiaApp } from '@inertiajs/react';
import type { ResolvedComponent } from '@inertiajs/react';
import createServer from '@inertiajs/react/server';
import ReactDOMServer from 'react-dom/server';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';
const pages = import.meta.glob<{ default: ResolvedComponent }>(
    './pages/**/*.tsx',
);

void createServer((page) =>
    createInertiaApp({
        page,
        title: (title) => (title ? `${title} - ${appName}` : appName),
        render: ReactDOMServer.renderToString,
        resolve: async (name) => {
            const resolvePage = pages[`./pages/${name}.tsx`];

            if (!resolvePage) {
                throw new Error(`Page component "${name}" could not be found.`);
            }

            return resolvePage().then((module) => module.default);
        },
        layout: (name) => {
            switch (true) {
                case name === 'welcome':
                case name.startsWith('storefront/'):
                case name === 'cart/index':
                case name === 'checkout/index':
                case name.startsWith('orders/'):
                case name.startsWith('customer/'):
                case name.startsWith('admin/'):
                    return null;
                case name.startsWith('auth/'):
                    return AuthLayout;
                case name.startsWith('settings/'):
                    return [AppLayout, SettingsLayout];
                default:
                    return AppLayout;
            }
        },
        setup: ({ App, props }) => (
            <TooltipProvider delayDuration={0}>
                <App {...props} />
                <Toaster />
            </TooltipProvider>
        ),
    }),
);
