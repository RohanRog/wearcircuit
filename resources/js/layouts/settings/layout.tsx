import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import { UserRound, ShieldCheck, Palette } from 'lucide-react';

import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';

const sidebarNavItems = [
    {
        title: 'Profile',
        description: 'Personal information',
        href: edit(),
        icon: UserRound,
    },
    {
        title: 'Security',
        description: 'Password and protection',
        href: editSecurity(),
        icon: ShieldCheck,
    },
    {
        title: 'Appearance',
        description: 'Display preferences',
        href: editAppearance(),
        icon: Palette,
    },
];

export default function SettingsLayout({
    children,
}: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    return (
        <main className="min-h-full bg-background p-4 text-foreground sm:p-7 lg:p-9">
            {/* Settings heading */}
            <div className="mb-8">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-[#315CFF]">
                    WEARCIRCUIT ACCOUNT
                </p>

                <h1 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
                    Account settings
                </h1>

                <p className="mt-3 text-sm text-muted-foreground">
                    Manage your personal information, security and experience.
                </p>
            </div>

            {/* Settings navigation */}
            <div className="grid gap-3 md:grid-cols-3">
                {sidebarNavItems.map((item, index) => {
                    const active = isCurrentOrParentUrl(item.href);
                    const Icon = item.icon;

                    return (
                        <Link
                            key={`${toUrl(item.href)}-${index}`}
                            href={item.href}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                                'flex items-center gap-4 rounded-2xl border p-4 transition-colors',
                                active
                                    ? 'border-[#315CFF]/40 bg-[#315CFF]/10'
                                    : 'border-border bg-card hover:bg-accent',
                            )}
                        >
                            <div
                                className={cn(
                                    'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl',
                                    active
                                        ? 'bg-[#315CFF] text-white'
                                        : 'bg-muted text-primary',
                                )}
                            >
                                <Icon size={21} />
                            </div>

                            <div>
                                <p className="font-bold text-foreground">
                                    {item.title}
                                </p>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    {item.description}
                                </p>
                            </div>
                        </Link>
                    );
                })}
            </div>

            {/* Settings page content */}
            <section className="mt-7 rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm sm:p-8">
                {children}
            </section>

            {/* Footer */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
                <p className="text-xs text-muted-foreground">
                    WEARCIRCUIT · Your wearable marketplace
                </p>

                <Link
                    href="/dashboard"
                    className="text-xs font-bold text-[#315CFF] hover:underline"
                >
                    Back to dashboard →
                </Link>
            </div>
        </main>
    );
}