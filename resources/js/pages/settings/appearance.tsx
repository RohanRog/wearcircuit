import { Head } from '@inertiajs/react';
import { Sparkles } from 'lucide-react';

import AppearanceTabs from '@/components/appearance-tabs';
import { edit as editAppearance } from '@/routes/appearance';

export default function Appearance() {
    return (
        <>
            <Head title="Appearance | WEARCIRCUIT" />

            <div className="space-y-8 text-foreground">
                <div>
                    <p className="text-xs font-black tracking-widest text-[#315CFF] uppercase">
                        PERSONAL EXPERIENCE
                    </p>

                    <h2 className="mt-2 text-2xl font-black text-foreground">
                        Appearance settings
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        Choose how WEARCIRCUIT looks on your device. Your
                        display preference can be changed at any time.
                    </p>
                </div>

                <section className="rounded-2xl border border-border bg-card p-5 text-card-foreground sm:p-7">
                    <div className="mb-7">
                        <h3 className="text-lg font-black text-card-foreground">
                            Display preferences
                        </h3>

                        <p className="mt-1 text-sm text-muted-foreground">
                            Select your preferred colour mode.
                        </p>
                    </div>

                    <AppearanceTabs />
                </section>

                <section className="rounded-2xl border border-primary/20 bg-primary/5 p-5 sm:p-6">
                    <div className="flex items-start gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                            <Sparkles className="h-5 w-5" />
                        </div>

                        <div>
                            <h3 className="font-black text-foreground">
                                Your experience, your choice.
                            </h3>

                            <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                Display settings control your personal
                                interface. Your orders, products and account
                                information remain unchanged.
                            </p>
                        </div>
                    </div>
                </section>
            </div>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [
        {
            title: 'Appearance settings',
            href: editAppearance(),
        },
    ],
};
