import { Link } from '@inertiajs/react';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <main className="relative min-h-svh overflow-hidden bg-background px-4 py-8 text-foreground sm:px-8">
            {/* Background decoration */}
            <div className="pointer-events-none absolute -top-32 -left-40 h-96 w-96 rounded-full bg-[#315CFF]/10 blur-[100px]" />
            <div className="pointer-events-none absolute -right-32 -bottom-40 h-96 w-96 rounded-full bg-[#24C8D6]/15 blur-[100px]" />

            <div className="relative mx-auto flex min-h-[calc(100svh-4rem)] max-w-6xl items-center">
                <div className="grid w-full overflow-hidden rounded-[30px] border border-border bg-card shadow-[0_25px_80px_rgba(21,26,50,0.12)] lg:grid-cols-2">
                    {/* Left branding panel */}
                    <section className="relative hidden min-h-[700px] flex-col justify-between overflow-hidden bg-[#151A32] p-10 text-white lg:flex xl:p-14">
                        <div className="absolute -top-20 -right-24 h-80 w-80 rounded-full bg-[#315CFF]/40 blur-[90px]" />
                        <div className="absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-[#24C8D6]/20 blur-[90px]" />

                        <div className="relative z-10">
                            <Link
                                href={home()}
                                className="inline-flex items-center gap-3"
                            >
                                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#315CFF] text-2xl font-black">
                                    W
                                </span>

                                <span className="text-2xl font-black tracking-tight">
                                    WEAR
                                    <span className="text-[#24C8D6]">
                                        CIRCUIT
                                    </span>
                                </span>
                            </Link>

                            <div className="mt-24 max-w-md">
                                <span className="rounded-full border border-[#24C8D6]/40 bg-[#24C8D6]/10 px-4 py-2 text-xs font-bold tracking-widest text-[#24C8D6]">
                                    THE WEARABLE MARKETPLACE
                                </span>

                                <h2 className="mt-8 text-5xl leading-[1.12] font-black xl:text-6xl">
                                    Your tech.
                                    <span className="block text-[#24C8D6]">
                                        Your training.
                                    </span>
                                    All in sync.
                                </h2>

                                <p className="mt-6 max-w-sm text-base leading-7 text-slate-300">
                                    Discover digital fitness products, compare
                                    sellers and find content compatible with
                                    your wearable devices.
                                </p>
                            </div>
                        </div>

                        {/* Smartwatch illustration */}
                        <div className="relative z-10 my-10 flex items-center justify-center">
                            <div className="absolute h-64 w-64 rounded-full bg-[#315CFF]/30 blur-3xl" />

                            <div className="relative flex h-60 w-48 flex-col items-center justify-center">
                                <div className="h-14 w-16 rounded-t-2xl bg-gradient-to-b from-[#A5B6DA] to-[#53658B]" />

                                <div className="relative z-10 flex h-40 w-40 items-center justify-center rounded-[42px] border-[9px] border-[#A5B6DA] bg-gradient-to-br from-[#233E83] to-[#10182C] shadow-[0_20px_60px_rgba(49,92,255,0.35)]">
                                    <div className="text-center">
                                        <p className="text-4xl font-black text-[#CEFA55]">
                                            09:41
                                        </p>
                                        <div className="mt-3 flex justify-center gap-3">
                                            <span className="h-3 w-3 rounded-full bg-[#24C8D6]" />
                                            <span className="h-3 w-3 rounded-full bg-[#CEFA55]" />
                                            <span className="h-3 w-3 rounded-full bg-[#FF705F]" />
                                        </div>
                                        <p className="mt-3 text-xs font-bold tracking-widest text-white/70">
                                            ACTIVE MODE
                                        </p>
                                    </div>
                                </div>

                                <div className="h-14 w-16 rounded-b-2xl bg-gradient-to-b from-[#53658B] to-[#A5B6DA]" />
                            </div>
                        </div>

                        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6">
                            <span className="text-xs text-slate-400">
                                Move better. Match smarter.
                            </span>

                            <div className="flex gap-2">
                                <span className="h-2 w-8 rounded-full bg-[#315CFF]" />
                                <span className="h-2 w-8 rounded-full bg-[#24C8D6]" />
                                <span className="h-2 w-8 rounded-full bg-[#CEFA55]" />
                                <span className="h-2 w-8 rounded-full bg-[#FF705F]" />
                            </div>
                        </div>
                    </section>

                    {/* Right authentication panel */}
                    <section className="flex min-h-[650px] flex-col justify-center bg-card p-7 text-card-foreground sm:p-12 lg:px-14 xl:px-16">
                        <div className="mb-10 flex items-center justify-center lg:hidden">
                            <Link
                                href={home()}
                                className="flex items-center gap-3"
                            >
                                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#315CFF] text-xl font-black text-white">
                                    W
                                </span>

                                <span className="text-xl font-black tracking-tight text-foreground">
                                    WEAR
                                    <span className="text-[#315CFF]">
                                        CIRCUIT
                                    </span>
                                </span>
                            </Link>
                        </div>

                        <div className="mx-auto w-full max-w-md">
                            <div className="mb-9">
                                <span className="text-xs font-black tracking-[0.2em] text-[#315CFF] uppercase">
                                    WELCOME TO WEARCIRCUIT
                                </span>

                                <h1 className="mt-4 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
                                    {title}
                                </h1>

                                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                    {description}
                                </p>
                            </div>

                            {children}

                            <div className="mt-10 border-t border-border pt-6 text-center">
                                <p className="text-xs text-muted-foreground">
                                    WEARCIRCUIT · Your wearable technology
                                    marketplace
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </main>
    );
}
