import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';

type OrderItem = {
    id: number;
    product_name: string;
    seller_name: string;
    unit_price: number;
    quantity: number;
    activation_code: string | null;
    key_status: string | null;
    issued_at: string | null;
};

type Order = {
    id: number;
    total_amount: number;
    currency: string;
    status: string;
    payment_reference: string | null;
    created_at: string;
    items: OrderItem[];
};

type Props = {
    orders: Order[];
};

function formatPrice(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-IE', {
        style: 'currency',
        currency,
    }).format(Number(amount));
}

function formatDate(value: string): string {
    const normalized = value.includes('T') ? value : value.replace(' ', 'T');
    const date = new Date(normalized);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }).format(date);
}

function statusLabel(status: string): string {
    return status
        .replaceAll('_', ' ')
        .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function OrdersPage({ orders }: Props) {
    const [copiedKey, setCopiedKey] = useState<number | null>(null);
    const [copyError, setCopyError] = useState<number | null>(null);

    async function copyActivationCode(item: OrderItem) {
        if (!item.activation_code) return;

        try {
            await navigator.clipboard.writeText(item.activation_code);
            setCopiedKey(item.id);
            setCopyError(null);

            window.setTimeout(() => {
                setCopiedKey((current) =>
                    current === item.id ? null : current,
                );
            }, 1800);
        } catch {
            setCopyError(item.id);
            setCopiedKey(null);
        }
    }

    const productCount = orders.reduce(
        (total, order) =>
            total +
            order.items.reduce((count, item) => count + item.quantity, 0),
        0,
    );

    return (
        <>
            <Head title="My orders | WEARCIRCUIT" />

            <div className="min-h-screen bg-background text-foreground">
                {/* Header */}
                <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-xl">
                    <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 sm:px-7">
                        <Link
                            href="/"
                            className="flex items-center gap-3"
                            aria-label="WEARCIRCUIT home"
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#315CFF] text-lg font-black text-white shadow-lg shadow-blue-500/20">
                                W
                            </span>

                            <span className="text-lg font-black tracking-tight sm:text-xl">
                                WEAR
                                <span className="text-[#315CFF]">CIRCUIT</span>
                            </span>
                        </Link>

                        <nav className="flex items-center gap-2 text-sm font-semibold sm:gap-5">
                            <Link
                                href="/"
                                className="hidden text-muted-foreground transition hover:text-[#315CFF] sm:inline"
                            >
                                Discover
                            </Link>

                            <Link
                                href="/cart"
                                className="rounded-xl px-3 py-2 text-muted-foreground transition hover:bg-accent hover:text-[#315CFF]"
                            >
                                Cart
                            </Link>

                            <span className="rounded-xl bg-[#315CFF]/10 px-3 py-2 font-bold text-[#315CFF]">
                                My orders
                            </span>
                        </nav>
                    </div>
                </header>

                <main className="mx-auto max-w-6xl px-5 py-9 sm:px-7 sm:py-12">
                    {/* Order history banner */}
                    <section className="relative mb-8 overflow-hidden rounded-[28px] bg-[#151A32] px-6 py-8 text-white shadow-xl shadow-[#151A32]/10 sm:px-9 sm:py-10">
                        <div className="pointer-events-none absolute -top-24 -right-14 h-72 w-72 rounded-full bg-[#315CFF]/40 blur-3xl" />
                        <div className="pointer-events-none absolute right-1/3 -bottom-28 h-56 w-56 rounded-full bg-[#24C8D6]/20 blur-3xl" />

                        <div className="relative max-w-2xl">
                            <p className="mb-3 text-xs font-extrabold tracking-[0.22em] text-[#24C8D6] uppercase">
                                YOUR ACCOUNT · PURCHASE HISTORY
                            </p>

                            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                                Your orders, all in one place.
                            </h1>

                            <p className="mt-3 max-w-xl text-sm leading-6 text-[#D4DCF2] sm:text-base">
                                Review your purchases, check order details and
                                find your digital activation codes whenever you
                                need them.
                            </p>
                        </div>

                        <div className="relative mt-8 grid max-w-md grid-cols-2 gap-3">
                            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                                <p className="text-xs font-semibold text-[#D4DCF2]">
                                    Total orders
                                </p>

                                <p className="mt-1 text-3xl font-black">
                                    {orders.length}
                                </p>
                            </div>

                            <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                                <p className="text-xs font-semibold text-[#D4DCF2]">
                                    Items purchased
                                </p>

                                <p className="mt-1 text-3xl font-black">
                                    {productCount}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Page heading */}
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
                        <div>
                            <p className="text-xs font-extrabold tracking-[0.18em] text-[#315CFF] uppercase">
                                ORDER HISTORY
                            </p>

                            <h2 className="mt-1 text-2xl font-black tracking-tight text-foreground">
                                Your purchases
                            </h2>
                        </div>

                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-bold text-[#315CFF] shadow-sm transition hover:border-[#315CFF] hover:bg-accent"
                        >
                            <span aria-hidden="true">←</span>
                            Browse marketplace
                        </Link>
                    </div>

                    {/* Empty state or order list */}
                    {orders.length === 0 ? (
                        <section className="rounded-[26px] border border-border bg-card px-6 py-14 text-center text-card-foreground shadow-sm sm:py-20">
                            <div
                                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-3xl text-primary"
                                aria-hidden="true"
                            >
                                ◈
                            </div>

                            <h3 className="mt-5 text-xl font-black">
                                Your next discovery starts here.
                            </h3>

                            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                                You haven't placed an order yet. Explore the
                                marketplace to find digital fitness products and
                                wearable content.
                            </p>

                            <Link
                                href="/"
                                className="mt-6 inline-flex rounded-xl bg-[#315CFF] px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-blue-500/20 transition hover:bg-[#244DE0]"
                            >
                                Explore WEARCIRCUIT
                            </Link>
                        </section>
                    ) : (
                        <div className="space-y-6">
                            {orders.map((order) => (
                                <article
                                    key={order.id}
                                    className="overflow-hidden rounded-[26px] border border-border bg-card text-card-foreground shadow-sm"
                                >
                                    {/* Order summary */}
                                    <div className="flex flex-col justify-between gap-5 border-b border-border px-5 py-5 sm:flex-row sm:items-center sm:px-7">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-3">
                                                <span className="text-xs font-extrabold tracking-[0.16em] text-muted-foreground uppercase">
                                                    Order
                                                </span>

                                                <span className="text-xl font-black">
                                                    #{order.id}
                                                </span>

                                                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-extrabold text-emerald-700 dark:text-emerald-300">
                                                    {statusLabel(order.status)}
                                                </span>
                                            </div>

                                            <p className="mt-2 text-sm text-muted-foreground">
                                                Placed{' '}
                                                {formatDate(order.created_at)}
                                            </p>
                                        </div>

                                        <div className="sm:text-right">
                                            <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                                Order total
                                            </p>

                                            <p className="mt-1 text-2xl font-black text-[#315CFF]">
                                                {formatPrice(
                                                    order.total_amount,
                                                    order.currency,
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Purchased items */}
                                    <div className="px-5 py-5 sm:px-7">
                                        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                                            <h3 className="font-extrabold">
                                                Purchased items
                                            </h3>

                                            <span className="text-xs font-semibold text-muted-foreground">
                                                {order.items.length}{' '}
                                                {order.items.length === 1
                                                    ? 'line item'
                                                    : 'line items'}
                                            </span>
                                        </div>

                                        <div className="space-y-4">
                                            {order.items.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="rounded-2xl border border-border bg-muted/40 p-4 sm:p-5"
                                                >
                                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                                        <div className="flex min-w-0 items-start gap-3">
                                                            <div
                                                                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-lg text-primary"
                                                                aria-hidden="true"
                                                            >
                                                                ◈
                                                            </div>

                                                            <div className="min-w-0">
                                                                <h4 className="font-extrabold break-words text-foreground">
                                                                    {
                                                                        item.product_name
                                                                    }
                                                                </h4>

                                                                <p className="mt-1 text-sm text-muted-foreground">
                                                                    Sold by{' '}
                                                                    {
                                                                        item.seller_name
                                                                    }
                                                                </p>

                                                                <p className="mt-1 text-xs font-semibold text-muted-foreground">
                                                                    Quantity:{' '}
                                                                    {
                                                                        item.quantity
                                                                    }
                                                                </p>
                                                            </div>
                                                        </div>

                                                        <p className="shrink-0 font-black text-foreground">
                                                            {formatPrice(
                                                                item.unit_price *
                                                                    item.quantity,
                                                                order.currency,
                                                            )}
                                                        </p>
                                                    </div>

                                                    {/* Activation code */}
                                                    <div className="mt-5 rounded-xl border border-border bg-background p-4">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <div>
                                                                <p className="text-[11px] font-extrabold tracking-[0.15em] text-muted-foreground uppercase">
                                                                    Digital
                                                                    activation
                                                                    code
                                                                </p>

                                                                <p className="mt-1 text-xs text-muted-foreground">
                                                                    Keep this
                                                                    code for
                                                                    your
                                                                    records.
                                                                </p>
                                                            </div>

                                                            {item.key_status && (
                                                                <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                                                                    {statusLabel(
                                                                        item.key_status,
                                                                    )}
                                                                </span>
                                                            )}
                                                        </div>

                                                        {item.activation_code ? (
                                                            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                                                <code className="rounded-lg bg-[#151A32] px-4 py-3 font-mono text-base font-bold tracking-wider break-all text-[#CEFA55] sm:text-lg">
                                                                    {
                                                                        item.activation_code
                                                                    }
                                                                </code>

                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        copyActivationCode(
                                                                            item,
                                                                        )
                                                                    }
                                                                    className="shrink-0 rounded-xl bg-[#315CFF] px-4 py-3 text-sm font-extrabold text-white transition hover:bg-[#244DE0] focus:ring-2 focus:ring-[#315CFF] focus:ring-offset-2 focus:ring-offset-background focus:outline-none"
                                                                >
                                                                    {copiedKey ===
                                                                    item.id
                                                                        ? 'Copied!'
                                                                        : 'Copy code'}
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <p className="mt-3 rounded-lg bg-amber-500/10 px-3 py-2 text-sm font-medium text-amber-800 dark:text-amber-200">
                                                                No activation
                                                                code is
                                                                available for
                                                                this item.
                                                            </p>
                                                        )}

                                                        {copyError ===
                                                            item.id && (
                                                            <p className="mt-2 text-xs font-medium text-red-600 dark:text-red-400">
                                                                Copy was blocked
                                                                by the browser.
                                                                Select the code
                                                                and copy it
                                                                manually.
                                                            </p>
                                                        )}

                                                        <p className="mt-3 text-[11px] leading-5 text-muted-foreground">
                                                            WEARCIRCUIT
                                                            demonstration
                                                            checkout: generated
                                                            codes are sample
                                                            data and are not
                                                            real product
                                                            licences.
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>

                                        {/* Payment reference */}
                                        {order.payment_reference && (
                                            <div className="mt-5 rounded-xl bg-muted px-4 py-3">
                                                <p className="text-[10px] font-extrabold tracking-[0.15em] text-muted-foreground uppercase">
                                                    Payment reference · Demo
                                                </p>

                                                <p className="mt-1 font-mono text-xs font-semibold break-all text-foreground">
                                                    {order.payment_reference}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {/* Footer */}
                    <footer className="mt-12 flex flex-col justify-between gap-3 border-t border-border py-7 text-xs text-muted-foreground sm:flex-row sm:items-center">
                        <span className="font-black tracking-wider text-foreground">
                            WEAR<span className="text-[#315CFF]">CIRCUIT</span>
                        </span>

                        <span>Your tech. Your training. All in sync.</span>

                        <span>Demonstration marketplace project</span>
                    </footer>
                </main>
            </div>
        </>
    );
}
