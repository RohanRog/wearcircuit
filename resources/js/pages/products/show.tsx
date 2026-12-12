import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';

const CART_KEY = 'fitmarket_cart';

type Offer = {
    id: number;
    price: number;
    currency: string;
    stock: number;
    delivery_type: string;
    seller: {
        id: number;
        name: string;
        rating: number;
        review_count: number;
    };
};

type CartItem = {
    offer_id: number;
    product_id: number;
    product_name: string;
    seller_name: string;
    unit_price: number;
    currency: string;
    quantity: number;
};

type Compatibility = {
    brand: string;
    model: string;
    operating_system: string | null;
    is_compatible: boolean;
    notes: string | null;
};

type Product = {
    id: number;
    name: string;
    slug: string;
    category: string;
    short_description: string | null;
    description: string;
    starting_price: number | null;
    popularity: number;
    offers: Offer[];
    compatibilities: Compatibility[];
};

type Props = {
    slug: string;
};

function formatPrice(price: number, currency: string): string {
    return new Intl.NumberFormat('en-IE', {
        style: 'currency',
        currency,
    }).format(price);
}

function getCategoryEmoji(category: string): string {
    const emojis: Record<string, string> = {
        Running: '\u{1F3C3}',
        Workout: '\u{1F4AA}',
        Smartwatch: '\u231A',
        'Fitness Apps': '\u{1F4CA}',
    };

    return emojis[category] ?? '\u2726';
}

export default function ProductDetails({ slug }: Props) {
    const [product, setProduct] = useState<Product | null>(null);
    const [selectedOfferId, setSelectedOfferId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [cartMessage, setCartMessage] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function loadProduct() {
            try {
                setLoading(true);
                setError('');

                const response = await fetch(
                    `/api/products/${encodeURIComponent(slug)}`,
                    {
                        headers: {
                            Accept: 'application/json',
                        },
                        signal: controller.signal,
                    },
                );

                if (response.status === 404) {
                    throw new Error('Product not found.');
                }

                if (!response.ok) {
                    throw new Error('Unable to load product details.');
                }

                const result: { data: Product } = await response.json();

                setProduct(result.data);

                const firstAvailableOffer =
                    result.data.offers?.find((offer) => offer.stock > 0);

                setSelectedOfferId(
                    firstAvailableOffer?.id ??
                        result.data.offers?.[0]?.id ??
                        null,
                );
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : 'Something went wrong.',
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadProduct();

        return () => controller.abort();
    }, [slug]);

    const selectedOffer = product?.offers.find(
        (offer) => offer.id === selectedOfferId,
    );

    const compatibleDevices =
        product?.compatibilities.filter((item) => item.is_compatible) ?? [];

    function addToCart() {
        if (!product || !selectedOffer) {
            setCartMessage('Please select a seller offer first.');
            return;
        }

        if (selectedOffer.stock <= 0) {
            setCartMessage('This seller offer is out of stock.');
            return;
        }

        try {
            const savedCart = localStorage.getItem(CART_KEY);

            let cart: CartItem[] = [];

            if (savedCart) {
                const parsed = JSON.parse(savedCart);

                if (Array.isArray(parsed)) {
                    cart = parsed;
                }
            }

            const existingIndex = cart.findIndex(
                (item) => item.offer_id === selectedOffer.id,
            );

            const maximumQuantity = Math.min(
                10,
                selectedOffer.stock,
            );

            if (existingIndex >= 0) {
                const existingQuantity =
                    Number(cart[existingIndex].quantity) || 1;

                if (existingQuantity >= maximumQuantity) {
                    setCartMessage(
                        `Maximum available quantity is ${maximumQuantity}.`,
                    );
                    return;
                }

                cart[existingIndex] = {
                    ...cart[existingIndex],
                    product_id: product.id,
                    product_name: product.name,
                    seller_name: selectedOffer.seller.name,
                    unit_price: selectedOffer.price,
                    currency: selectedOffer.currency,
                    quantity: existingQuantity + 1,
                };
            } else {
                cart.push({
                    offer_id: selectedOffer.id,
                    product_id: product.id,
                    product_name: product.name,
                    seller_name: selectedOffer.seller.name,
                    unit_price: selectedOffer.price,
                    currency: selectedOffer.currency,
                    quantity: 1,
                });
            }

            localStorage.setItem(CART_KEY, JSON.stringify(cart));

            setCartMessage(
                `${product.name} was successfully added to your cart.`,
            );
        } catch {
            setCartMessage(
                'Unable to save your cart. Please check your browser storage.',
            );
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#0b0b13] text-white">
                <Head title="Loading product | FitMarket" />
                <p className="text-lg text-gray-400">
                    Loading product details...
                </p>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center bg-[#0b0b13] px-5 text-white">
                <Head title="Product unavailable | FitMarket" />
                <span className="text-6xl">{'\u{1F50D}'}</span>

                <h1 className="mt-5 text-3xl font-black">
                    Product unavailable
                </h1>

                <p className="mt-3 text-gray-400">
                    {error || 'We could not find this product.'}
                </p>

                <a
                    href="/"
                    className="mt-7 rounded-xl bg-violet-600 px-6 py-3 font-bold hover:bg-violet-500"
                >
                    Return to FitMarket
                </a>
            </div>
        );
    }

    const compatibleBrands = [
        ...new Set(compatibleDevices.map((device) => device.brand)),
    ];

    return (
        <>
            <Head title={`${product.name} | FitMarket`} />

            <div className="min-h-screen bg-[#0b0b13] text-white">
                {/* Navigation */}
                <header className="border-b border-white/10 bg-[#0b0b13]">
                    <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-8">
                        <a href="/" className="flex items-center gap-2">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-xl font-black">
                                F
                            </span>

                            <span className="text-xl font-black">
                                FIT
                                <span className="text-violet-400">
                                    MARKET
                                </span>
                            </span>
                        </a>

                        <nav className="flex items-center gap-5 text-sm text-gray-400">
                            <a href="/" className="hover:text-white">
                                Home
                            </a>

                            <a href="/#store" className="hover:text-white">
                                Store
                            </a>

                            <a
                                href="/cart"
                                className="font-bold text-violet-300 hover:text-violet-200"
                            >
                                Cart
                            </a>

                            <a href="/login" className="hover:text-white">
                                Log in
                            </a>
                        </nav>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-5 py-10 lg:px-8">
                    {/* Breadcrumb */}
                    <div className="mb-9 text-sm text-gray-500">
                        <a href="/" className="hover:text-white">
                            Home
                        </a>

                        <span className="mx-2">/</span>

                        <a href="/#store" className="hover:text-white">
                            Store
                        </a>

                        <span className="mx-2">/</span>

                        <span className="text-violet-400">
                            {product.category}
                        </span>
                    </div>

                    {/* Product overview */}
                    <section className="grid gap-10 lg:grid-cols-2">
                        {/* Product artwork */}
                        <div className="overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-violet-700/40 to-blue-950/60 p-10">
                            <div className="flex min-h-72 flex-col items-center justify-center text-center">
                                <span className="text-9xl">
                                    {getCategoryEmoji(product.category)}
                                </span>

                                <span className="mt-8 rounded-full border border-white/20 bg-black/20 px-4 py-2 text-xs font-bold tracking-wider text-violet-200">
                                    {product.category.toUpperCase()}
                                </span>

                                <p className="mt-4 text-sm text-gray-300">
                                    Digital fitness product
                                </p>
                            </div>
                        </div>

                        {/* Product information */}
                        <div className="flex flex-col justify-center">
                            <div className="mb-4 flex flex-wrap gap-2">
                                <span className="rounded-full bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-300">
                                    FITMARKET
                                </span>

                                <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-bold text-green-400">
                                    DIGITAL PRODUCT
                                </span>
                            </div>

                            <h1 className="text-4xl font-black leading-tight md:text-5xl">
                                {product.name}
                            </h1>

                            <p className="mt-5 leading-8 text-gray-400">
                                {product.description}
                            </p>

                            {product.short_description && (
                                <p className="mt-4 text-sm text-gray-500">
                                    {product.short_description}
                                </p>
                            )}

                            <div className="mt-8 grid grid-cols-2 gap-4">
                                <div className="rounded-xl border border-white/10 bg-[#171625] p-4">
                                    <p className="text-xs text-gray-500">
                                        Starting from
                                    </p>

                                    <p className="mt-1 text-3xl font-black text-violet-300">
                                        {product.starting_price !== null
                                            ? formatPrice(
                                                  product.starting_price,
                                                  'EUR',
                                              )
                                            : 'Unavailable'}
                                    </p>
                                </div>

                                <div className="rounded-xl border border-white/10 bg-[#171625] p-4">
                                    <p className="text-xs text-gray-500">
                                        Seller offers
                                    </p>

                                    <p className="mt-1 text-3xl font-black">
                                        {product.offers.length}
                                    </p>
                                </div>
                            </div>

                            <a
                                href="#seller-comparison"
                                className="mt-7 inline-flex justify-center rounded-xl bg-violet-600 px-7 py-4 font-bold transition hover:bg-violet-500"
                            >
                                Compare seller offers {'\u2193'}
                            </a>
                        </div>
                    </section>

                    {/* Seller comparison */}
                    <section id="seller-comparison" className="mt-20">
                        <div className="mb-7">
                            <p className="text-sm font-bold uppercase tracking-widest text-violet-400">
                                MARKETPLACE OFFERS
                            </p>

                            <h2 className="mt-2 text-3xl font-black">
                                Compare sellers
                            </h2>

                            <p className="mt-2 text-sm text-gray-400">
                                Compare available demonstration offers before
                                selecting a seller.
                            </p>
                        </div>

                        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#151420]">
                            {/* Table header */}
                            <div className="hidden grid-cols-4 border-b border-white/10 bg-white/5 px-6 py-4 text-xs font-bold uppercase tracking-wider text-gray-500 md:grid">
                                <span>Seller</span>
                                <span>Rating</span>
                                <span>Availability</span>
                                <span>Price</span>
                            </div>

                            {product.offers.map((offer, index) => {
                                const selected =
                                    offer.id === selectedOfferId;

                                const cheapest = index === 0;

                                return (
                                    <button
                                        type="button"
                                        key={offer.id}
                                        onClick={() => {
                                            setSelectedOfferId(offer.id);
                                            setCartMessage('');
                                        }}
                                        disabled={offer.stock <= 0}
                                        className={`grid w-full gap-3 border-b border-white/10 px-6 py-5 text-left transition last:border-b-0 md:grid-cols-4 md:items-center ${
                                            selected
                                                ? 'bg-violet-600/15 ring-1 ring-inset ring-violet-500'
                                                : 'hover:bg-white/5'
                                        } disabled:cursor-not-allowed disabled:opacity-50`}
                                    >
                                        <div>
                                            <p className="font-bold">
                                                {offer.seller.name}
                                            </p>

                                            <div className="mt-1 flex flex-wrap gap-2">
                                                {cheapest && (
                                                    <span className="text-[10px] font-bold text-green-400">
                                                        LOWEST PRICE
                                                    </span>
                                                )}

                                                {selected && (
                                                    <span className="text-[10px] font-bold text-violet-300">
                                                        SELECTED
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <span className="text-sm text-yellow-400">
                                                {'\u2605'}{' '}
                                                {Number(
                                                    offer.seller.rating,
                                                ).toFixed(1)}
                                            </span>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {offer.seller.review_count}{' '}
                                                sample reviews
                                            </p>
                                        </div>

                                        <div>
                                            <span
                                                className={`text-sm ${
                                                    offer.stock > 0
                                                        ? 'text-green-400'
                                                        : 'text-red-400'
                                                }`}
                                            >
                                                {offer.stock > 0
                                                    ? 'Available'
                                                    : 'Out of stock'}
                                            </span>

                                            <p className="mt-1 text-xs text-gray-500">
                                                {offer.delivery_type ===
                                                'instant'
                                                    ? 'Instant delivery'
                                                    : offer.delivery_type}
                                            </p>
                                        </div>

                                        <div className="flex items-center justify-between gap-3">
                                            <span className="text-xl font-black">
                                                {formatPrice(
                                                    offer.price,
                                                    offer.currency,
                                                )}
                                            </span>

                                            <span
                                                className={`rounded-lg px-3 py-2 text-xs font-bold ${
                                                    selected
                                                        ? 'bg-violet-600 text-white'
                                                        : 'bg-white/10 text-gray-300'
                                                }`}
                                            >
                                                {selected
                                                    ? 'Selected'
                                                    : 'Select'}
                                            </span>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Selected offer and add to cart */}
                        {selectedOffer && (
                            <div className="mt-6 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-6">
                                <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
                                    Your selected offer
                                </p>

                                <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <p className="text-lg font-bold">
                                            {selectedOffer.seller.name}
                                        </p>

                                        <p className="mt-1 text-sm text-gray-400">
                                            {formatPrice(
                                                selectedOffer.price,
                                                selectedOffer.currency,
                                            )}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            {selectedOffer.stock} available
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            onClick={addToCart}
                                            disabled={
                                                selectedOffer.stock <= 0
                                            }
                                            className="rounded-xl bg-violet-600 px-6 py-3 font-bold transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Add to Cart
                                        </button>

                                        <a
                                            href="/cart"
                                            className="rounded-xl border border-white/20 px-6 py-3 font-bold transition hover:bg-white/10"
                                        >
                                            View Cart
                                        </a>
                                    </div>
                                </div>

                                {cartMessage && (
                                    <div
                                        className={`mt-5 rounded-xl border p-4 text-sm ${
                                            cartMessage.includes(
                                                'successfully',
                                            )
                                                ? 'border-green-500/30 bg-green-500/10 text-green-300'
                                                : 'border-yellow-500/30 bg-yellow-500/10 text-yellow-200'
                                        }`}
                                    >
                                        {cartMessage}

                                        {cartMessage.includes(
                                            'successfully',
                                        ) && (
                                            <a
                                                href="/cart"
                                                className="ml-2 font-bold underline"
                                            >
                                                Go to cart
                                            </a>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </section>

                    {/* Device compatibility */}
                    <section className="mt-20">
                        <div className="mb-7">
                            <p className="text-sm font-bold uppercase tracking-widest text-violet-400">
                                SMART DEVICE COMPATIBILITY
                            </p>

                            <h2 className="mt-2 text-3xl font-black">
                                Supported devices
                            </h2>

                            <p className="mt-2 text-sm text-gray-400">
                                Device models listed in this product's
                                compatibility records.
                            </p>
                        </div>

                        {compatibleDevices.length > 0 ? (
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {compatibleDevices.map((device) => (
                                    <div
                                        key={`${device.brand}-${device.model}`}
                                        className="rounded-xl border border-white/10 bg-[#171625] p-5"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-3xl">
                                                {'\u231A'}
                                            </span>

                                            <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-bold text-green-400">
                                                Listed compatible
                                            </span>
                                        </div>

                                        <h3 className="mt-4 text-lg font-bold">
                                            {device.model}
                                        </h3>

                                        <p className="mt-1 text-sm text-gray-400">
                                            {device.brand}
                                        </p>

                                        {device.operating_system && (
                                            <p className="mt-2 text-xs text-gray-500">
                                                {device.operating_system}
                                            </p>
                                        )}

                                        {device.notes && (
                                            <p className="mt-3 text-xs leading-5 text-gray-400">
                                                {device.notes}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="rounded-xl border border-white/10 bg-[#171625] p-5 text-gray-400">
                                No device compatibility information is
                                currently available.
                            </p>
                        )}

                        <div className="mt-5 rounded-xl border border-yellow-500/20 bg-yellow-500/5 p-4 text-sm leading-6 text-yellow-200/80">
                            Compatibility information is fictional
                            demonstration data. It has not been independently
                            verified by device manufacturers. A device not
                            listed here should be treated as unverified, not
                            automatically incompatible.
                        </div>

                        <p className="mt-4 text-xs text-gray-500">
                            Compatible brands:{' '}
                            {compatibleBrands.join(', ') || 'Not specified'}
                        </p>
                    </section>

                    {/* Footer */}
                    <footer className="mt-20 border-t border-white/10 py-8">
                        <a
                            href="/"
                            className="text-sm font-bold text-violet-400 hover:text-violet-300"
                        >
                            {'\u2190'} Back to FitMarket
                        </a>

                        <p className="mt-5 text-xs text-gray-500">
                            {'\u00A9'} 2026 FitMarket. Demonstration
                            marketplace project.
                        </p>
                    </footer>
                </main>
            </div>
        </>
    );
}