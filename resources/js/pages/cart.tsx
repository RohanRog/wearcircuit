import { Head, Link } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

const CART_KEY = 'fitmarket_cart';

type CartItem = {
    offer_id: number;
    product_id: number;
    product_name: string;
    seller_name: string;
    unit_price: number;
    currency: string;
    quantity: number;
};

type OrderItem = {
    product_name: string;
    seller_name: string;
    unit_price: number;
    activation_code: string;
    key_status: string;
};

type CheckoutResult = {
    message: string;
    order: {
        id: number;
        total_amount: number;
        currency: string;
        status: string;
        payment_reference: string;
    };
    items: OrderItem[];
};

type CheckoutStep = 'cart' | 'review';

function formatPrice(amount: number, currency = 'EUR'): string {
    return new Intl.NumberFormat('en-IE', {
        style: 'currency',
        currency,
    }).format(amount);
}

function readCart(): CartItem[] {
    try {
        const saved = localStorage.getItem(CART_KEY);
        if (!saved) return [];

        const parsed: unknown = JSON.parse(saved);
        if (!Array.isArray(parsed)) return [];

        return parsed.filter((item): item is CartItem => {
            return (
                item !== null &&
                typeof item === 'object' &&
                Number.isInteger(item.offer_id) &&
                Number.isInteger(item.product_id) &&
                typeof item.product_name === 'string' &&
                typeof item.seller_name === 'string' &&
                Number.isFinite(Number(item.unit_price)) &&
                typeof item.currency === 'string' &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0
            );
        });
    } catch {
        return [];
    }
}

export default function CartPage() {
    const [items, setItems] = useState<CartItem[]>([]);
    const [ready, setReady] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [confirmation, setConfirmation] = useState<CheckoutResult | null>(
        null,
    );
    const [copiedCode, setCopiedCode] = useState('');
    const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>('cart');

    useEffect(() => {
        setItems(readCart());
        setReady(true);
    }, []);

    useEffect(() => {
        if (ready && !confirmation) {
            localStorage.setItem(CART_KEY, JSON.stringify(items));
        }
    }, [items, ready, confirmation]);

    const itemCount = useMemo(
        () => items.reduce((sum, item) => sum + item.quantity, 0),
        [items],
    );

    const total = useMemo(
        () =>
            items.reduce(
                (sum, item) => sum + Number(item.unit_price) * item.quantity,
                0,
            ),
        [items],
    );

    const currency = items[0]?.currency ?? 'EUR';

    function updateQuantity(offerId: number, quantity: number) {
        setItems((current) =>
            current.map((item) =>
                item.offer_id === offerId ? { ...item, quantity } : item,
            ),
        );
        setError('');
    }

    function removeItem(offerId: number) {
        setItems((current) =>
            current.filter((item) => item.offer_id !== offerId),
        );
        setError('');
    }

    function continueToCheckout() {
        setError('');

        if (items.length === 0) {
            setError('Your cart is empty. Add a product before checkout.');
            return;
        }

        setCheckoutStep('review');
    }

    function returnToCart() {
        setError('');
        setCheckoutStep('cart');
    }

    async function placeOrder() {
        setError('');

        if (items.length === 0) {
            setError('Your cart is empty. Add a product before checkout.');
            setCheckoutStep('cart');
            return;
        }

        setLoading(true);

        try {
            const csrfToken =
                document
                    .querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
                    ?.getAttribute('content') ?? '';

            const response = await fetch('/checkout', {
                method: 'POST',
                credentials: 'same-origin',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': csrfToken,
                    'X-Requested-With': 'XMLHttpRequest',
                },
                body: JSON.stringify({
                    items: items.map((item) => ({
                        offer_id: item.offer_id,
                        quantity: item.quantity,
                    })),
                }),
            });

            const data = await response.json().catch(() => ({}));

            if (response.status === 401) {
                setError('Please sign in before completing checkout.');
                return;
            }

            if (response.status === 419) {
                setError(
                    'Your session has expired. Refresh the page, sign in again and retry checkout.',
                );
                return;
            }

            if (!response.ok) {
                const validationErrors = data.errors
                    ? Object.values(
                          data.errors as Record<string, string[]>,
                      ).flat()
                    : [];

                setError(
                    validationErrors[0] ||
                        data.message ||
                        'Checkout failed. Please try again.',
                );
                return;
            }

            setConfirmation(data as CheckoutResult);
            setItems([]);
            localStorage.removeItem(CART_KEY);
        } catch {
            setError('Unable to connect to the server. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    async function copyCode(code: string) {
        try {
            await navigator.clipboard.writeText(code);
            setCopiedCode(code);
        } catch {
            setError(
                'Your browser could not copy the code. Please select and copy it manually.',
            );
        }
    }

    return (
        <>
            <Head title="Your Cart | WearCircuit" />

            <div className="min-h-screen bg-background text-foreground">
                {/* Header */}
                <header className="border-b border-border bg-background/95 backdrop-blur-xl">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
                        <Link href="/" className="flex items-center gap-3">
                            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#315CFF] text-xl font-black text-white shadow-lg shadow-blue-500/20">
                                W
                            </span>

                            <span className="text-xl font-black tracking-tight text-foreground">
                                WEAR
                                <span className="text-[#315CFF]">CIRCUIT</span>
                            </span>
                        </Link>

                        <nav className="flex items-center gap-5 text-sm font-semibold text-muted-foreground">
                            <Link
                                href="/"
                                className="transition hover:text-[#315CFF]"
                            >
                                Marketplace
                            </Link>

                            <Link
                                href="/orders"
                                className="transition hover:text-[#315CFF]"
                            >
                                My Orders
                            </Link>
                        </nav>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
                    {confirmation ? (
                        <section className="mx-auto max-w-3xl">
                            {/* Order confirmation banner */}
                            <div className="mb-8 rounded-[2rem] bg-[#151A32] p-8 text-white sm:p-10">
                                <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#CEFA55] text-3xl font-black text-[#151A32]">
                                    ✓
                                </div>

                                <p className="text-xs font-black tracking-[0.2em] text-[#24C8D6] uppercase">
                                    ORDER CONFIRMED
                                </p>

                                <h1 className="mt-3 text-3xl font-black sm:text-4xl">
                                    You're all set.
                                </h1>

                                <p className="mt-3 max-w-xl leading-7 text-[#DCE5FF]">
                                    {confirmation.message}
                                </p>

                                <div className="mt-8 grid gap-4 sm:grid-cols-2">
                                    <div className="rounded-2xl bg-white/10 p-5">
                                        <p className="text-xs font-semibold text-[#B9C5E8]">
                                            ORDER NUMBER
                                        </p>

                                        <p className="mt-2 text-2xl font-black">
                                            #{confirmation.order.id}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl bg-white/10 p-5">
                                        <p className="text-xs font-semibold text-[#B9C5E8]">
                                            ORDER TOTAL
                                        </p>

                                        <p className="mt-2 text-2xl font-black text-[#CEFA55]">
                                            {formatPrice(
                                                Number(
                                                    confirmation.order
                                                        .total_amount,
                                                ),
                                                confirmation.order.currency,
                                            )}
                                        </p>
                                    </div>
                                </div>

                                {confirmation.order.payment_reference && (
                                    <div className="mt-4 rounded-2xl bg-white/10 p-5">
                                        <p className="text-xs font-semibold text-[#B9C5E8]">
                                            DEMO ORDER REFERENCE
                                        </p>

                                        <p className="mt-2 font-mono text-sm font-bold break-all">
                                            {
                                                confirmation.order
                                                    .payment_reference
                                            }
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Digital delivery */}
                            <div className="rounded-[2rem] border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-8">
                                <div className="mb-6">
                                    <p className="text-xs font-black tracking-[0.18em] text-[#315CFF] uppercase">
                                        YOUR DIGITAL DELIVERY
                                    </p>

                                    <h2 className="mt-2 text-2xl font-black">
                                        Your activation codes
                                    </h2>
                                </div>

                                <div className="space-y-4">
                                    {confirmation.items.map((item, index) => (
                                        <div
                                            key={`${item.activation_code}-${index}`}
                                            className="rounded-2xl border border-border bg-muted/40 p-5"
                                        >
                                            <div className="flex flex-wrap items-start justify-between gap-3">
                                                <div>
                                                    <h3 className="font-bold text-foreground">
                                                        {item.product_name}
                                                    </h3>

                                                    <p className="mt-1 text-sm text-muted-foreground">
                                                        Sold by{' '}
                                                        {item.seller_name}
                                                    </p>
                                                </div>

                                                <span className="rounded-full bg-lime-500/15 px-3 py-1 text-xs font-bold text-lime-700 dark:text-lime-300">
                                                    {item.key_status}
                                                </span>
                                            </div>

                                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#151A32] p-4">
                                                <code className="font-mono text-base font-bold tracking-wide break-all text-[#CEFA55]">
                                                    {item.activation_code}
                                                </code>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        copyCode(
                                                            item.activation_code,
                                                        )
                                                    }
                                                    className="rounded-lg bg-[#CEFA55] px-4 py-2 text-sm font-bold text-[#151A32] transition hover:bg-[#BCEB3D]"
                                                >
                                                    {copiedCode ===
                                                    item.activation_code
                                                        ? 'Copied'
                                                        : 'Copy code'}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm leading-6 text-amber-800 dark:text-amber-200">
                                    This is a demonstration checkout. No real
                                    payment was processed, and these generated
                                    activation codes are not genuine product
                                    licences.
                                </div>

                                <div className="mt-7 flex flex-wrap gap-3">
                                    <Link
                                        href="/orders"
                                        className="rounded-xl bg-[#315CFF] px-6 py-3.5 font-bold text-white transition hover:bg-[#2349DC]"
                                    >
                                        View my orders
                                    </Link>

                                    <Link
                                        href="/"
                                        className="rounded-xl border border-border bg-background px-6 py-3.5 font-bold text-foreground transition hover:bg-accent"
                                    >
                                        Back to marketplace
                                    </Link>
                                </div>
                            </div>
                        </section>
                    ) : (
                        <>
                            {/* Cart / checkout heading */}
                            <div className="mb-8">
                                <p className="text-xs font-black tracking-[0.2em] text-[#315CFF] uppercase">
                                    {checkoutStep === 'cart'
                                        ? 'YOUR SELECTION'
                                        : 'FINAL CHECK'}
                                </p>

                                <h1 className="mt-2 text-4xl font-black tracking-tight text-foreground sm:text-5xl">
                                    {checkoutStep === 'cart'
                                        ? 'Shopping cart'
                                        : 'Review your order'}
                                    <span className="text-[#315CFF]">.</span>
                                </h1>

                                <p className="mt-3 text-muted-foreground">
                                    {checkoutStep === 'cart'
                                        ? 'Review your products and seller offers before checkout.'
                                        : 'Check your order details before placing your order.'}
                                </p>
                            </div>

                            {/* Checkout progress */}
                            <div className="mb-10 flex max-w-2xl items-center gap-3">
                                <div className="flex items-center gap-2">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#315CFF] text-sm font-black text-white">
                                        ✓
                                    </span>

                                    <span className="text-sm font-bold text-foreground">
                                        Cart
                                    </span>
                                </div>

                                <div className="h-px flex-1 bg-border" />

                                <div className="flex items-center gap-2">
                                    <span
                                        className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-black ${
                                            checkoutStep === 'review'
                                                ? 'bg-[#315CFF] text-white'
                                                : 'border border-border bg-muted text-muted-foreground'
                                        }`}
                                    >
                                        2
                                    </span>

                                    <span
                                        className={`text-sm font-bold ${
                                            checkoutStep === 'review'
                                                ? 'text-foreground'
                                                : 'text-muted-foreground'
                                        }`}
                                    >
                                        Review
                                    </span>
                                </div>

                                <div className="h-px flex-1 bg-border" />

                                <div className="flex items-center gap-2">
                                    <span className="flex h-8 w-8 items-center justify-center rounded-full border border-border bg-muted text-sm font-black text-muted-foreground">
                                        3
                                    </span>

                                    <span className="text-sm font-bold text-muted-foreground">
                                        Complete
                                    </span>
                                </div>
                            </div>

                            {!ready ? (
                                <div className="rounded-3xl border border-border bg-card p-10 text-center text-muted-foreground">
                                    Loading your cart...
                                </div>
                            ) : items.length === 0 ? (
                                <section className="overflow-hidden rounded-[2rem] border border-border bg-card text-card-foreground shadow-sm">
                                    <div className="grid items-center gap-8 p-8 sm:p-12 md:grid-cols-[1fr_260px]">
                                        <div>
                                            <p className="text-xs font-black tracking-[0.2em] text-[#315CFF] uppercase">
                                                NOTHING IN THE CART — YET
                                            </p>

                                            <h2 className="mt-3 text-3xl font-black">
                                                Your next upgrade is waiting.
                                            </h2>

                                            <p className="mt-3 max-w-lg leading-7 text-muted-foreground">
                                                Explore wearable-compatible
                                                content, training plans and
                                                digital fitness products from
                                                different sellers.
                                            </p>

                                            <Link
                                                href="/"
                                                className="mt-7 inline-flex rounded-xl bg-[#315CFF] px-6 py-3.5 font-bold text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:bg-[#2349DC]"
                                            >
                                                Explore the marketplace
                                                <span className="ml-2">→</span>
                                            </Link>
                                        </div>

                                        <div className="flex h-52 items-center justify-center rounded-[1.75rem] bg-gradient-to-br from-[#DCE7FF] via-[#D8F8F8] to-[#F0F9C9]">
                                            <svg
                                                viewBox="0 0 220 180"
                                                role="img"
                                                aria-label="Illustration of a shopping bag and smartwatch"
                                                className="h-44 w-full max-w-[220px]"
                                            >
                                                <path
                                                    d="M50 67h120l-10 91H60L50 67Z"
                                                    fill="#315CFF"
                                                />
                                                <path
                                                    d="M83 70V53a27 27 0 0 1 54 0v17"
                                                    fill="none"
                                                    stroke="#151A32"
                                                    strokeWidth="9"
                                                    strokeLinecap="round"
                                                />
                                                <rect
                                                    x="88"
                                                    y="89"
                                                    width="44"
                                                    height="44"
                                                    rx="13"
                                                    fill="#CEFA55"
                                                />
                                                <path
                                                    d="m99 111 8 8 15-17"
                                                    fill="none"
                                                    stroke="#151A32"
                                                    strokeWidth="5"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                                <circle
                                                    cx="177"
                                                    cy="42"
                                                    r="17"
                                                    fill="#FF705F"
                                                />
                                                <path
                                                    d="M171 42h12M177 36v12"
                                                    stroke="white"
                                                    strokeWidth="3"
                                                    strokeLinecap="round"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                </section>
                            ) : checkoutStep === 'review' ? (
                                /* ORDER REVIEW */
                                <div className="grid items-start gap-7 lg:grid-cols-[1fr_350px]">
                                    <section className="space-y-6">
                                        {/* Products being ordered */}
                                        <div className="rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-7">
                                            <div className="mb-6 flex items-center justify-between gap-3">
                                                <div>
                                                    <p className="text-xs font-black tracking-[0.18em] text-[#315CFF] uppercase">
                                                        ORDER DETAILS
                                                    </p>

                                                    <h2 className="mt-2 text-xl font-black">
                                                        Products in your order
                                                    </h2>
                                                </div>

                                                <span className="rounded-full bg-muted px-3 py-1.5 text-xs font-bold text-muted-foreground">
                                                    {itemCount} item
                                                    {itemCount === 1 ? '' : 's'}
                                                </span>
                                            </div>

                                            <div className="divide-y divide-border">
                                                {items.map((item) => (
                                                    <div
                                                        key={item.offer_id}
                                                        className="flex flex-col justify-between gap-3 py-5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                                                    >
                                                        <div className="min-w-0">
                                                            <h3 className="font-bold text-foreground">
                                                                {
                                                                    item.product_name
                                                                }
                                                            </h3>

                                                            <p className="mt-1 text-sm text-muted-foreground">
                                                                Sold by{' '}
                                                                {
                                                                    item.seller_name
                                                                }
                                                            </p>

                                                            <p className="mt-2 text-sm text-muted-foreground">
                                                                {formatPrice(
                                                                    Number(
                                                                        item.unit_price,
                                                                    ),
                                                                    item.currency,
                                                                )}{' '}
                                                                ×{' '}
                                                                {item.quantity}
                                                            </p>
                                                        </div>

                                                        <p className="text-lg font-black text-foreground">
                                                            {formatPrice(
                                                                Number(
                                                                    item.unit_price,
                                                                ) *
                                                                    item.quantity,
                                                                item.currency,
                                                            )}
                                                        </p>
                                                    </div>
                                                ))}
                                            </div>

                                            <button
                                                type="button"
                                                onClick={returnToCart}
                                                className="mt-6 text-sm font-bold text-[#315CFF] transition hover:underline"
                                            >
                                                ← Edit cart and quantities
                                            </button>
                                        </div>

                                        {/* Payment method information */}
                                        <div className="rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-7">
                                            <p className="text-xs font-black tracking-[0.18em] text-[#315CFF] uppercase">
                                                PAYMENT METHOD
                                            </p>

                                            <h2 className="mt-2 text-xl font-black">
                                                Demonstration checkout
                                            </h2>

                                            <div className="mt-5 flex items-center gap-4 rounded-2xl border-2 border-[#315CFF]/40 bg-[#315CFF]/5 p-5 dark:bg-[#315CFF]/10">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#315CFF] text-xl font-black text-white">
                                                    D
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="font-bold text-foreground">
                                                        Demo payment
                                                    </p>

                                                    <p className="mt-1 text-sm text-muted-foreground">
                                                        No card details or
                                                        external payment
                                                        required
                                                    </p>
                                                </div>

                                                <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                                                    Selected
                                                </span>
                                            </div>

                                            <p className="mt-4 text-sm leading-6 text-muted-foreground">
                                                This marketplace uses a
                                                simulated checkout for
                                                demonstration purposes.
                                                Selecting Place order will
                                                create a demo order and generate
                                                sample digital activation codes.
                                            </p>
                                        </div>

                                        {/* Digital delivery */}
                                        <div className="rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-7">
                                            <div className="flex items-start gap-4">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-xl text-emerald-600 dark:text-emerald-400">
                                                    ↗
                                                </div>

                                                <div>
                                                    <h2 className="font-black">
                                                        Digital delivery
                                                    </h2>

                                                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                                                        Your generated
                                                        activation codes will be
                                                        displayed after
                                                        successful order
                                                        processing and saved in
                                                        your order history.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </section>

                                    {/* Final order summary */}
                                    <aside className="sticky top-6 rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-7">
                                        <p className="text-xs font-black tracking-[0.18em] text-[#315CFF] uppercase">
                                            FINAL SUMMARY
                                        </p>

                                        <h2 className="mt-2 text-2xl font-black">
                                            Almost there.
                                        </h2>

                                        <div className="mt-7 space-y-4 text-sm">
                                            <div className="flex justify-between text-muted-foreground">
                                                <span>Items ({itemCount})</span>

                                                <span className="font-bold text-foreground">
                                                    {formatPrice(
                                                        total,
                                                        currency,
                                                    )}
                                                </span>
                                            </div>

                                            <div className="flex justify-between text-muted-foreground">
                                                <span>Digital delivery</span>

                                                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                                    FREE
                                                </span>
                                            </div>

                                            <div className="flex justify-between text-muted-foreground">
                                                <span>Payment fee</span>

                                                <span className="font-bold text-foreground">
                                                    {formatPrice(0, currency)}
                                                </span>
                                            </div>

                                            <div className="border-t border-dashed border-border pt-5">
                                                <div className="flex items-end justify-between gap-3">
                                                    <span className="font-bold">
                                                        Total to pay
                                                    </span>

                                                    <span className="text-3xl font-black tracking-tight">
                                                        {formatPrice(
                                                            total,
                                                            currency,
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-6 rounded-2xl bg-emerald-500/10 p-4 text-xs leading-5 text-emerald-700 dark:text-emerald-300">
                                            Prices and stock will be checked
                                            again by the server when you place
                                            the order.
                                        </div>

                                        {error && (
                                            <div className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm leading-6 text-destructive">
                                                {error}

                                                {error.includes('sign in') && (
                                                    <p className="mt-2">
                                                        <Link
                                                            href="/login"
                                                            className="font-bold underline"
                                                        >
                                                            Sign in to continue
                                                        </Link>
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        <button
                                            type="button"
                                            onClick={placeOrder}
                                            disabled={
                                                loading || items.length === 0
                                            }
                                            className="mt-6 w-full rounded-xl bg-[#315CFF] px-5 py-4 font-black text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:bg-[#2349DC] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {loading
                                                ? 'Placing order...'
                                                : 'Place order'}

                                            <span className="ml-1">→</span>
                                        </button>

                                        <button
                                            type="button"
                                            onClick={returnToCart}
                                            disabled={loading}
                                            className="mt-3 w-full rounded-xl border border-border bg-background px-5 py-3.5 font-bold text-foreground transition hover:bg-accent disabled:opacity-50"
                                        >
                                            Back to cart
                                        </button>

                                        <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
                                            Demo checkout only. No real payment
                                            is processed.
                                        </p>
                                    </aside>
                                </div>
                            ) : (
                                /* SHOPPING CART */
                                <div className="grid items-start gap-7 lg:grid-cols-[1fr_350px]">
                                    {/* Cart items */}
                                    <section className="space-y-4">
                                        <div className="flex items-center justify-between px-1">
                                            <h2 className="text-lg font-black text-foreground">
                                                Your items
                                                <span className="ml-1 text-muted-foreground">
                                                    ({itemCount})
                                                </span>
                                            </h2>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setItems([]);
                                                    setError('');
                                                }}
                                                className="text-sm font-bold text-destructive transition hover:opacity-80"
                                            >
                                                Clear cart
                                            </button>
                                        </div>

                                        {items.map((item) => (
                                            <article
                                                key={item.offer_id}
                                                className="rounded-3xl border border-border bg-card p-5 text-card-foreground shadow-sm transition hover:border-[#315CFF]/40 sm:p-6"
                                            >
                                                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                                                    <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#DCE7FF] to-[#D8F8F8] text-4xl font-black text-[#315CFF]">
                                                        <svg
                                                            viewBox="0 0 64 64"
                                                            className="h-14 w-14"
                                                            aria-hidden="true"
                                                        >
                                                            <rect
                                                                x="22"
                                                                y="3"
                                                                width="20"
                                                                height="58"
                                                                rx="9"
                                                                fill="#315CFF"
                                                                opacity=".18"
                                                            />
                                                            <rect
                                                                x="14"
                                                                y="13"
                                                                width="36"
                                                                height="38"
                                                                rx="11"
                                                                fill="#315CFF"
                                                            />
                                                            <rect
                                                                x="19"
                                                                y="18"
                                                                width="26"
                                                                height="28"
                                                                rx="7"
                                                                fill="#151A32"
                                                            />
                                                            <path
                                                                d="M25 32h14M32 25v14"
                                                                stroke="#CEFA55"
                                                                strokeWidth="3"
                                                                strokeLinecap="round"
                                                            />
                                                        </svg>
                                                    </div>

                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-xs font-black tracking-[0.15em] text-[#315CFF] uppercase">
                                                            DIGITAL PRODUCT
                                                        </p>

                                                        <h3 className="mt-1 text-xl font-black">
                                                            {item.product_name}
                                                        </h3>

                                                        <p className="mt-1 text-sm text-muted-foreground">
                                                            Seller:{' '}
                                                            {item.seller_name}
                                                        </p>

                                                        <p className="mt-3 text-lg font-black">
                                                            {formatPrice(
                                                                Number(
                                                                    item.unit_price,
                                                                ),
                                                                item.currency,
                                                            )}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                                                        <label className="flex items-center gap-3 text-sm font-semibold text-muted-foreground">
                                                            Qty
                                                            <select
                                                                value={
                                                                    item.quantity
                                                                }
                                                                onChange={(
                                                                    event,
                                                                ) =>
                                                                    updateQuantity(
                                                                        item.offer_id,
                                                                        Number(
                                                                            event
                                                                                .target
                                                                                .value,
                                                                        ),
                                                                    )
                                                                }
                                                                className="rounded-xl border border-input bg-background px-3 py-2.5 font-bold text-foreground outline-none focus:border-[#315CFF] focus:ring-2 focus:ring-[#315CFF]/20"
                                                            >
                                                                {Array.from(
                                                                    {
                                                                        length: 10,
                                                                    },
                                                                    (
                                                                        _,
                                                                        index,
                                                                    ) =>
                                                                        index +
                                                                        1,
                                                                ).map(
                                                                    (
                                                                        quantity,
                                                                    ) => (
                                                                        <option
                                                                            key={
                                                                                quantity
                                                                            }
                                                                            value={
                                                                                quantity
                                                                            }
                                                                        >
                                                                            {
                                                                                quantity
                                                                            }
                                                                        </option>
                                                                    ),
                                                                )}
                                                            </select>
                                                        </label>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                removeItem(
                                                                    item.offer_id,
                                                                )
                                                            }
                                                            className="text-sm font-bold text-destructive transition hover:opacity-80"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </section>

                                    {/* Order summary */}
                                    <aside className="sticky top-6 rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-7">
                                        <p className="text-xs font-black tracking-[0.18em] text-[#315CFF] uppercase">
                                            ORDER SUMMARY
                                        </p>

                                        <h2 className="mt-2 text-2xl font-black">
                                            Ready when you are.
                                        </h2>

                                        <div className="mt-7 space-y-4 text-sm">
                                            <div className="flex justify-between text-muted-foreground">
                                                <span>Products</span>

                                                <span className="font-bold text-foreground">
                                                    {itemCount}
                                                </span>
                                            </div>

                                            <div className="flex justify-between text-muted-foreground">
                                                <span>Delivery</span>

                                                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                                                    Digital · instant
                                                </span>
                                            </div>

                                            <div className="border-t border-dashed border-border pt-5">
                                                <div className="flex items-end justify-between gap-3">
                                                    <span className="font-bold">
                                                        Estimated total
                                                    </span>

                                                    <span className="text-3xl font-black tracking-tight">
                                                        {formatPrice(
                                                            total,
                                                            currency,
                                                        )}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="mt-6 rounded-2xl bg-emerald-500/10 p-4 text-xs leading-5 text-emerald-700 dark:text-emerald-300">
                                            Final prices and stock are rechecked
                                            by the server before the order is
                                            created.
                                        </div>

                                        {error && (
                                            <div className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 p-4 text-sm leading-6 text-destructive">
                                                {error}

                                                {error.includes('sign in') && (
                                                    <p className="mt-2">
                                                        <Link
                                                            href="/login"
                                                            className="font-bold underline"
                                                        >
                                                            Sign in to continue
                                                        </Link>
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        <button
                                            type="button"
                                            onClick={continueToCheckout}
                                            disabled={
                                                loading || items.length === 0
                                            }
                                            className="mt-6 w-full rounded-xl bg-[#315CFF] px-5 py-4 font-black text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:bg-[#2349DC] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Continue to checkout
                                            <span className="ml-1">→</span>
                                        </button>

                                        <p className="mt-4 text-center text-xs leading-5 text-muted-foreground">
                                            Review your order before placing it.
                                            Demo checkout only.
                                        </p>
                                    </aside>
                                </div>
                            )}
                        </>
                    )}
                </main>

                {/* Footer */}
                <footer className="mt-12 border-t border-border bg-background">
                    <div className="mx-auto flex max-w-7xl flex-col justify-between gap-3 px-5 py-7 text-sm text-muted-foreground sm:flex-row sm:items-center lg:px-8">
                        <p className="font-black tracking-tight text-foreground">
                            WEAR<span className="text-[#315CFF]">CIRCUIT</span>
                        </p>

                        <p>Your tech. Your training. All in sync.</p>

                        <p className="text-xs">
                            Demonstration marketplace project
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
