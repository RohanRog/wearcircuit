import { useEffect, useMemo, useState } from 'react';
import { Head, Link } from '@inertiajs/react';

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
    }).format(Number(price));
}

function categoryLabel(category: string): string {
    return category === 'Fitness Apps' ? 'FITNESS APP' : category.toUpperCase();
}

function WatchArtwork() {
    return (
        <div className="relative flex min-h-[360px] items-center justify-center overflow-hidden rounded-[2rem] bg-[#315CFF] p-8 sm:min-h-[440px]">
            <div className="absolute -top-20 -left-16 h-64 w-64 rounded-full border-[34px] border-white/10" />
            <div className="absolute -right-14 -bottom-28 h-80 w-80 rounded-full bg-[#24C8D6]/40 blur-2xl" />
            <div className="absolute top-10 right-10 h-24 w-24 rounded-full bg-[#CEFA55] blur-2xl" />

            <div className="relative z-10 flex flex-col items-center">
                <div className="relative flex h-[255px] w-[170px] items-center justify-center rounded-[3rem] bg-[#151A32] shadow-[0_35px_80px_rgba(9,18,57,0.45)] ring-4 ring-white/20">
                    <div className="absolute -top-20 h-28 w-20 rounded-t-2xl bg-[#151A32] ring-4 ring-white/10" />
                    <div className="absolute -bottom-20 h-28 w-20 rounded-b-2xl bg-[#151A32] ring-4 ring-white/10" />

                    <div className="relative z-10 flex h-[218px] w-[145px] flex-col items-center justify-center rounded-[2.4rem] border border-white/20 bg-gradient-to-br from-[#18254E] via-[#17213E] to-[#0B1022] text-white">
                        <span className="text-[11px] font-semibold tracking-[0.3em] text-[#24C8D6]">
                            WEARCIRCUIT
                        </span>

                        <span className="mt-3 text-5xl font-black tracking-tight">
                            09:41
                        </span>

                        <div className="mt-4 flex items-center gap-2">
                            <span className="h-2 w-2 rounded-full bg-[#CEFA55]" />
                            <span className="text-xs text-white/70">
                                READY TO MOVE
                            </span>
                        </div>

                        <div className="mt-5 h-1.5 w-16 rounded-full bg-[#24C8D6]" />
                    </div>

                    <span className="absolute top-20 -right-2 h-10 w-2 rounded-r-full bg-[#29355C]" />
                </div>

                <span className="mt-28 rounded-full border border-white/30 bg-white/15 px-4 py-2 text-xs font-bold tracking-[0.18em] text-white backdrop-blur">
                    FIND YOUR DEVICE MATCH
                </span>
            </div>

            <span className="absolute bottom-7 left-7 text-xs font-semibold tracking-[0.2em] text-white/70">
                MOVE BETTER. MATCH SMARTER.
            </span>
        </div>
    );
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
                        headers: { Accept: 'application/json' },
                        signal: controller.signal,
                    },
                );

                if (response.status === 404) {
                    throw new Error('We could not find this product.');
                }

                if (!response.ok) {
                    throw new Error(
                        'Unable to load product details. Please try again.',
                    );
                }

                const result: { data: Product } = await response.json();

                setProduct(result.data);

                const firstAvailable = result.data.offers?.find(
                    (offer) => offer.stock > 0,
                );

                setSelectedOfferId(
                    firstAvailable?.id ?? result.data.offers?.[0]?.id ?? null,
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

        void loadProduct();

        return () => controller.abort();
    }, [slug]);

    const selectedOffer = product?.offers.find(
        (offer) => offer.id === selectedOfferId,
    );

    const compatibleDevices = useMemo(
        () =>
            product?.compatibilities.filter((item) => item.is_compatible) ?? [],
        [product],
    );

    const compatibleBrands = [
        ...new Set(compatibleDevices.map((device) => device.brand)),
    ];

    function addToCart() {
        if (!product || !selectedOffer) {
            setCartMessage('Choose an available seller offer first.');
            return;
        }

        if (selectedOffer.stock <= 0) {
            setCartMessage('This seller offer is currently out of stock.');
            return;
        }

        try {
            const savedCart = localStorage.getItem(CART_KEY);
            let cart: CartItem[] = [];

            if (savedCart) {
                const parsed: unknown = JSON.parse(savedCart);

                if (Array.isArray(parsed)) {
                    cart = parsed as CartItem[];
                }
            }

            const existingIndex = cart.findIndex(
                (item) => item.offer_id === selectedOffer.id,
            );

            const maxQuantity = Math.min(10, selectedOffer.stock);

            if (existingIndex >= 0) {
                const currentQuantity =
                    Number(cart[existingIndex].quantity) || 1;

                if (currentQuantity >= maxQuantity) {
                    setCartMessage(
                        `Maximum available quantity is ${maxQuantity}.`,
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
                    quantity: currentQuantity + 1,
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

            setCartMessage(`${product.name} has been added to your cart.`);
        } catch {
            setCartMessage(
                'Unable to save your cart. Please check your browser storage.',
            );
        }
    }

    if (loading) {
        return (
            <main className="flex min-h-screen items-center justify-center bg-background px-5 text-foreground">
                <Head title="Loading product | WEARCIRCUIT" />

                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#315CFF]/20 border-t-[#315CFF]" />

                    <p className="mt-4 text-sm font-semibold text-muted-foreground">
                        Preparing your product details...
                    </p>
                </div>
            </main>
        );
    }

    if (error || !product) {
        return (
            <main className="flex min-h-screen flex-col items-center justify-center bg-background px-5 text-center text-foreground">
                <Head title="Product unavailable | WEARCIRCUIT" />

                <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-primary/10 text-4xl text-primary">
                    ✦
                </span>

                <h1 className="mt-6 text-3xl font-black">
                    Product unavailable
                </h1>

                <p className="mt-3 max-w-md text-muted-foreground">
                    {error || 'We could not find this product.'}
                </p>

                <Link
                    href="/"
                    className="mt-7 rounded-xl bg-[#315CFF] px-6 py-3 font-bold text-white transition hover:bg-[#2449D8]"
                >
                    Back to WEARCIRCUIT
                </Link>
            </main>
        );
    }

    return (
        <>
            <Head title={`${product.name} | WEARCIRCUIT`} />

            <div className="min-h-screen bg-background text-foreground">
                {/* Header */}
                <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-xl">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 lg:px-8">
                        <Link href="/" className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#315CFF] text-xl font-black text-white">
                                W
                            </span>

                            <span className="text-lg font-black tracking-tight">
                                WEAR
                                <span className="text-[#315CFF]">CIRCUIT</span>
                            </span>
                        </Link>

                        <nav className="flex items-center gap-3 text-sm font-semibold sm:gap-6">
                            <Link
                                href="/"
                                className="hidden text-muted-foreground transition hover:text-[#315CFF] sm:inline"
                            >
                                Discover
                            </Link>

                            <Link
                                href="/#store"
                                className="hidden text-muted-foreground transition hover:text-[#315CFF] sm:inline"
                            >
                                Marketplace
                            </Link>

                            <Link
                                href="/orders"
                                className="hidden text-muted-foreground transition hover:text-[#315CFF] sm:inline"
                            >
                                My orders
                            </Link>

                            <Link
                                href="/cart"
                                className="rounded-xl bg-[#CEFA55] px-4 py-2.5 font-bold text-[#151A32] transition hover:bg-[#BCEB3D]"
                            >
                                Cart
                            </Link>
                        </nav>
                    </div>
                </header>

                <main className="mx-auto max-w-7xl px-5 py-8 lg:px-8 lg:py-12">
                    {/* Breadcrumb */}
                    <div className="mb-8 flex flex-wrap items-center gap-2 text-sm font-medium text-muted-foreground">
                        <Link
                            href="/"
                            className="transition hover:text-[#315CFF]"
                        >
                            Home
                        </Link>

                        <span>/</span>

                        <Link
                            href="/#store"
                            className="transition hover:text-[#315CFF]"
                        >
                            Marketplace
                        </Link>

                        <span>/</span>

                        <span className="text-[#315CFF]">
                            {product.category}
                        </span>
                    </div>

                    {/* Main product information */}
                    <section className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
                        <WatchArtwork />

                        <div className="py-3">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-primary/10 px-3 py-1.5 text-[11px] font-black tracking-[0.15em] text-primary">
                                    {categoryLabel(product.category)}
                                </span>

                                <span className="rounded-full bg-[#24C8D6]/15 px-3 py-1.5 text-[11px] font-black tracking-[0.12em] text-teal-700 dark:text-teal-300">
                                    DIGITAL PRODUCT
                                </span>
                            </div>

                            <h1 className="mt-5 text-4xl leading-[1.05] font-black tracking-tight sm:text-5xl lg:text-6xl">
                                {product.name}
                            </h1>

                            <p className="mt-5 max-w-xl text-lg leading-8 text-muted-foreground">
                                {product.description}
                            </p>

                            {product.short_description &&
                                product.short_description !==
                                    product.description && (
                                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                        {product.short_description}
                                    </p>
                                )}

                            <div className="mt-8 grid max-w-md grid-cols-2 gap-3">
                                <div className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm">
                                    <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                        Starting from
                                    </p>

                                    <p className="mt-2 text-2xl font-black text-[#315CFF]">
                                        {product.starting_price !== null
                                            ? formatPrice(
                                                  product.starting_price,
                                                  'EUR',
                                              )
                                            : 'Unavailable'}
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-sm">
                                    <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
                                        Seller offers
                                    </p>

                                    <p className="mt-2 text-2xl font-black">
                                        {product.offers.length}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-8 flex flex-wrap gap-3">
                                <a
                                    href="#seller-offers"
                                    className="rounded-xl bg-[#315CFF] px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-[#315CFF]/20 transition hover:-translate-y-0.5 hover:bg-[#2449D8]"
                                >
                                    Compare offers{' '}
                                    <span aria-hidden="true">↓</span>
                                </a>

                                <a
                                    href="#device-match"
                                    className="rounded-xl border border-border bg-card px-6 py-3.5 text-sm font-bold text-card-foreground transition hover:border-[#315CFF] hover:text-[#315CFF]"
                                >
                                    Check compatibility
                                </a>
                            </div>

                            <p className="mt-5 text-xs text-muted-foreground">
                                Marketplace sample data is provided for
                                demonstration purposes.
                            </p>
                        </div>
                    </section>

                    {/* Seller comparison */}
                    <section
                        id="seller-offers"
                        className="scroll-mt-24 py-16 lg:py-20"
                    >
                        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                            <div>
                                <p className="text-xs font-black tracking-[0.2em] text-[#315CFF]">
                                    MARKETPLACE COMPARISON
                                </p>

                                <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                                    Choose your seller
                                </h2>

                                <p className="mt-2 text-muted-foreground">
                                    Compare price, seller rating and
                                    availability before adding the offer.
                                </p>
                            </div>

                            <span className="rounded-full bg-[#CEFA55]/60 px-4 py-2 text-xs font-black text-[#34420B]">
                                {product.offers.length} OFFERS FOUND
                            </span>
                        </div>

                        <div className="grid gap-4 lg:grid-cols-3">
                            {product.offers.map((offer, index) => {
                                const selected = offer.id === selectedOfferId;
                                const cheapest = index === 0;

                                return (
                                    <button
                                        key={offer.id}
                                        type="button"
                                        onClick={() => {
                                            setSelectedOfferId(offer.id);
                                            setCartMessage('');
                                        }}
                                        disabled={offer.stock <= 0}
                                        aria-pressed={selected}
                                        className={`relative rounded-2xl border p-5 text-left shadow-sm transition hover:-translate-y-1 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50 ${
                                            selected
                                                ? 'border-[#315CFF] bg-primary/5 text-card-foreground ring-2 ring-[#315CFF]/20'
                                                : 'border-border bg-card text-card-foreground'
                                        }`}
                                    >
                                        {cheapest && (
                                            <span className="absolute -top-3 left-5 rounded-full bg-[#CEFA55] px-3 py-1 text-[10px] font-black tracking-wider text-[#34420B]">
                                                LOWEST PRICE
                                            </span>
                                        )}

                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-lg font-black">
                                                    {offer.seller.name}
                                                </p>

                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    Marketplace seller
                                                </p>
                                            </div>

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-bold ${
                                                    selected
                                                        ? 'bg-[#315CFF] text-white'
                                                        : 'bg-muted text-muted-foreground'
                                                }`}
                                            >
                                                {selected
                                                    ? 'Selected'
                                                    : 'Select'}
                                            </span>
                                        </div>

                                        <div className="mt-6 flex items-center gap-2">
                                            <span className="text-amber-500">
                                                ★
                                            </span>

                                            <span className="font-bold">
                                                {Number(
                                                    offer.seller.rating,
                                                ).toFixed(1)}
                                            </span>

                                            <span className="text-xs text-muted-foreground">
                                                ({offer.seller.review_count}{' '}
                                                sample reviews)
                                            </span>
                                        </div>

                                        <div className="mt-5 flex items-center justify-between border-t border-border pt-5">
                                            <div>
                                                <p className="text-xs font-semibold text-muted-foreground">
                                                    Offer price
                                                </p>

                                                <p className="mt-1 text-2xl font-black text-[#315CFF]">
                                                    {formatPrice(
                                                        offer.price,
                                                        offer.currency,
                                                    )}
                                                </p>
                                            </div>

                                            <div className="text-right">
                                                <p
                                                    className={`text-xs font-bold ${
                                                        offer.stock > 0
                                                            ? 'text-emerald-600 dark:text-emerald-400'
                                                            : 'text-red-600 dark:text-red-400'
                                                    }`}
                                                >
                                                    {offer.stock > 0
                                                        ? 'In stock'
                                                        : 'Out of stock'}
                                                </p>

                                                <p className="mt-1 text-xs text-muted-foreground">
                                                    {offer.stock} available
                                                </p>
                                            </div>
                                        </div>

                                        <p className="mt-4 rounded-lg bg-muted px-3 py-2 text-xs font-semibold text-muted-foreground">
                                            {offer.delivery_type === 'instant'
                                                ? 'Instant digital delivery'
                                                : offer.delivery_type}
                                        </p>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Selected seller */}
                        {selectedOffer && (
                            <div className="mt-6 rounded-3xl bg-[#151A32] p-6 text-white shadow-xl sm:p-8">
                                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                                    <div>
                                        <p className="text-xs font-black tracking-[0.18em] text-[#24C8D6]">
                                            YOUR SELECTED OFFER
                                        </p>

                                        <h3 className="mt-2 text-2xl font-black">
                                            {selectedOffer.seller.name}
                                        </h3>

                                        <p className="mt-1 text-sm text-white/60">
                                            {formatPrice(
                                                selectedOffer.price,
                                                selectedOffer.currency,
                                            )}
                                            {' · '}
                                            {selectedOffer.stock} available
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-3">
                                        <button
                                            type="button"
                                            onClick={addToCart}
                                            disabled={selectedOffer.stock <= 0}
                                            className="rounded-xl bg-[#CEFA55] px-6 py-3.5 text-sm font-black text-[#151A32] transition hover:-translate-y-0.5 hover:bg-[#BCEB3D] disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            Add to cart +
                                        </button>

                                        <Link
                                            href="/cart"
                                            className="rounded-xl border border-white/25 px-6 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
                                        >
                                            View cart
                                        </Link>
                                    </div>
                                </div>

                                {cartMessage && (
                                    <div
                                        className={`mt-5 rounded-xl px-4 py-3 text-sm font-semibold ${
                                            cartMessage.includes('added')
                                                ? 'bg-[#CEFA55]/15 text-[#E4FFA0]'
                                                : 'bg-[#FF705F]/15 text-[#FFB5AA]'
                                        }`}
                                        role="status"
                                    >
                                        {cartMessage}{' '}
                                        {cartMessage.includes('added') && (
                                            <Link
                                                href="/cart"
                                                className="underline underline-offset-2"
                                            >
                                                Open cart
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </section>

                    {/* Device compatibility */}
                    <section
                        id="device-match"
                        className="scroll-mt-24 rounded-[2rem] border border-border bg-card p-6 text-card-foreground shadow-sm sm:p-9 lg:p-10"
                    >
                        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
                            <div>
                                <p className="text-xs font-black tracking-[0.2em] text-teal-700 dark:text-teal-300">
                                    DEVICE MATCH
                                </p>

                                <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
                                    Will it work with your wearable?
                                </h2>

                                <p className="mt-3 max-w-2xl text-muted-foreground">
                                    Review the device models recorded as
                                    compatible with this product.
                                </p>
                            </div>

                            <span className="w-fit rounded-full bg-[#24C8D6]/15 px-4 py-2 text-xs font-black text-teal-700 dark:text-teal-300">
                                {compatibleDevices.length} COMPATIBLE MODELS
                                LISTED
                            </span>
                        </div>

                        {compatibleDevices.length > 0 ? (
                            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                {compatibleDevices.map((device) => (
                                    <article
                                        key={`${device.brand}-${device.model}`}
                                        className="rounded-2xl border border-border bg-muted/40 p-5 transition hover:border-[#24C8D6]"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-2xl">
                                                ⌚
                                            </span>

                                            <span className="rounded-full bg-[#CEFA55]/60 px-3 py-1 text-[10px] font-black text-[#34420B]">
                                                LISTED MATCH
                                            </span>
                                        </div>

                                        <h3 className="mt-5 text-lg font-black">
                                            {device.model}
                                        </h3>

                                        <p className="mt-1 text-sm font-semibold text-[#315CFF]">
                                            {device.brand}
                                        </p>

                                        {device.operating_system && (
                                            <p className="mt-3 text-xs text-muted-foreground">
                                                Operating system:{' '}
                                                {device.operating_system}
                                            </p>
                                        )}

                                        {device.notes && (
                                            <p className="mt-3 text-sm leading-6 text-muted-foreground">
                                                {device.notes}
                                            </p>
                                        )}
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="mt-8 rounded-2xl bg-muted p-6 text-sm text-muted-foreground">
                                No compatible device models are currently listed
                                for this product.
                            </div>
                        )}

                        <div className="mt-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm leading-6 text-amber-800 dark:text-amber-200">
                            Compatibility information is fictional demonstration
                            data and has not been independently verified by
                            device manufacturers. A device not listed here
                            should be treated as unverified, not automatically
                            incompatible.
                        </div>

                        <p className="mt-4 text-xs text-muted-foreground">
                            Compatible brands:{' '}
                            {compatibleBrands.join(', ') || 'Not specified'}
                        </p>
                    </section>

                    {/* Continue exploring */}
                    <section className="mt-14 flex flex-col items-start justify-between gap-5 rounded-3xl border border-[#24C8D6]/20 bg-[#24C8D6]/10 p-6 sm:flex-row sm:items-center sm:p-8">
                        <div>
                            <p className="text-xs font-black tracking-[0.18em] text-teal-700 dark:text-teal-300">
                                KEEP EXPLORING
                            </p>

                            <h2 className="mt-2 text-2xl font-black">
                                Find your next upgrade.
                            </h2>

                            <p className="mt-2 text-sm text-muted-foreground">
                                Discover more products selected for your active
                                life.
                            </p>
                        </div>

                        <Link
                            href="/#store"
                            className="shrink-0 rounded-xl bg-[#315CFF] px-6 py-3.5 text-sm font-bold text-white transition hover:bg-[#2449D8]"
                        >
                            Explore marketplace →
                        </Link>
                    </section>
                </main>

                {/* Footer */}
                <footer className="mt-16 border-t border-border bg-background">
                    <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-5 py-8 sm:flex-row sm:items-center lg:px-8">
                        <Link href="/" className="text-lg font-black">
                            WEAR<span className="text-[#315CFF]">CIRCUIT</span>
                        </Link>

                        <p className="text-xs text-muted-foreground">
                            Your tech. Your training. All in sync. ·
                            Demonstration marketplace
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
