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

type ApiList<T> = {
    data: T[];
    meta?: { count: number; search?: string | null; sort?: string };
};

const categories = ['All', 'Running', 'Workout', 'Smartwatch', 'Fitness Apps'];
const deviceBrands = ['Amazfit', 'Garmin', 'Huawei', 'Xiaomi', 'Apple'];

const categoryStyles: Record<
    string,
    { gradient: string; accent: string; label: string }
> = {
    Running: {
        gradient: 'from-[#315CFF] via-[#5278FF] to-[#24C8D6]',
        accent: '#315CFF',
        label: 'PERFORMANCE',
    },
    Workout: {
        gradient: 'from-[#FF705F] via-[#FF9778] to-[#FFD166]',
        accent: '#FF705F',
        label: 'TRAINING',
    },
    Smartwatch: {
        gradient: 'from-[#24AFC8] via-[#24C8D6] to-[#B2F3E9]',
        accent: '#159DB6',
        label: 'WEARABLES',
    },
    'Fitness Apps': {
        gradient: 'from-[#7761E8] via-[#A48BF7] to-[#E0D5FF]',
        accent: '#7761E8',
        label: 'DIGITAL TOOLS',
    },
};

function priceFor(price: number | null): string {
    if (price === null || price === undefined) return 'Unavailable';

    return new Intl.NumberFormat('en-IE', {
        style: 'currency',
        currency: 'EUR',
    }).format(Number(price));
}

async function getJson<T>(url: string, signal: AbortSignal): Promise<T> {
    const response = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal,
    });

    if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
    }

    return response.json() as Promise<T>;
}

function BrandMark({ compact = false }: { compact?: boolean }) {
    return (
        <span className="inline-flex items-center gap-2.5">
            <span
                className={`${
                    compact ? 'h-9 w-9 rounded-xl' : 'h-11 w-11 rounded-2xl'
                } flex items-center justify-center bg-[#315CFF] text-white shadow-lg shadow-blue-500/20`}
            >
                <svg
                    viewBox="0 0 40 40"
                    className="h-7 w-7"
                    fill="none"
                    aria-hidden="true"
                >
                    <path
                        d="M20 3.8 33.5 11.6v16L20 35.4 6.5 27.6v-16L20 3.8Z"
                        stroke="currentColor"
                        strokeWidth="2.2"
                    />
                    <path
                        d="M10.5 20h5l2.4-5.2 4.1 10.4 2.5-5.2h5"
                        stroke="#CEFA55"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </span>

            <span
                className={`${
                    compact ? 'text-lg' : 'text-xl'
                } font-extrabold tracking-[-0.06em] text-foreground`}
            >
                WEAR<span className="text-[#315CFF]">CIRCUIT</span>
            </span>
        </span>
    );
}

function WatchIllustration() {
    return (
        <svg
            viewBox="0 0 560 500"
            className="h-full w-full"
            role="img"
            aria-label="Illustration of a modern smartwatch with fitness metrics"
        >
            <defs>
                <linearGradient id="watchStrap" x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="#17203F" />
                    <stop offset="1" stopColor="#526287" />
                </linearGradient>

                <linearGradient id="watchFace" x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="#1D2D65" />
                    <stop offset="1" stopColor="#0B1736" />
                </linearGradient>

                <linearGradient id="watchGlow" x1="0" y1="0" x2="1" y2="1">
                    <stop stopColor="#24C8D6" />
                    <stop offset="1" stopColor="#CEFA55" />
                </linearGradient>

                <filter
                    id="watchShadow"
                    x="-40%"
                    y="-40%"
                    width="180%"
                    height="180%"
                >
                    <feDropShadow
                        dx="0"
                        dy="24"
                        stdDeviation="20"
                        floodColor="#192C75"
                        floodOpacity=".24"
                    />
                </filter>
            </defs>

            <circle cx="300" cy="250" r="190" fill="#315CFF" opacity=".08" />
            <circle cx="300" cy="250" r="150" fill="#24C8D6" opacity=".12" />
            <circle cx="80" cy="105" r="7" fill="#FF705F" />
            <circle cx="470" cy="355" r="10" fill="#CEFA55" />

            <path
                d="M92 310c-24-45-14-102 21-136"
                stroke="#315CFF"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="5 12"
                opacity=".5"
            />

            <g
                transform="translate(175 34) rotate(-10 120 210)"
                filter="url(#watchShadow)"
            >
                <rect
                    x="76"
                    y="0"
                    width="105"
                    height="128"
                    rx="42"
                    fill="url(#watchStrap)"
                />
                <rect
                    x="76"
                    y="335"
                    width="105"
                    height="130"
                    rx="42"
                    fill="url(#watchStrap)"
                />

                <path
                    d="M105 26h47M105 50h47M105 74h47M105 98h47M105 364h47M105 388h47M105 412h47"
                    stroke="#8290B3"
                    strokeWidth="5"
                    strokeLinecap="round"
                    opacity=".55"
                />

                <rect
                    x="35"
                    y="96"
                    width="188"
                    height="270"
                    rx="54"
                    fill="#10172E"
                    stroke="#AAB7D5"
                    strokeWidth="5"
                />

                <rect
                    x="48"
                    y="110"
                    width="162"
                    height="242"
                    rx="42"
                    fill="url(#watchFace)"
                />

                <rect
                    x="220"
                    y="190"
                    width="12"
                    height="58"
                    rx="6"
                    fill="#9DAAC7"
                />

                <text
                    x="129"
                    y="157"
                    textAnchor="middle"
                    fill="#AFC3F8"
                    fontSize="12"
                    fontWeight="700"
                    letterSpacing="2"
                >
                    SATURDAY
                </text>

                <text
                    x="129"
                    y="207"
                    textAnchor="middle"
                    fill="white"
                    fontSize="43"
                    fontWeight="700"
                >
                    09:41
                </text>

                <circle
                    cx="129"
                    cy="275"
                    r="41"
                    stroke="#52648D"
                    strokeWidth="9"
                    fill="none"
                />

                <circle
                    cx="129"
                    cy="275"
                    r="41"
                    stroke="url(#watchGlow)"
                    strokeWidth="9"
                    fill="none"
                    strokeDasharray="190 258"
                    strokeLinecap="round"
                    transform="rotate(-90 129 275)"
                />

                <text
                    x="129"
                    y="273"
                    textAnchor="middle"
                    fill="white"
                    fontSize="20"
                    fontWeight="700"
                >
                    8,642
                </text>

                <text
                    x="129"
                    y="292"
                    textAnchor="middle"
                    fill="#AFC3F8"
                    fontSize="9"
                    letterSpacing="1.2"
                >
                    STEPS
                </text>

                <path
                    d="M78 320h33M147 320h33"
                    stroke="#24C8D6"
                    strokeWidth="4"
                    strokeLinecap="round"
                />
            </g>

            {/* Heart-rate card adapts to the selected theme */}
            <g transform="translate(365 87)">
                <rect width="132" height="64" rx="18" fill="var(--card)" />
                <circle cx="25" cy="32" r="13" fill="#FFF0EC" />

                <path
                    d="M19 33h5l3-7 4 13 3-6h4"
                    stroke="#FF705F"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />

                <text
                    x="49"
                    y="27"
                    fill="var(--muted-foreground)"
                    fontSize="9"
                    fontWeight="700"
                    letterSpacing="1"
                >
                    HEART RATE
                </text>

                <text
                    x="49"
                    y="44"
                    fill="var(--foreground)"
                    fontSize="17"
                    fontWeight="800"
                >
                    72 bpm
                </text>
            </g>

            {/* Sleep card adapts to the selected theme */}
            <g transform="translate(55 377)">
                <rect width="145" height="68" rx="18" fill="var(--card)" />
                <circle cx="26" cy="34" r="13" fill="#E7FBF8" />

                <path
                    d="M20 36c3-10 9-10 12 0"
                    stroke="#159DB6"
                    strokeWidth="2.5"
                    fill="none"
                    strokeLinecap="round"
                />

                <text
                    x="50"
                    y="29"
                    fill="var(--muted-foreground)"
                    fontSize="9"
                    fontWeight="700"
                    letterSpacing="1"
                >
                    SLEEP SCORE
                </text>

                <text
                    x="50"
                    y="47"
                    fill="var(--foreground)"
                    fontSize="18"
                    fontWeight="800"
                >
                    89 / 100
                </text>
            </g>
        </svg>
    );
}

function ProductArtwork({ category }: { category: string }) {
    const style = categoryStyles[category] ?? categoryStyles['Fitness Apps'];

    return (
        <div
            className={`relative flex h-48 items-center justify-center overflow-hidden bg-gradient-to-br ${style.gradient}`}
        >
            <div className="absolute -top-10 -right-8 h-40 w-40 rounded-full border border-white/30" />
            <div className="absolute -bottom-16 -left-7 h-44 w-44 rounded-full border border-white/25" />

            <div className="absolute top-5 left-5 rounded-full border border-white/40 bg-white/15 px-3 py-1 text-[9px] font-extrabold tracking-[.18em] text-white">
                {style.label}
            </div>

            {category === 'Smartwatch' ? (
                <div className="relative flex h-32 w-24 items-center justify-center rounded-[28px] border-[7px] border-[#192341] bg-[#0F1B3A] shadow-2xl">
                    <div className="absolute -top-9 h-11 w-12 rounded-t-xl bg-[#34466E]" />
                    <div className="absolute -bottom-9 h-11 w-12 rounded-b-xl bg-[#34466E]" />

                    <div className="text-center text-white">
                        <div className="text-xl font-black">09:41</div>
                        <div className="mt-2 h-1.5 w-12 rounded-full bg-[#CEFA55]" />
                    </div>
                </div>
            ) : category === 'Running' ? (
                <svg
                    viewBox="0 0 120 100"
                    className="relative h-32 w-40"
                    fill="none"
                    aria-hidden="true"
                >
                    <path
                        d="m61 15 13 8 4 16 17 13-7 8-24-12-10-12-11 19 18 12-6 8-26-12-7-10 14-27 4-17Z"
                        fill="white"
                    />
                    <circle cx="73" cy="10" r="9" fill="#CEFA55" />
                    <path
                        d="m50 57-17 23M80 49l19 21"
                        stroke="white"
                        strokeWidth="8"
                        strokeLinecap="round"
                    />
                </svg>
            ) : category === 'Workout' ? (
                <svg
                    viewBox="0 0 120 100"
                    className="relative h-32 w-40"
                    fill="none"
                    aria-hidden="true"
                >
                    <path
                        d="M24 37v26M36 27v46M84 27v46M96 37v26M36 50h48"
                        stroke="white"
                        strokeWidth="9"
                        strokeLinecap="round"
                    />
                    <path
                        d="M36 50h48"
                        stroke="#151A32"
                        strokeWidth="4"
                        strokeLinecap="round"
                    />
                </svg>
            ) : (
                <svg
                    viewBox="0 0 120 100"
                    className="relative h-32 w-40"
                    fill="none"
                    aria-hidden="true"
                >
                    <rect
                        x="22"
                        y="18"
                        width="76"
                        height="64"
                        rx="13"
                        fill="white"
                        fillOpacity=".95"
                    />
                    <path
                        d="M35 64V51M49 64V38M63 64V45M77 64V31"
                        stroke={style.accent}
                        strokeWidth="7"
                        strokeLinecap="round"
                    />
                    <path
                        d="M34 28h20"
                        stroke="#151A32"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />
                </svg>
            )}
        </div>
    );
}

function ProductCard({ product }: { product: Product }) {
    const brands = [
        ...new Set(
            (product.compatibilities ?? [])
                .filter((device) => device.is_compatible)
                .map((device) => device.brand),
        ),
    ];

    const badge = product.is_featured
        ? 'FEATURED'
        : product.is_new
          ? 'NEW ARRIVAL'
          : product.is_trending
            ? 'TRENDING'
            : 'DISCOVER';

    return (
        <article className="group overflow-hidden rounded-[24px] border border-border bg-card text-card-foreground shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-[#315CFF]/30 hover:shadow-[0_18px_42px_rgba(49,92,255,.13)]">
            <div className="relative">
                <ProductArtwork category={product.category} />

                <span className="absolute top-4 right-4 rounded-full bg-background/95 px-3 py-1.5 text-[9px] font-extrabold tracking-widest text-foreground shadow-sm">
                    {badge}
                </span>
            </div>

            <div className="p-5">
                <p className="text-[10px] font-extrabold tracking-[.18em] text-[#315CFF] uppercase">
                    {product.category}
                </p>

                <h3 className="mt-2 text-lg font-extrabold tracking-tight text-card-foreground">
                    {product.name}
                </h3>

                <p className="mt-2 min-h-[44px] text-sm leading-6 text-muted-foreground">
                    {product.short_description ?? product.description}
                </p>

                <div className="mt-4 flex min-h-7 flex-wrap gap-1.5">
                    {brands.slice(0, 3).map((brand) => (
                        <span
                            key={brand}
                            className="rounded-full bg-muted px-2.5 py-1 text-[10px] font-semibold text-muted-foreground"
                        >
                            {brand}
                        </span>
                    ))}

                    {brands.length === 0 && (
                        <span className="text-xs text-muted-foreground">
                            Compatibility unverified
                        </span>
                    )}
                </div>

                <div className="mt-5 flex items-end justify-between border-t border-border pt-4">
                    <div>
                        <p className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">
                            Starting at
                        </p>

                        <p className="mt-1 text-2xl font-black tracking-tight text-foreground">
                            {priceFor(product.starting_price)}
                        </p>

                        <p className="mt-1 text-[10px] text-muted-foreground">
                            {product.offers
                                ? `${product.offers.length} seller offers`
                                : 'Marketplace product'}
                        </p>
                    </div>

                    <Link
                        href={`/products/${product.slug}`}
                        className="rounded-xl bg-[#315CFF] px-4 py-3 text-xs font-extrabold text-white transition hover:bg-[#2449D6]"
                    >
                        View product <span aria-hidden="true">→</span>
                    </Link>
                </div>
            </div>
        </article>
    );
}

function ProductSection({
    title,
    subtitle,
    items,
    eyebrow,
}: {
    title: string;
    subtitle: string;
    items: Product[];
    eyebrow: string;
}) {
    if (items.length === 0) return null;

    return (
        <section className="border-t border-border bg-background py-14">
            <div className="mx-auto max-w-7xl px-5 lg:px-8">
                <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <p className="text-[10px] font-extrabold tracking-[.2em] text-[#315CFF] uppercase">
                            {eyebrow}
                        </p>

                        <h2 className="mt-2 text-3xl font-black tracking-tight text-foreground">
                            {title}
                        </h2>

                        <p className="mt-2 text-sm text-muted-foreground">
                            {subtitle}
                        </p>
                    </div>

                    <a
                        href="#store"
                        className="text-sm font-bold text-[#315CFF] hover:underline"
                    >
                        Explore all products →
                    </a>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {items.slice(0, 4).map((product, index) => (
                        <Link
                            key={product.id}
                            href={`/products/${product.slug}`}
                            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition hover:border-[#B9C9FF] hover:bg-accent"
                        >
                            <div
                                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${
                                    index % 2 === 0
                                        ? 'bg-[#315CFF]/10 text-[#315CFF]'
                                        : 'bg-[#24C8D6]/15 text-teal-700 dark:text-teal-300'
                                }`}
                            >
                                <span className="text-xl font-black">
                                    {product.category === 'Running'
                                        ? 'R'
                                        : product.category === 'Workout'
                                          ? 'W'
                                          : product.category === 'Smartwatch'
                                            ? 'S'
                                            : 'A'}
                                </span>
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-sm font-extrabold text-card-foreground group-hover:text-[#315CFF]">
                                    {product.name}
                                </p>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    From {priceFor(product.starting_price)}
                                </p>

                                <p className="mt-1 text-[9px] font-bold tracking-wider text-muted-foreground uppercase">
                                    {product.category}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}

export default function Welcome() {
    const { auth } = usePage().props;

    const [products, setProducts] = useState<Product[]>([]);
    const [trending, setTrending] = useState<Product[]>([]);
    const [deals, setDeals] = useState<Product[]>([]);
    const [newProducts, setNewProducts] = useState<Product[]>([]);

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState('All');
    const [brand, setBrand] = useState('');
    const [sort, setSort] = useState('popular');

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function loadSections() {
            const results = await Promise.allSettled([
                getJson<ApiList<Product>>(
                    '/api/home/trending',
                    controller.signal,
                ),
                getJson<ApiList<Product>>('/api/home/deals', controller.signal),
                getJson<ApiList<Product>>(
                    '/api/home/new-products',
                    controller.signal,
                ),
            ]);

            if (controller.signal.aborted) return;

            if (results[0].status === 'fulfilled') {
                setTrending(results[0].value.data);
            }

            if (results[1].status === 'fulfilled') {
                setDeals(results[1].value.data);
            }

            if (results[2].status === 'fulfilled') {
                setNewProducts(results[2].value.data);
            }
        }

        loadSections().catch((err) =>
            console.error('Homepage API error:', err),
        );

        return () => controller.abort();
    }, []);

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
                    setError('We could not load products. Please try again.');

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

    return (
        <>
            <Head title="WearCircuit | Your wearable marketplace" />

            <div className="min-h-screen bg-background text-foreground">
                {/* Announcement bar keeps the dark brand treatment */}
                <div className="bg-[#151A32] px-4 py-2 text-center text-[10px] font-bold tracking-[.18em] text-white uppercase sm:text-xs">
                    Discover more. Connect better. Move smarter.
                    <span className="ml-2 text-[#CEFA55]">
                        The wearable marketplace
                    </span>
                </div>

                {/* Main navigation */}
                <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-xl">
                    <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-5 py-4 lg:px-8">
                        <Link href="/" aria-label="WearCircuit home">
                            <BrandMark />
                        </Link>

                        <nav className="hidden items-center gap-7 text-sm font-semibold text-muted-foreground md:flex">
                            <a
                                href="#store"
                                className="transition hover:text-[#315CFF]"
                            >
                                Marketplace
                            </a>

                            <a
                                href="#categories"
                                className="transition hover:text-[#315CFF]"
                            >
                                Categories
                            </a>

                            <a
                                href="#compatibility"
                                className="transition hover:text-[#315CFF]"
                            >
                                Device matching
                            </a>

                            <Link
                                href="/cart"
                                className="transition hover:text-[#315CFF]"
                            >
                                Cart
                            </Link>
                        </nav>

                        <div className="flex items-center gap-2 text-sm">
                            {auth.user ? (
                                <>
                                    <Link
                                        href="/orders"
                                        className="hidden rounded-xl px-3 py-2.5 font-bold text-muted-foreground transition hover:bg-accent hover:text-[#315CFF] sm:block"
                                    >
                                        My orders
                                    </Link>

                                    <Link
                                        href="/cart"
                                        className="rounded-xl border border-border px-3 py-2.5 font-bold text-foreground transition hover:bg-accent"
                                    >
                                        Cart
                                    </Link>

                                    <Link
                                        href={dashboard()}
                                        className="rounded-xl bg-[#315CFF] px-4 py-2.5 font-bold text-white shadow-lg shadow-blue-500/20 transition hover:bg-[#2449D6]"
                                    >
                                        Account
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Link
                                        href="/cart"
                                        className="rounded-xl px-3 py-2.5 font-bold text-muted-foreground transition hover:bg-accent"
                                    >
                                        Cart
                                    </Link>

                                    <Link
                                        href={login()}
                                        className="hidden rounded-xl px-3 py-2.5 font-bold text-muted-foreground transition hover:text-[#315CFF] sm:block"
                                    >
                                        Log in
                                    </Link>

                                    <Link
                                        href={register()}
                                        className="rounded-xl bg-[#315CFF] px-4 py-2.5 font-bold text-white shadow-lg shadow-blue-500/20 transition hover:bg-[#2449D6]"
                                    >
                                        Join free
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                <main>
                    {/* Hero */}
                    <section className="relative isolate overflow-hidden bg-background">
                        <div className="absolute -top-36 -right-32 -z-10 h-[520px] w-[520px] rounded-full bg-[#315CFF]/10 blur-3xl" />
                        <div className="absolute -bottom-40 left-1/4 -z-10 h-[420px] w-[420px] rounded-full bg-[#24C8D6]/10 blur-3xl" />

                        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-14 md:py-20 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:py-24">
                            <div className="relative z-10">
                                <div className="inline-flex items-center gap-2 rounded-full border border-[#315CFF]/25 bg-card px-4 py-2 text-[10px] font-extrabold tracking-[.18em] text-[#315CFF] uppercase shadow-sm">
                                    <span className="h-2 w-2 rounded-full bg-[#CEFA55] ring-2 ring-[#CEFA55]/30" />
                                    THE WEARABLE MARKETPLACE
                                </div>

                                <h1 className="mt-7 max-w-2xl text-5xl leading-[1.03] font-black tracking-[-.055em] text-foreground sm:text-6xl lg:text-7xl">
                                    Your tech.
                                    <br />
                                    Your training.
                                    <br />
                                    <span className="text-[#315CFF]">
                                        All in sync.
                                    </span>
                                </h1>

                                <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
                                    Discover digital fitness programmes,
                                    smartwatch content and wearable-compatible
                                    upgrades — all in one place.
                                </p>

                                <div className="mt-8 flex flex-wrap gap-3">
                                    <a
                                        href="#store"
                                        className="rounded-xl bg-[#315CFF] px-6 py-4 text-sm font-extrabold text-white shadow-xl shadow-blue-500/20 transition hover:-translate-y-0.5 hover:bg-[#2449D6]"
                                    >
                                        Explore marketplace{' '}
                                        <span aria-hidden="true">→</span>
                                    </a>

                                    <a
                                        href="#compatibility"
                                        className="rounded-xl border border-border bg-card px-6 py-4 text-sm font-extrabold text-card-foreground transition hover:border-[#315CFF] hover:text-[#315CFF]"
                                    >
                                        Find my device
                                    </a>
                                </div>

                                <div className="mt-12 flex flex-wrap gap-x-10 gap-y-5 border-t border-border pt-7">
                                    <div>
                                        <p className="text-2xl font-black tracking-tight text-foreground">
                                            20
                                            <span className="text-[#315CFF]">
                                                +
                                            </span>
                                        </p>

                                        <p className="mt-1 text-xs font-semibold text-muted-foreground">
                                            Digital products
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-2xl font-black tracking-tight text-foreground">
                                            5
                                        </p>

                                        <p className="mt-1 text-xs font-semibold text-muted-foreground">
                                            Device brands
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-2xl font-black tracking-tight text-foreground">
                                            3
                                        </p>

                                        <p className="mt-1 text-xs font-semibold text-muted-foreground">
                                            Seller offers per product
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Watch illustration */}
                            <div className="relative mx-auto w-full max-w-[560px]">
                                <div className="absolute inset-5 rounded-[42px] bg-gradient-to-br from-[#315CFF]/20 via-[#24C8D6]/20 to-[#CEFA55]/30 blur-2xl" />

                                <div className="relative overflow-hidden rounded-[34px] border border-border bg-card/75 p-3 shadow-[0_28px_80px_rgba(35,58,125,.13)] backdrop-blur">
                                    <div className="absolute top-7 left-7 z-10 rounded-full border border-border bg-background/90 px-3 py-2 text-[9px] font-extrabold tracking-[.18em] text-[#315CFF] shadow-sm">
                                        SMARTER BY DESIGN
                                    </div>

                                    <div className="h-[360px] sm:h-[430px]">
                                        <WatchIllustration />
                                    </div>

                                    <div className="relative z-10 -mt-2 flex items-center justify-between rounded-2xl bg-[#151A32] px-5 py-4 text-white">
                                        <div>
                                            <p className="text-[9px] font-bold tracking-[.18em] text-[#9EABC9] uppercase">
                                                Your connected life
                                            </p>

                                            <p className="mt-1 text-sm font-extrabold">
                                                Make every metric matter.
                                            </p>
                                        </div>

                                        <span className="rounded-xl bg-[#CEFA55] px-3 py-2 text-xs font-black text-[#151A32]">
                                            SYNCED{' '}
                                            <span aria-hidden="true">↔</span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Categories */}
                    <section
                        id="categories"
                        className="border-y border-border bg-card py-14"
                    >
                        <div className="mx-auto max-w-7xl px-5 lg:px-8">
                            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
                                <div>
                                    <p className="text-[10px] font-extrabold tracking-[.2em] text-[#315CFF] uppercase">
                                        FIND YOUR NEXT MOVE
                                    </p>

                                    <h2 className="mt-2 text-3xl font-black tracking-tight text-card-foreground">
                                        Explore categories
                                    </h2>
                                </div>

                                <p className="max-w-sm text-sm leading-6 text-muted-foreground">
                                    From training plans to wearable
                                    customisation, find digital products that
                                    fit your routine.
                                </p>
                            </div>

                            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                                {categories.slice(1).map((item, index) => (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => {
                                            setCategory(item);
                                            document
                                                .getElementById('store')
                                                ?.scrollIntoView({
                                                    behavior: 'smooth',
                                                });
                                        }}
                                        className="group relative overflow-hidden rounded-2xl border border-border bg-muted/40 p-5 text-left transition hover:-translate-y-1 hover:border-[#BFCFFF] hover:bg-accent hover:shadow-lg hover:shadow-blue-900/5 sm:p-6"
                                    >
                                        <span
                                            className={`mb-7 flex h-12 w-12 items-center justify-center rounded-2xl text-lg font-black text-white ${
                                                index === 0
                                                    ? 'bg-[#315CFF]'
                                                    : index === 1
                                                      ? 'bg-[#FF705F]'
                                                      : index === 2
                                                        ? 'bg-[#159DB6]'
                                                        : 'bg-[#7761E8]'
                                            }`}
                                        >
                                            {['01', '02', '03', '04'][index]}
                                        </span>

                                        <span className="block text-base font-extrabold text-foreground">
                                            {item}
                                        </span>

                                        <span className="mt-1 block text-xs text-muted-foreground">
                                            Browse collection{' '}
                                            <span className="text-[#315CFF]">
                                                →
                                            </span>
                                        </span>

                                        <span className="absolute -right-5 -bottom-8 h-24 w-24 rounded-full border-[14px] border-[#315CFF]/5 transition group-hover:scale-125" />
                                    </button>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* Homepage product collections */}
                    <ProductSection
                        title="Trending right now"
                        subtitle="Popular picks from across the marketplace."
                        eyebrow="COMMUNITY FAVOURITES"
                        items={trending}
                    />

                    <ProductSection
                        title="Deals worth discovering"
                        subtitle="Compare available seller prices before you choose."
                        eyebrow="SMART FINDS"
                        items={deals}
                    />

                    <ProductSection
                        title="Just landed"
                        subtitle="Fresh additions to your digital fitness toolkit."
                        eyebrow="NEW & NOTED"
                        items={newProducts}
                    />

                    {/* Marketplace catalogue */}
                    <section
                        id="store"
                        className="bg-background py-16 sm:py-20"
                    >
                        <div className="mx-auto max-w-7xl px-5 lg:px-8">
                            <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
                                <div>
                                    <p className="text-[10px] font-extrabold tracking-[.2em] text-[#315CFF] uppercase">
                                        THE WEARCIRCUIT MARKETPLACE
                                    </p>

                                    <h2 className="mt-2 text-3xl font-black tracking-tight text-foreground sm:text-4xl">
                                        Find your next upgrade.
                                    </h2>

                                    <p className="mt-2 text-sm text-muted-foreground">
                                        Explore products, compare sellers and
                                        check device compatibility.
                                    </p>
                                </div>

                                <span className="rounded-full border border-border bg-card px-4 py-2 text-xs font-extrabold text-muted-foreground shadow-sm">
                                    {products.length} products
                                </span>
                            </div>

                            {/* Search and filters */}
                            <div className="rounded-[26px] border border-border bg-card p-4 shadow-sm sm:p-5">
                                <div className="relative">
                                    <svg
                                        viewBox="0 0 24 24"
                                        className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-muted-foreground"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        aria-hidden="true"
                                    >
                                        <circle cx="11" cy="11" r="7" />
                                        <path d="m20 20-4-4" />
                                    </svg>

                                    <input
                                        type="search"
                                        value={search}
                                        onChange={(event) =>
                                            setSearch(event.target.value)
                                        }
                                        placeholder="Search products, programmes or devices..."
                                        className="min-h-14 w-full rounded-xl border border-input bg-background pr-4 pl-12 text-sm text-foreground transition outline-none placeholder:text-muted-foreground focus:border-[#315CFF] focus:ring-4 focus:ring-[#315CFF]/10"
                                    />
                                </div>

                                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto]">
                                    <select
                                        value={category}
                                        onChange={(event) =>
                                            setCategory(event.target.value)
                                        }
                                        className="rounded-xl border border-input bg-background px-4 py-3 text-sm font-semibold text-foreground outline-none focus:border-[#315CFF]"
                                    >
                                        <option value="All">
                                            All categories
                                        </option>

                                        {categories.slice(1).map((item) => (
                                            <option key={item} value={item}>
                                                {item}
                                            </option>
                                        ))}
                                    </select>

                                    <select
                                        value={brand}
                                        onChange={(event) =>
                                            setBrand(event.target.value)
                                        }
                                        className="rounded-xl border border-input bg-background px-4 py-3 text-sm font-semibold text-foreground outline-none focus:border-[#315CFF]"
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
                                        onChange={(event) =>
                                            setSort(event.target.value)
                                        }
                                        className="rounded-xl border border-input bg-background px-4 py-3 text-sm font-semibold text-foreground outline-none focus:border-[#315CFF]"
                                    >
                                        <option value="popular">
                                            Most popular
                                        </option>
                                        <option value="newest">Newest</option>
                                        <option value="price_asc">
                                            Lowest price
                                        </option>
                                        <option value="price_desc">
                                            Highest price
                                        </option>
                                    </select>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSearch('');
                                            setCategory('All');
                                            setBrand('');
                                            setSort('popular');
                                        }}
                                        className="rounded-xl border border-border px-5 py-3 text-sm font-bold text-muted-foreground transition hover:border-[#315CFF] hover:text-[#315CFF]"
                                    >
                                        Reset
                                    </button>
                                </div>
                            </div>

                            <div className="mt-7 mb-5 flex items-center justify-between">
                                <p className="text-sm font-semibold text-muted-foreground">
                                    {loading
                                        ? 'Finding your products...'
                                        : `${products.length} matching products`}
                                </p>

                                <span className="text-[10px] font-bold tracking-widest text-muted-foreground uppercase">
                                    Sorted by {sort.replace('_', ' ')}
                                </span>
                            </div>

                            {error && (
                                <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-700 dark:text-red-300">
                                    {error}
                                </div>
                            )}

                            {loading ? (
                                <div className="rounded-2xl border border-border bg-card py-16 text-center text-sm font-semibold text-muted-foreground">
                                    Loading the marketplace...
                                </div>
                            ) : products.length > 0 ? (
                                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                    {products.map((product) => (
                                        <ProductCard
                                            key={product.id}
                                            product={product}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-border bg-card py-16 text-center">
                                    <p className="text-lg font-extrabold text-foreground">
                                        No matches just yet
                                    </p>

                                    <p className="mt-2 text-sm text-muted-foreground">
                                        Try another search or reset your
                                        filters.
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Device compatibility feature retains its dark branding */}
                    <section
                        id="compatibility"
                        className="relative overflow-hidden bg-[#151A32] py-16 text-white sm:py-20"
                    >
                        <div className="absolute -top-28 -right-24 h-96 w-96 rounded-full bg-[#315CFF]/30 blur-3xl" />
                        <div className="absolute -bottom-36 left-1/3 h-96 w-96 rounded-full bg-[#24C8D6]/15 blur-3xl" />

                        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-[.9fr_1.1fr] lg:px-8">
                            <div>
                                <p className="text-[10px] font-extrabold tracking-[.22em] text-[#CEFA55] uppercase">
                                    THE WEARCIRCUIT DIFFERENCE
                                </p>

                                <h2 className="mt-4 text-4xl leading-tight font-black tracking-tight sm:text-5xl">
                                    Your device deserves the{' '}
                                    <span className="text-[#24C8D6]">
                                        right match.
                                    </span>
                                </h2>

                                <p className="mt-5 max-w-lg text-sm leading-7 text-[#B1BAD1]">
                                    Check compatibility by wearable brand and
                                    model before choosing a digital product.
                                    Less guesswork. Better-informed choices.
                                </p>

                                <a
                                    href="#store"
                                    className="mt-8 inline-flex rounded-xl bg-[#CEFA55] px-6 py-4 text-sm font-extrabold text-[#151A32] transition hover:bg-[#DFFF86]"
                                >
                                    Explore compatible picks →
                                </a>
                            </div>

                            <div className="rounded-[28px] border border-white/10 bg-white/[.06] p-6 backdrop-blur sm:p-8">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="text-[10px] font-extrabold tracking-[.2em] text-[#24C8D6] uppercase">
                                            DEVICE DISCOVERY
                                        </p>

                                        <h3 className="mt-2 text-xl font-extrabold">
                                            Choose your ecosystem
                                        </h3>
                                    </div>

                                    <span className="rounded-full bg-[#CEFA55]/10 px-3 py-1.5 text-[9px] font-extrabold tracking-wider text-[#CEFA55]">
                                        5 BRANDS
                                    </span>
                                </div>

                                <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {deviceBrands.map((item, index) => (
                                        <button
                                            key={item}
                                            type="button"
                                            onClick={() => {
                                                setBrand(item);

                                                document
                                                    .getElementById('store')
                                                    ?.scrollIntoView({
                                                        behavior: 'smooth',
                                                    });
                                            }}
                                            className="rounded-2xl border border-white/10 bg-white/[.06] p-4 text-left transition hover:border-[#24C8D6]/60 hover:bg-white/10"
                                        >
                                            <span
                                                className={`mb-4 flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black ${
                                                    index % 2 === 0
                                                        ? 'bg-[#315CFF] text-white'
                                                        : 'bg-[#24C8D6] text-[#151A32]'
                                                }`}
                                            >
                                                {item.slice(0, 1)}
                                            </span>

                                            <span className="text-sm font-bold">
                                                {item}
                                            </span>

                                            <span className="mt-1 block text-[10px] text-[#AAB6D2]">
                                                Browse matches →
                                            </span>
                                        </button>
                                    ))}
                                </div>

                                <p className="mt-5 text-[10px] leading-5 text-[#8F9AB8]">
                                    Compatibility records are fictional
                                    demonstration data and are not manufacturer
                                    guarantees.
                                </p>
                            </div>
                        </div>
                    </section>
                </main>

                {/* Footer */}
                <footer className="border-t border-border bg-card">
                    <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-5 py-10 sm:flex-row sm:items-center lg:px-8">
                        <div>
                            <BrandMark compact />

                            <p className="mt-3 text-xs text-muted-foreground">
                                Your tech. Your training. All in sync.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-5 text-xs font-semibold text-muted-foreground">
                            <a
                                href="#store"
                                className="transition hover:text-[#315CFF]"
                            >
                                Marketplace
                            </a>

                            <a
                                href="#compatibility"
                                className="transition hover:text-[#315CFF]"
                            >
                                Device matching
                            </a>

                            <Link
                                href="/cart"
                                className="transition hover:text-[#315CFF]"
                            >
                                Cart
                            </Link>

                            {auth.user && (
                                <Link
                                    href="/orders"
                                    className="transition hover:text-[#315CFF]"
                                >
                                    My orders
                                </Link>
                            )}
                        </div>

                        <p className="text-[10px] text-muted-foreground">
                            © {new Date().getFullYear()} WearCircuit.
                            Demonstration marketplace.
                        </p>
                    </div>
                </footer>
            </div>
        </>
    );
}
