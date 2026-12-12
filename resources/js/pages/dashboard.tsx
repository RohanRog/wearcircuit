import { Head, Link } from '@inertiajs/react';
import { dashboard } from '@/routes';

export default function Dashboard() {
    return (
        <>
            <Head title="Dashboard | WEARCIRCUIT" />

            <main className="min-h-screen space-y-8 bg-[#F4F6FC] p-4 text-[#151A32] sm:p-6 lg:p-8">
                {/* Welcome banner */}
                <section className="relative overflow-hidden rounded-3xl bg-[#151A32] p-7 text-white sm:p-10">
                    <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-[#315CFF]/40 blur-[90px]" />
                    <div className="absolute right-40 -bottom-28 h-64 w-64 rounded-full bg-[#24C8D6]/20 blur-[80px]" />

                    <div className="relative z-10 max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#24C8D6]/30 bg-[#24C8D6]/10 px-4 py-2 text-xs font-bold tracking-widest text-[#24C8D6]">
                            WEARCIRCUIT MEMBER AREA
                        </span>

                        <h1 className="mt-7 text-3xl leading-tight font-black sm:text-5xl">
                            Your wearable world,
                            <span className="block text-[#24C8D6]">
                                all in one place.
                            </span>
                        </h1>

                        <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
                            Discover fitness products, explore smartwatch
                            compatibility and keep track of your digital
                            purchases.
                        </p>

                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link
                                href="/#store"
                                className="rounded-xl bg-[#CEFA55] px-6 py-3.5 text-sm font-black text-[#151A32] transition hover:bg-[#DFFF87]"
                            >
                                Explore marketplace →
                            </Link>

                            <Link
                                href="/orders"
                                className="rounded-xl border border-white/20 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
                            >
                                View my orders
                            </Link>
                        </div>
                    </div>

                    {/* Decorative smartwatch */}
                    <div className="relative z-10 mt-10 flex justify-center lg:absolute lg:right-16 lg:bottom-5 lg:mt-0 lg:justify-end">
                        <div className="flex h-36 w-36 items-center justify-center rounded-[38px] border-[8px] border-[#A5B6DA] bg-gradient-to-br from-[#315CFF] to-[#132454] shadow-2xl shadow-blue-500/30 sm:h-48 sm:w-48">
                            <div className="text-center">
                                <p className="text-3xl font-black text-[#CEFA55] sm:text-4xl">
                                    09:41
                                </p>

                                <div className="mt-3 flex justify-center gap-2">
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#24C8D6]" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#CEFA55]" />
                                    <span className="h-2.5 w-2.5 rounded-full bg-[#FF705F]" />
                                </div>

                                <p className="mt-3 text-[9px] font-bold tracking-widest text-white/80">
                                    ACTIVE MODE
                                </p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Quick access */}
                <section>
                    <div className="mb-5">
                        <p className="text-xs font-black tracking-widest text-[#315CFF] uppercase">
                            YOUR ACCOUNT
                        </p>

                        <h2 className="mt-2 text-2xl font-black sm:text-3xl">
                            Quick access
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            Everything you need to manage your marketplace
                            experience.
                        </p>
                    </div>

                    <div className="grid gap-5 md:grid-cols-3">
                        {/* Marketplace */}
                        <Link
                            href="/#store"
                            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#315CFF]/40 hover:shadow-lg"
                        >
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#315CFF]/10 text-3xl">
                                🛍️
                            </div>

                            <h3 className="mt-5 text-lg font-black">
                                Explore marketplace
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Discover digital fitness programmes, smartwatch
                                content and other products.
                            </p>

                            <p className="mt-5 text-sm font-bold text-[#315CFF]">
                                Browse products →
                            </p>
                        </Link>

                        {/* Orders */}
                        <Link
                            href="/orders"
                            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#24C8D6]/60 hover:shadow-lg"
                        >
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#24C8D6]/15 text-3xl">
                                📦
                            </div>

                            <h3 className="mt-5 text-lg font-black">
                                My orders
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Review your purchase history, order details and
                                digital activation codes.
                            </p>

                            <p className="mt-5 text-sm font-bold text-[#159BA9]">
                                View order history →
                            </p>
                        </Link>

                        {/* Cart */}
                        <Link
                            href="/cart"
                            className="group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-[#CEFA55] hover:shadow-lg"
                        >
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#CEFA55]/30 text-3xl">
                                🛒
                            </div>

                            <h3 className="mt-5 text-lg font-black">
                                Shopping cart
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Review your selected products, seller offers and
                                checkout summary.
                            </p>

                            <p className="mt-5 text-sm font-bold text-[#526F13]">
                                Open cart →
                            </p>
                        </Link>
                    </div>
                </section>

                {/* Compatibility feature */}
                <section className="overflow-hidden rounded-2xl border border-[#315CFF]/10 bg-white shadow-sm">
                    <div className="grid items-center gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_auto]">
                        <div>
                            <span className="text-xs font-black tracking-widest text-[#315CFF] uppercase">
                                WEARCIRCUIT SMART MATCH
                            </span>

                            <h2 className="mt-3 text-2xl font-black sm:text-3xl">
                                Find products for your device.
                            </h2>

                            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
                                Explore wearable compatibility information
                                across Amazfit, Garmin, Huawei, Xiaomi and Apple
                                devices before choosing a product.
                            </p>

                            <Link
                                href="/#compatibility"
                                className="mt-6 inline-flex rounded-xl bg-[#315CFF] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#2449D8]"
                            >
                                Explore device compatibility →
                            </Link>
                        </div>

                        <div className="flex flex-wrap justify-center gap-3 lg:max-w-64">
                            {[
                                'Amazfit',
                                'Garmin',
                                'Huawei',
                                'Xiaomi',
                                'Apple',
                            ].map((brand) => (
                                <span
                                    key={brand}
                                    className="rounded-xl border border-slate-200 bg-[#F4F6FC] px-4 py-3 text-sm font-bold text-[#151A32]"
                                >
                                    {brand}
                                </span>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Recent activity shortcut */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs font-black tracking-widest text-[#315CFF] uppercase">
                                PURCHASE HISTORY
                            </p>

                            <h2 className="mt-2 text-xl font-black">
                                Your digital purchases
                            </h2>

                            <p className="mt-2 text-sm text-slate-500">
                                Your completed purchases and generated
                                demonstration activation codes are available in
                                your order history.
                            </p>
                        </div>

                        <Link
                            href="/orders"
                            className="inline-flex shrink-0 justify-center rounded-xl bg-[#151A32] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#26345D]"
                        >
                            Open My Orders →
                        </Link>
                    </div>
                </section>

                {/* Footer */}
                <footer className="flex flex-col justify-between gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:items-center">
                    <div>
                        <p className="font-black tracking-tight">
                            WEAR<span className="text-[#315CFF]">CIRCUIT</span>
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            Your tech. Your training. All in sync.
                        </p>
                    </div>

                    <Link
                        href={dashboard()}
                        className="text-xs font-semibold text-slate-400 hover:text-[#315CFF]"
                    >
                        Account dashboard
                    </Link>
                </footer>
            </main>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};
