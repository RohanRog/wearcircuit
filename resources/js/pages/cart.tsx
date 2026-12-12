import { Head, Link } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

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

const CART_KEY = 'fitmarket_cart';

export default function CartPage() {
    const [items, setItems] = useState<CartItem[]>([]);
    const [ready, setReady] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [confirmation, setConfirmation] =
        useState<CheckoutResult | null>(null);

    // Load the cart from the browser.
    useEffect(() => {
        try {
            const savedCart = localStorage.getItem(CART_KEY);

            if (savedCart) {
                const parsed = JSON.parse(savedCart);

                if (Array.isArray(parsed)) {
                    setItems(parsed);
                }
            }
        } catch {
            localStorage.removeItem(CART_KEY);
        }

        setReady(true);
    }, []);

    // Save cart changes in the browser.
    useEffect(() => {
        if (ready) {
            localStorage.setItem(CART_KEY, JSON.stringify(items));
        }
    }, [items, ready]);

    const total = useMemo(
        () =>
            items.reduce(
                (sum, item) => sum + item.unit_price * item.quantity,
                0,
            ),
        [items],
    );

    function updateQuantity(offerId: number, quantity: number) {
        setItems((current) =>
            current.map((item) =>
                item.offer_id === offerId
                    ? { ...item, quantity }
                    : item,
            ),
        );
    }

    function removeItem(offerId: number) {
        setItems((current) =>
            current.filter((item) => item.offer_id !== offerId),
        );
    }

    async function checkout() {
        setError('');

        if (items.length === 0) {
            setError('Your shopping cart is empty.');
            return;
        }

        setLoading(true);

        try {
            const csrfToken =
                document
                    .querySelector<HTMLMetaElement>(
                        'meta[name="csrf-token"]',
                    )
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
        } catch {
            setError(
                'Unable to connect to the server. Please try again.',
            );
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <Head title="Shopping Cart" />

            <main className="min-h-screen bg-[#101014] px-4 py-10 text-white sm:px-8">
                <div className="mx-auto max-w-5xl">
                    <div className="mb-8 flex items-center justify-between">
                        <Link
                            href="/"
                            className="text-xl font-black tracking-wide text-white"
                        >
                            FIT<span className="text-blue-400">MARKET</span>
                        </Link>

                        <Link
                            href="/"
                            className="text-sm text-gray-300 hover:text-blue-400"
                        >
                            Continue shopping
                        </Link>
                    </div>

                    {confirmation ? (
                        <section className="rounded-2xl border border-green-500/30 bg-[#19191f] p-6 sm:p-10">
                            <div className="mb-5 text-4xl">✓</div>

                            <h1 className="mb-3 text-3xl font-bold">
                                Order confirmed!
                            </h1>

                            <p className="mb-6 text-gray-300">
                                {confirmation.message}
                            </p>

                            <div className="mb-8 rounded-xl bg-[#22222a] p-5">
                                <p className="text-sm text-gray-400">
                                    Order number
                                </p>
                                <p className="mb-4 text-xl font-bold">
                                    #{confirmation.order.id}
                                </p>

                                <p className="text-sm text-gray-400">
                                    Payment reference (demo)
                                </p>
                                <p className="break-all font-semibold">
                                    {confirmation.order.payment_reference}
                                </p>

                                <p className="mt-4 text-sm text-gray-400">
                                    Total
                                </p>
                                <p className="text-2xl font-bold text-blue-400">
                                    {Number(
                                        confirmation.order.total_amount,
                                    ).toFixed(2)}{' '}
                                    {confirmation.order.currency}
                                </p>
                            </div>

                            <h2 className="mb-4 text-xl font-bold">
                                Your digital keys
                            </h2>

                            <div className="space-y-4">
                                {confirmation.items.map((item, index) => (
                                    <div
                                        key={`${item.activation_code}-${index}`}
                                        className="rounded-xl border border-white/10 bg-[#22222a] p-5"
                                    >
                                        <p className="font-semibold">
                                            {item.product_name}
                                        </p>
                                        <p className="mb-3 text-sm text-gray-400">
                                            Seller: {item.seller_name}
                                        </p>
                                        <p className="mb-1 text-xs uppercase tracking-wider text-gray-400">
                                            Demonstration activation code
                                        </p>
                                        <p className="break-all rounded-lg bg-black/40 p-3 font-mono text-lg text-green-400">
                                            {item.activation_code}
                                        </p>
                                    </div>
                                ))}
                            </div>

                            <p className="mt-6 text-sm text-gray-400">
                                These are generated demonstration codes.
                                No real payment or product activation has
                                taken place.
                            </p>

                            <Link
                                href="/"
                                className="mt-8 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
                            >
                                Back to marketplace
                            </Link>
                        </section>
                    ) : (
                        <>
                            <h1 className="mb-2 text-3xl font-bold">
                                Shopping Cart
                            </h1>

                            <p className="mb-8 text-gray-400">
                                Review your selected fitness products and
                                seller offers.
                            </p>

                            {!ready ? (
                                <p className="text-gray-400">
                                    Loading your cart...
                                </p>
                            ) : items.length === 0 ? (
                                <section className="rounded-2xl border border-white/10 bg-[#19191f] p-10 text-center">
                                    <div className="mb-4 text-5xl">🛒</div>
                                    <h2 className="mb-2 text-xl font-bold">
                                        Your cart is empty
                                    </h2>
                                    <p className="mb-6 text-gray-400">
                                        Browse the marketplace and add a
                                        product to get started.
                                    </p>
                                    <Link
                                        href="/"
                                        className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
                                    >
                                        Browse products
                                    </Link>
                                </section>
                            ) : (
                                <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
                                    <section className="space-y-4">
                                        {items.map((item) => (
                                            <div
                                                key={item.offer_id}
                                                className="rounded-xl border border-white/10 bg-[#19191f] p-5"
                                            >
                                                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                                                    <div>
                                                        <h2 className="text-lg font-bold">
                                                            {item.product_name}
                                                        </h2>
                                                        <p className="mt-1 text-sm text-gray-400">
                                                            Seller:{' '}
                                                            {item.seller_name}
                                                        </p>
                                                        <p className="mt-3 font-semibold text-blue-400">
                                                            {Number(
                                                                item.unit_price,
                                                            ).toFixed(2)}{' '}
                                                            {item.currency}
                                                        </p>
                                                    </div>

                                                    <div className="flex items-center gap-3">
                                                        <label
                                                            htmlFor={`quantity-${item.offer_id}`}
                                                            className="text-sm text-gray-400"
                                                        >
                                                            Quantity
                                                        </label>

                                                        <select
                                                            id={`quantity-${item.offer_id}`}
                                                            value={item.quantity}
                                                            onChange={(event) =>
                                                                updateQuantity(
                                                                    item.offer_id,
                                                                    Number(
                                                                        event
                                                                            .target
                                                                            .value,
                                                                    ),
                                                                )
                                                            }
                                                            className="rounded-lg border border-white/10 bg-[#292932] px-3 py-2 text-white"
                                                        >
                                                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(
                                                                (number) => (
                                                                    <option
                                                                        key={number}
                                                                        value={number}
                                                                    >
                                                                        {number}
                                                                    </option>
                                                                ),
                                                            )}
                                                        </select>

                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                removeItem(
                                                                    item.offer_id,
                                                                )
                                                            }
                                                            className="text-sm text-red-400 hover:text-red-300"
                                                        >
                                                            Remove
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </section>

                                    <aside className="h-fit rounded-xl border border-white/10 bg-[#19191f] p-6">
                                        <h2 className="mb-5 text-xl font-bold">
                                            Order summary
                                        </h2>

                                        <div className="mb-4 flex justify-between text-gray-300">
                                            <span>Items</span>
                                            <span>
                                                {items.reduce(
                                                    (sum, item) =>
                                                        sum + item.quantity,
                                                    0,
                                                )}
                                            </span>
                                        </div>

                                        <div className="mb-5 flex justify-between border-t border-white/10 pt-5">
                                            <span className="font-semibold">
                                                Estimated total
                                            </span>
                                            <span className="text-xl font-bold text-blue-400">
                                                {total.toFixed(2)} EUR
                                            </span>
                                        </div>

                                        <p className="mb-5 text-xs text-gray-400">
                                            Final prices and stock are checked
                                            again by the server during
                                            checkout.
                                        </p>

                                        {error && (
                                            <div className="mb-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
                                                {error}
                                                {error.includes(
                                                    'sign in',
                                                ) && (
                                                    <p className="mt-2">
                                                        <Link
                                                            href="/login"
                                                            className="font-semibold underline"
                                                        >
                                                            Sign in
                                                        </Link>
                                                    </p>
                                                )}
                                            </div>
                                        )}

                                        <button
                                            type="button"
                                            onClick={checkout}
                                            disabled={loading || items.length === 0}
                                            className="w-full rounded-lg bg-blue-600 px-5 py-3 font-semibold hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {loading
                                                ? 'Processing...'
                                                : 'Proceed to checkout'}
                                        </button>

                                        <p className="mt-4 text-center text-xs text-gray-500">
                                            Demo checkout — no real payment
                                            is processed.
                                        </p>
                                    </aside>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>
        </>
    );
}