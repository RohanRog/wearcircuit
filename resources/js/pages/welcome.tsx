import { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login, register } from '@/routes';

type Offer = {
    id: number;
    price: number;
    currency: string;
    stock: number;
    delivery_type: string;
    seller: { id: number; name: string; rating: number; review_count: number };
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
    image_url: string | null;
    is_featured: boolean;
    is_trending: boolean;
    is_new: boolean;
    popularity: number;
    starting_price: number | null;
    offers?: Offer[];
    compatibilities?: Compatibility[];
};

type Banner = {
    id: number;
    title: string;
    subtitle: string | null;
    image_url: string | null;
    button_text: string | null;
    button_url: string | null;
};

type ApiList<T> = {
    data: T[];
    meta?: {
        count: number;
        search?: string | null;
        sort?: string;
    };
};

const categories = [
    { name: 'All', emoji: '\u2726' },
    { name: 'Running', emoji: '\u{1F3C3}' },
    { name: 'Workout', emoji: '\u{1F4AA}' },
    { name: 'Smartwatch', emoji: '\u231A' },
    { name: 'Fitness Apps', emoji: '\u{1F4F1}' },
];

const deviceBrands = [
    'Amazfit',
    'Garmin',
    'Huawei',
    'Xiaomi',
    'Apple',
];

const gradients: Record<string, string> = {
    Running: 'from-violet-600 to-indigo-950',
    Workout: 'from-orange-500 to-rose-950',
    Smartwatch: 'from-cyan-500 to-blue-950',
    'Fitness Apps': 'from-blue-500 to-indigo-950',
};

function emojiFor(category: string): string {
    const values: Record<string, string> = {
        Running: '\u{1F3C3}',
        Workout: '\u{1F4AA}',
        Smartwatch: '\u231A',
        'Fitness Apps': '\u{1F4CA}',
    };

    return values[category] ?? '\u2726';
}

function badgeFor(product: Product): string {
    if (product.is_featured) return 'FEATURED';
    if (product.is_new) return 'NEW ARRIVAL';
    if (product.is_trending) return 'TRENDING';

    return 'FITMARKET';
}

function priceFor(price: number | null): string {
    if (price === null || price === undefined) {
        return 'Unavailable';
    }

    return new Intl.NumberFormat('en-IE', {
        style: 'currency',
        currency: 'EUR',
    }).format(Number(price));
}

async function getJson<T>(
    url: string,
    signal: AbortSignal,
): Promise<T> {
    const response = await fetch(url, {
        headers: {
            Accept: 'application/json',
        },
        signal,
    });

    if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
    }

    return response.json() as Promise<T>;
}

/* Product card */

function ProductCard({ product }: { product: Product }) {
    const brands = [
        ...new Set(
            (product.compatibilities ?? [])
                .filter((device) => device.is_compatible)
                .map((device) => device.brand),
        ),
    ];

    return (
        <article className="group overflow-hidden rounded-2xl border border-white/10 bg-[#151420] transition hover:-translate-y-1 hover:border-violet-500/50">

            <div className={`relative flex h-48 items-center justify-center bg-gradient-to-br ${gradients[product.category] ?? 'from-purple-600 to-indigo-950'}`}>

                <span className="text-8xl transition group-hover:scale-110">
                    {emojiFor(product.category)}
                </span>

                <span className="absolute left-4 top-4 rounded-full border border-white/20 bg-black/30 px-3 py-1 text-[10px] font-black tracking-wider">
                    {badgeFor(product)}
                </span>

            </div>

            <div className="p-6">

                <p className="text-xs font-bold uppercase tracking-wider text-violet-400">
                    {product.category}
                </p>

                <h3 className="mt-2 text-xl font-bold">
                    {product.name}
                </h3>

                <p className="mt-3 min-h-12 text-sm leading-6 text-gray-400">
                    {product.short_description ?? product.description}
                </p>

                <div className="mt-4 flex min-h-7 flex-wrap gap-2">

                    {brands.slice(0, 3).map((brand) => (
                        <span
                            key={brand}
                            className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-gray-300"
                        >
                            {brand}
                        </span>
                    ))}

                    {brands.length === 0 && (
                        <span className="text-xs text-gray-500">
                            Compatibility unverified
                        </span>
                    )}

                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-5">

                    <div>
                        <p className="text-xs text-gray-500">
                            From
                        </p>

                        <p className="text-2xl font-black">
                            {priceFor(product.starting_price)}
                        </p>

                        <p className="mt-1 text-[11px] text-gray-500">
                            {product.offers
                                ? `${product.offers.length} seller offers`
                                : 'Marketplace product'}
                        </p>
                    </div>

                    <a
                        href={`/products/${product.slug}`}
                        className="rounded-xl bg-violet-600 px-4 py-3 text-sm font-bold transition hover:bg-violet-500"
                    >
                        Explore {'\u2192'}
                    </a>

                </div>
            </div>
        </article>
    );
}

/* Homepage product sections */

function ProductSection({
    title,
    subtitle,
    items,
}: {
    title: string;
    subtitle: string;
    items: Product[];
}) {
    if (items.length === 0) return null;

    return (
        <section className="border-t border-white/5 bg-[#11111d] py-14">

            <div className="mx-auto max-w-7xl px-5 lg:px-8">

                <div className="mb-7">

                    <p className="text-sm font-bold uppercase tracking-widest text-violet-400">
                        FITMARKET SELECTION
                    </p>

                    <h2 className="mt-2 text-3xl font-black">
                        {title}
                    </h2>

                    <p className="mt-2 text-sm text-gray-400">
                        {subtitle}
                    </p>

                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

                    {items.slice(0, 4).map((product) => (
                        <a
                            key={product.id}
                            href={`/products/${product.slug}`}
                            className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#191827] p-4 transition hover:border-violet-500/50"
                        >

                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-violet-600/20 text-3xl">
                                {emojiFor(product.category)}
                            </div>

                            <div className="min-w-0">

                                <p className="truncate text-sm font-bold">
                                    {product.name}
                                </p>

                                <p className="mt-1 text-xs text-gray-400">
                                    From {priceFor(product.starting_price)}
                                </p>

                            </div>

                        </a>
                    ))}

                </div>
            </div>
        </section>
    );
}

/* Main homepage */

export default function Welcome() {
    const { auth } = usePage().props;

    const [products, setProducts] = useState<Product[]>([]);
    const [banners, setBanners] = useState<Banner[]>([]);
    const [trending, setTrending] = useState<Product[]>([]);
    const [deals, setDeals] = useState<Product[]>([]);
    const [newProducts, setNewProducts] = useState<Product[]>([]);

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [brand, setBrand] = useState('');
    const [sort, setSort] = useState('popular');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    /*
     * Load each homepage section
     * from its own Laravel API endpoint.
     */

    useEffect(() => {
        const controller = new AbortController();

        async function loadSections() {
            const results = await Promise.allSettled([
                getJson<ApiList<Banner>>(
                    '/api/home/banners',
                    controller.signal,
                ),

                getJson<ApiList<Product>>(
                    '/api/home/trending',
                    controller.signal,
                ),

                getJson<ApiList<Product>>(
                    '/api/home/deals',
                    controller.signal,
                ),

                getJson<ApiList<Product>>(
                    '/api/home/new-products',
                    controller.signal,
                ),
            ]);

            if (controller.signal.aborted) return;

            if (results[0].status === 'fulfilled') {
                setBanners(results[0].value.data);
            }

            if (results[1].status === 'fulfilled') {
                setTrending(results[1].value.data);
            }

            if (results[2].status === 'fulfilled') {
                setDeals(results[2].value.data);
            }

            if (results[3].status === 'fulfilled') {
                setNewProducts(results[3].value.data);
            }
        }

        loadSections().catch((err) => {
            console.error('Homepage API error:', err);
        });

        return () => controller.abort();
    }, []);

    /*
     * Load products whenever the customer
     * changes search, filters or sorting.
     */

    useEffect(() => {
        const controller = new AbortController();

        const timer = window.setTimeout(async () => {
            try {
                setLoading(true);
                setError('');

                const params = new URLSearchParams();

                if (search.trim()) {
                    params.set('search', search.trim());
                }

                if (category !== 'All') {
                    params.set('category', category);
                }

                if (brand) {
                    params.set('device_brand', brand);
                }

                params.set('sort', sort);

                const result = await getJson<ApiList<Product>>(
                    `/api/products?${params.toString()}`,
                    controller.signal,
                );

                setProducts(result.data);

            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(
                        'Unable to load products. Please try again.',
                    );

                    console.error('Product API error:', err);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }, 250);

        return () => {
            window.clearTimeout(timer);
            controller.abort();
        };
    }, [search, category, brand, sort]);

    const hero = banners[0];

    return (
        <>
            <Head title="FitMarket | Fitness & Wearable Marketplace" />

            <div className="min-h-screen bg-[#0b0b13] text-white">

                {/* Navigation */}

                <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0b0b13]/95 backdrop-blur-xl">

                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 lg:px-8">

                        {/* Logo */}

                        <a href="/" className="flex items-center gap-2">

                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 text-xl font-black">
                                F
                            </span>

                            <span className="text-xl font-black tracking-tight">
                                FIT<span className="text-violet-400">MARKET</span>
                            </span>

                        </a>

                        {/* Main navigation */}

                        <nav className="hidden items-center gap-7 text-sm text-gray-400 md:flex">

                            <a href="/" className="text-white">
                                Home
                            </a>

                            <a href="#store" className="transition hover:text-white">
                                Explore Store
                            </a>

                            <a href="#categories" className="transition hover:text-white">
                                Categories
                            </a>

                            <a href="#compatibility" className="transition hover:text-white">
                                Device Compatibility
                            </a>

                            <Link
                                href="/cart"
                                className="transition hover:text-white"
                            >
                                Cart
                            </Link>

                        </nav>

                        {/* Account navigation */}

                        <div className="flex items-center gap-2 text-sm sm:gap-3">

                            {auth.user ? (
                                <>
                                    <Link
                                        href="/orders"
                                        className="rounded-xl px-2 py-2.5 text-gray-300 transition hover:text-white sm:px-3"
                                    >
                                        <span className="hidden sm:inline">
                                            My Orders
                                        </span>
                                        <span className="sm:hidden">
                                            Orders
                                        </span>
                                    </Link>

                                    <Link
                                        href="/cart"
                                        className="rounded-xl px-2 py-2.5 text-gray-300 transition hover:text-white md:hidden"
                                    >
                                        Cart
                                    </Link>

                                    <Link
                                        href={dashboard()}
                                        className="rounded-xl bg-violet-600 px-3 py-2.5 font-semibold hover:bg-violet-500 sm:px-4"
                                    >
                                        Dashboard
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href="/cart"
                                        className="rounded-xl px-2 py-2.5 text-gray-300 transition hover:text-white md:hidden"
                                    >
                                        Cart
                                    </Link>

                                    <Link
                                        href={login()}
                                        className="hidden rounded-xl px-3 py-2.5 text-gray-300 hover:text-white sm:block"
                                    >
                                        Log in
                                    </Link>

                                    <Link
                                        href={register()}
                                        className="rounded-xl bg-violet-600 px-3 py-2.5 font-semibold hover:bg-violet-500 sm:px-4"
                                    >
                                        Sign up
                                    </Link>
                                </>
                            )}

                        </div>

                    </div>
                </header>

                <main>

                    {/* Hero banner */}

                    <section className="relative overflow-hidden">

                        <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-violet-700/20 blur-[120px]" />

                        <div className="absolute -right-32 bottom-0 h-96 w-96 rounded-full bg-blue-600/20 blur-[120px]" />

                        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">

                            <div>

                                <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-xs font-bold tracking-wider text-violet-300">

                                    <span className="h-2 w-2 rounded-full bg-green-400" />

                                    DIGITAL FITNESS MARKETPLACE

                                </div>

                                <h1 className="max-w-2xl text-5xl font-black leading-tight tracking-tight md:text-6xl">

                                    {hero?.title ?? 'Train smarter. Find your perfect fit.'}

                                </h1>

                                <p className="mt-7 max-w-xl text-lg leading-8 text-gray-400">

                                    {hero?.subtitle ?? 'Discover fitness programmes, smartwatch content and digital training products.'}

                                </p>

                                <div className="mt-9 flex flex-wrap gap-4">

                                    <a
                                        href={hero?.button_url ?? '#store'}
                                        className="rounded-xl bg-violet-600 px-7 py-4 font-bold shadow-lg transition hover:-translate-y-1 hover:bg-violet-500"
                                    >
                                        {hero?.button_text ?? 'Explore products'} {'\u2192'}
                                    </a>

                                    <a
                                        href="#compatibility"
                                        className="rounded-xl border border-white/15 px-7 py-4 font-semibold text-gray-200 transition hover:bg-white/5"
                                    >
                                        Check Compatibility
                                    </a>

                                </div>

                                <div className="mt-12 flex flex-wrap gap-8 text-sm">

                                    <div>
                                        <p className="text-2xl font-black">20+</p>
                                        <p className="mt-1 text-gray-500">Demo products</p>
                                    </div>

                                    <div>
                                        <p className="text-2xl font-black">5</p>
                                        <p className="mt-1 text-gray-500">Device brands</p>
                                    </div>

                                    <div>
                                        <p className="text-2xl font-black">100%</p>
                                        <p className="mt-1 text-gray-500">Digital products</p>
                                    </div>

                                </div>

                            </div>

                            {/* Smart device feature card */}

                            <div className="relative">

                                <div className="absolute -inset-4 rounded-[35px] bg-gradient-to-br from-violet-600/20 to-cyan-500/10 blur-2xl" />

                                <div className="relative rounded-3xl border border-white/10 bg-[#171625] p-7 shadow-2xl md:p-9">

                                    <div className="flex items-center justify-between">

                                        <span className="text-sm font-bold text-violet-300">
                                            FEATURED EXPERIENCE
                                        </span>

                                        <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-bold text-green-400">
                                            SMART MATCH
                                        </span>

                                    </div>

                                    <div className="my-9 flex items-center justify-center">

                                        <div className="flex h-44 w-44 items-center justify-center rounded-full border border-violet-400/30 bg-gradient-to-br from-violet-700/40 to-blue-900/40 shadow-[0_0_70px_rgba(139,92,246,0.2)]">

                                            <span className="text-8xl">
                                                {'\u231A'}
                                            </span>

                                        </div>

                                    </div>

                                    <h2 className="text-2xl font-black">
                                        Smart Device Compatibility
                                    </h2>

                                    <p className="mt-2 text-sm leading-6 text-gray-400">
                                        Discover digital products that match your wearable device and preferences.
                                    </p>

                                    <div className="mt-6 grid grid-cols-2 gap-3">

                                        {deviceBrands.slice(0, 4).map((deviceBrand) => (

                                            <div
                                                key={deviceBrand}
                                                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-sm"
                                            >

                                                <span className="text-green-400">
                                                    {'\u2713'}
                                                </span>

                                                {deviceBrand}

                                            </div>

                                        ))}

                                    </div>

                                    <div className="mt-6 rounded-xl bg-violet-600/15 p-4 text-sm text-violet-200">
                                        Find products designed for your device.
                                    </div>

                                </div>

                            </div>

                        </div>

                    </section>

                    {/* Categories */}

                    <section id="categories" className="border-y border-white/5 bg-[#11111d]">

                        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">

                            <div className="mb-8">

                                <p className="text-sm font-bold uppercase tracking-widest text-violet-400">
                                    Browse by interest
                                </p>

                                <h2 className="mt-2 text-3xl font-black">
                                    Explore categories
                                </h2>

                            </div>

                            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">

                                {categories.slice(1).map((item) => (

                                    <button
                                        key={item.name}
                                        type="button"
                                        onClick={() => {
                                            setCategory(item.name);

                                            document.getElementById('store')?.scrollIntoView({
                                                behavior: 'smooth',
                                            });
                                        }}
                                        className="group rounded-2xl border border-white/10 bg-[#191827] p-6 text-left transition hover:-translate-y-1 hover:border-violet-500/60 hover:bg-violet-600/10"
                                    >

                                        <span className="text-4xl">{item.emoji}</span>

                                        <p className="mt-5 font-bold">{item.name}</p>

                                        <p className="mt-1 text-xs text-gray-500">
                                            Explore collection {'\u2192'}
                                        </p>

                                    </button>

                                ))}

                            </div>

                        </div>

                    </section>

                    {/* Backend-driven homepage sections */}

                    <ProductSection
                        title="Trending Programs"
                        subtitle="Popular products from our marketplace."
                        items={trending}
                    />

                    <ProductSection
                        title="Weekly Deals"
                        subtitle="Compare available seller prices."
                        items={deals}
                    />

                    <ProductSection
                        title="New Arrivals"
                        subtitle="Recently added digital fitness products."
                        items={newProducts}
                    />

                    {/* Product catalogue */}

                    <section id="store" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">

                        <div className="mb-9">

                            <p className="text-sm font-bold uppercase tracking-widest text-violet-400">
                                DATABASE-POWERED CATALOGUE
                            </p>

                            <div className="mt-2 flex flex-wrap items-end justify-between gap-5">

                                <div>
                                    <h2 className="text-3xl font-black md:text-4xl">
                                        Explore digital products
                                    </h2>

                                    <p className="mt-2 text-gray-400">
                                        Find your next fitness upgrade.
                                    </p>
                                </div>

                                <span className="text-sm text-gray-500">
                                    {products.length} products
                                </span>

                            </div>

                        </div>

                        {/* Search */}

                        <input
                            type="search"
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search products, programmes or devices..."
                            className="mb-5 min-h-14 w-full rounded-xl border border-white/10 bg-[#171625] px-5 text-white outline-none placeholder:text-gray-500 focus:border-violet-500"
                        />

                        {/* Filters */}

                        <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

                            <select
                                value={category}
                                onChange={(event) => setCategory(event.target.value)}
                                className="rounded-xl border border-white/10 bg-[#171625] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                            >

                                {categories.map((item) => (

                                    <option key={item.name} value={item.name}>
                                        {item.name === 'All' ? 'All categories' : item.name}
                                    </option>

                                ))}

                            </select>

                            <select
                                value={brand}
                                onChange={(event) => setBrand(event.target.value)}
                                className="rounded-xl border border-white/10 bg-[#171625] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                            >

                                <option value="">All devices</option>

                                {deviceBrands.map((item) => (

                                    <option key={item} value={item}>
                                        {item}
                                    </option>

                                ))}

                            </select>

                            <select
                                value={sort}
                                onChange={(event) => setSort(event.target.value)}
                                className="rounded-xl border border-white/10 bg-[#171625] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                            >

                                <option value="popular">Most popular</option>
                                <option value="newest">Newest</option>
                                <option value="price_asc">Lowest price</option>
                                <option value="price_desc">Highest price</option>

                            </select>

                        </div>

                        {/* Results */}

                        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">

                            <p className="text-sm text-gray-400">

                                {loading
                                    ? 'Loading products...'
                                    : `${products.length} matching products`}

                            </p>

                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setCategory('All');
                                    setBrand('');
                                    setSort('popular');
                                }}
                                className="rounded-xl border border-white/10 px-5 py-3 text-sm font-semibold text-gray-300 transition hover:bg-white/5"
                            >
                                Clear filters
                            </button>

                        </div>

                        {error && (

                            <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
                                {error}
                            </div>

                        )}

                        {loading ? (

                            <div className="py-16 text-center text-gray-400">
                                Loading FitMarket products...
                            </div>

                        ) : products.length > 0 ? (

                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">

                                {products.map((product) => (

                                    <ProductCard
                                        key={product.id}
                                        product={product}
                                    />

                                ))}

                            </div>

                        ) : (

                            <div className="rounded-2xl border border-white/10 bg-[#171625] py-16 text-center">

                                <p className="text-4xl">
                                    {'\u{1F50D}'}
                                </p>

                                <h3 className="mt-4 text-xl font-bold">
                                    No products found
                                </h3>

                                <p className="mt-2 text-sm text-gray-400">
                                    Try another search or category.
                                </p>

                            </div>

                        )}

                    </section>

                    {/* Smart Device Compatibility */}

                    <section id="compatibility" className="bg-[#151324]">

                        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 lg:grid-cols-2 lg:px-8">

                            <div>

                                <p className="text-sm font-bold uppercase tracking-widest text-violet-400">
                                    OUR KEY FEATURE
                                </p>

                                <h2 className="mt-3 text-4xl font-black leading-tight">

                                    The right product.

                                    <span className="block text-violet-400">
                                        The right device.
                                    </span>

                                </h2>

                                <p className="mt-5 max-w-xl leading-8 text-gray-400">
                                    FitMarket helps customers identify digital products compatible with their preferred wearable model before purchasing.
                                </p>

                                <a
                                    href="#store"
                                    className="mt-8 inline-block rounded-xl bg-violet-600 px-7 py-4 font-bold transition hover:bg-violet-500"
                                >
                                    Discover products {'\u2192'}
                                </a>

                            </div>

                            <div className="rounded-3xl border border-white/10 bg-[#1d1b32] p-7">

                                <h3 className="text-xl font-bold">
                                    Supported device brands
                                </h3>

                                <p className="mt-2 text-sm text-gray-400">
                                    Browse products by compatible device brand.
                                </p>

                                <div className="mt-7 grid grid-cols-2 gap-4">

                                    {deviceBrands.map((item) => (

                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => {
                                                setBrand(item);

                                                document.getElementById('store')?.scrollIntoView({
                                                    behavior: 'smooth',
                                                });
                                            }}
                                            className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-left transition hover:border-violet-500/50"
                                        >

                                            <span className="text-2xl">
                                                {'\u231A'}
                                            </span>

                                            <span className="text-sm font-semibold">
                                                {item}
                                            </span>

                                        </button>

                                    ))}

                                </div>

                                <p className="mt-5 text-xs leading-5 text-gray-500">
                                    Compatibility records are fictional demonstration data and are not verified manufacturer guarantees.
                                </p>

                            </div>

                        </div>

                    </section>

                </main>

                {/* Footer */}

                <footer className="border-t border-white/10 bg-[#090910]">

                    <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 px-5 py-10 md:flex-row md:items-center lg:px-8">

                        <div>

                            <p className="text-lg font-black">
                                FIT<span className="text-violet-400">MARKET</span>
                            </p>

                            <p className="mt-2 text-xs text-gray-500">
                                Your fitness. Your technology. Your progress.
                            </p>

                        </div>

                        <p className="text-xs text-gray-500">
                            {'\u00A9'} 2026 FitMarket. Demonstration marketplace project.
                        </p>

                    </div>

                </footer>

            </div>
        </>
    );
}