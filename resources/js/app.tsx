
import { createInertiaApp } from '@inertiajs/react';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import AppLayout from '@/layouts/app-layout';
import AuthLayout from '@/layouts/auth-layout';
import SettingsLayout from '@/layouts/settings/layout';

const appName = import.meta.env.VITE_APP_NAME || 'WEARCIRCUIT';

void createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    layout: (name) => {
        switch (true) {
            // Standalone marketplace pages
            case name === 'welcome':
            case name === 'cart':
            case name.startsWith('products/'):
                return null;

            // Authentication pages
            case name.startsWith('auth/'):
                return AuthLayout;

            // Account settings pages
            case name.startsWith('settings/'):
                return [AppLayout, SettingsLayout];

            // Dashboard and member pages
            default:
                return AppLayout;
        }
    },
    strictMode: true,
    withApp(app) {
        return (
            <TooltipProvider delayDuration={0}>
                {app}
                <Toaster />
            </TooltipProvider>
        );
    },
    progress: {
        color: '#4B5563',
    },
});

// Apply the selected light / dark appearance on load.
initializeTheme();
