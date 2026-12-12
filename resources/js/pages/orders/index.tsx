import { Head, Link } from '@inertiajs/react';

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
    }).format(amount);
}

function formatDate(date: string): string {
    return new Date(date).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export default function OrdersPage({ orders }: Props) {
    return (
        <>
            <Head title="My Orders | FitMarket" />

            <main className="min-h-screen bg-[#101014] px-4 py-10 text-white sm:px-8">
                <div className="mx-auto max-w-5xl">

                    {/* Navigation */}
                    <header className="mb-10 flex items-center justify-between">
                        <Link
                            href="/"
                            className="text-xl font-black tracking-wide"
                        >
                            FIT
                            <span className="text-blue-400">
                                MARKET
                            </span>
                        </Link>

                        <nav className="flex items-center gap-5 text-sm text-gray-400">
                            <Link
                                href="/"
                                className="hover:text-white"
                            >
                                Home
                            </Link>

                            <Link
                                href="/cart"
                                className="hover:text-white"
                            >
                                Cart
                            </Link>

                            <Link
                                href="/orders"
                                className="font-bold text-blue-400"
                            >
                                My Orders
                            </Link>
                        </nav>
                    </header>

                    {/* Page heading */}
                    <section className="mb-9">
                        <p className="text-xs font-bold uppercase tracking-widest text-blue-400">
                            CUSTOMER ACCOUNT
                        </p>

                        <h1 className="mt-2 text-4xl font-black">
                            My Orders
                        </h1>

                        <p className="mt-3 text-gray-400">
                            View your purchases, order details and digital
                            activation codes.
                        </p>
                    </section>

                    {/* Order summary */}
                    <section className="mb-8 grid gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-white/10 bg-[#19191f] p-5">
                            <p className="text-sm text-gray-400">
                                Total orders
                            </p>

                            <p className="mt-2 text-3xl font-black text-blue-400">
                                {orders.length}
                            </p>
                        </div>

                        <div className="rounded-xl border border-white/10 bg-[#19191f] p-5">
                            <p className="text-sm text-gray-400">
                                Purchased products
                            </p>

                            <p className="mt-2 text-3xl font-black text-blue-400">
                                {orders.reduce(
                                    (sum, order) =>
                                        sum + order.items.length,
                                    0,
                                )}
                            </p>
                        </div>
                    </section>

                    {/* Orders list */}
                    {orders.length === 0 ? (
                        <section className="rounded-2xl border border-white/10 bg-[#19191f] p-10 text-center">
                            <div className="mb-4 text-5xl">
                                {'\u{1F6D2}'}
                            </div>

                            <h2 className="text-xl font-bold">
                                No orders yet
                            </h2>

                            <p className="mt-3 text-gray-400">
                                Your completed purchases will appear here.
                            </p>

                            <Link
                                href="/"
                                className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold hover:bg-blue-500"
                            >
                                Browse marketplace
                            </Link>
                        </section>
                    ) : (
                        <div className="space-y-7">
                            {orders.map((order) => (
                                <article
                                    key={order.id}
                                    className="overflow-hidden rounded-2xl border border-white/10 bg-[#19191f]"
                                >
                                    {/* Order header */}
                                    <div className="flex flex-col justify-between gap-5 border-b border-white/10 p-6 sm:flex-row sm:items-center">
                                        <div>
                                            <p className="text-xs uppercase tracking-wider text-gray-500">
                                                Order number
                                            </p>

                                            <h2 className="mt-1 text-2xl font-black">
                                                #{order.id}
                                            </h2>

                                            <p className="mt-2 text-sm text-gray-400">
                                                {formatDate(order.created_at)}
                                            </p>
                                        </div>

                                        <div className="text-left sm:text-right">
                                            <span className="inline-block rounded-full bg-green-500/10 px-3 py-1 text-xs font-bold uppercase text-green-400">
                                                {order.status}
                                            </span>

                                            <p className="mt-3 text-sm text-gray-400">
                                                Order total
                                            </p>

                                            <p className="text-2xl font-black text-blue-400">
                                                {formatPrice(
                                                    Number(order.total_amount),
                                                    order.currency,
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Payment reference */}
                                    <div className="border-b border-white/10 px-6 py-4">
                                        <p className="text-xs text-gray-500">
                                            Payment reference (demo)
                                        </p>

                                        <p className="mt-1 break-all font-mono text-sm text-gray-300">
                                            {order.payment_reference || 'Not available'}
                                        </p>
                                    </div>

                                    {/* Order items */}
                                    <div className="p-6">
                                        <h3 className="mb-5 text-lg font-bold">
                                            Purchased products
                                        </h3>

                                        <div className="space-y-5">
                                            {order.items.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="rounded-xl border border-white/10 bg-[#22222a] p-5"
                                                >
                                                    <div className="flex flex-col justify-between gap-3 sm:flex-row">
                                                        <div>
                                                            <h4 className="text-lg font-bold">
                                                                {item.product_name}
                                                            </h4>

                                                            <p className="mt-1 text-sm text-gray-400">
                                                                Seller:{' '}
                                                                {item.seller_name}
                                                            </p>

                                                            <p className="mt-1 text-sm text-gray-400">
                                                                Quantity:{' '}
                                                                {item.quantity}
                                                            </p>
                                                        </div>

                                                        <p className="text-lg font-bold text-blue-400">
                                                            {formatPrice(
                                                                Number(item.unit_price) *
                                                                    item.quantity,
                                                                order.currency,
                                                            )}
                                                        </p>
                                                    </div>

                                                    {/* Digital key */}
                                                    <div className="mt-5 border-t border-white/10 pt-5">
                                                        <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                                            Digital activation code
                                                        </p>

                                                        {item.activation_code ? (
                                                            <>
                                                                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-black/40 p-4">
                                                                    <code className="break-all font-mono text-lg text-green-400">
                                                                        {item.activation_code}
                                                                    </code>

                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            navigator.clipboard.writeText(
                                                                                item.activation_code || '',
                                                                            )
                                                                        }
                                                                        className="rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20"
                                                                    >
                                                                        Copy code
                                                                    </button>
                                                                </div>

                                                                <p className="mt-2 text-xs text-gray-500">
                                                                    Key status:{' '}
                                                                    {item.key_status || 'Issued'}
                                                                </p>
                                                            </>
                                                        ) : (
                                                            <p className="mt-3 text-sm text-yellow-400">
                                                                No digital key is available for this item.
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}

                    {/* Footer */}
                    <footer className="mt-12 border-t border-white/10 py-8">
                        <Link
                            href="/"
                            className="text-sm font-bold text-blue-400 hover:text-blue-300"
                        >
                            {'\u2190'} Back to FitMarket
                        </Link>

                        <p className="mt-4 text-xs text-gray-500">
                            FitMarket — Demonstration marketplace project.
                        </p>
                    </footer>
                </div>
            </main>
        </>
    );
}