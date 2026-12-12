<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Database\Query\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use stdClass;

class ProductController extends Controller
{
    /**
     * Return the product catalogue with search and filters.
     */
    public function index(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'search' => 'nullable|string|max:100',
            'category' => 'nullable|string|max:50',
            'device_brand' => 'nullable|string|max:50',
            'device_model' => 'nullable|string|max:100',
            'min_price' => 'nullable|numeric|min:0',
            'max_price' => 'nullable|numeric|min:0',
            'sort' => 'nullable|in:popular,newest,price_asc,price_desc',
        ]);

        $search = trim($validated['search'] ?? '');

        $query = DB::table('products')
            ->where('products.is_active', true)
            ->select('products.*')
            ->addSelect([
                'starting_price' => DB::table('offers as price_offers')
                    ->selectRaw('MIN(price_offers.price)')
                    ->whereColumn('price_offers.product_id', 'products.id')
                    ->where('price_offers.is_active', true),
            ]);

        // Category filter
        if (! empty($validated['category'])) {
            $query->where('products.category', $validated['category']);
        }

        // Price filters
        if (
            isset($validated['min_price']) ||
            isset($validated['max_price'])
        ) {
            $minPrice = $validated['min_price'] ?? 0;
            $maxPrice = $validated['max_price'] ?? null;

            $query->whereExists(function ($offers) use ($minPrice, $maxPrice) {
                $offers->selectRaw('1')
                    ->from('offers as filtered_offers')
                    ->whereColumn(
                        'filtered_offers.product_id',
                        'products.id'
                    )
                    ->where('filtered_offers.is_active', true)
                    ->where('filtered_offers.price', '>=', $minPrice);

                if ($maxPrice !== null) {
                    $offers->where('filtered_offers.price', '<=', $maxPrice);
                }
            });
        }

        // Wearable device compatibility filter
        if (
            ! empty($validated['device_brand']) ||
            ! empty($validated['device_model'])
        ) {
            $brand = $validated['device_brand'] ?? null;
            $model = $validated['device_model'] ?? null;

            $query->whereExists(function ($compatibility) use ($brand, $model) {
                $compatibility->selectRaw('1')
                    ->from('product_compatibilities as pc')
                    ->join(
                        'device_models as dm',
                        'dm.id',
                        '=',
                        'pc.device_model_id'
                    )
                    ->whereColumn('pc.product_id', 'products.id')
                    ->where('pc.is_compatible', true)
                    ->where('dm.is_active', true);

                if ($brand !== null) {
                    $compatibility->where('dm.brand', $brand);
                }

                if ($model !== null) {
                    $compatibility->where('dm.model', $model);
                }
            });
        }

        // Partial search, including compatible device names
        if ($search !== '') {
            $searchPattern = '%'.$search.'%';

            $query->where(function ($searchQuery) use ($searchPattern) {
                $searchQuery
                    ->where('products.name', 'like', $searchPattern)
                    ->orWhere('products.category', 'like', $searchPattern)
                    ->orWhere('products.short_description', 'like', $searchPattern)
                    ->orWhere('products.description', 'like', $searchPattern)
                    ->orWhereExists(function ($devices) use ($searchPattern) {
                        $devices->selectRaw('1')
                            ->from('product_compatibilities as pc')
                            ->join(
                                'device_models as dm',
                                'dm.id',
                                '=',
                                'pc.device_model_id'
                            )
                            ->whereColumn('pc.product_id', 'products.id')
                            ->where('pc.is_compatible', true)
                            ->where(function ($deviceSearch) use ($searchPattern) {
                                $deviceSearch
                                    ->where('dm.brand', 'like', $searchPattern)
                                    ->orWhere('dm.model', 'like', $searchPattern);
                            });
                    });
            });
        }

        // Sorting
        $sort = $validated['sort'] ?? 'popular';

        $this->applySorting($query, $sort);

        $products = $query->limit(100)->get();

        // If normal search finds nothing, try simple typo-tolerant matching.
        if ($products->isEmpty() && $search !== '') {
            $fuzzyQuery = DB::table('products')
                ->where('products.is_active', true)
                ->select('products.*')
                ->addSelect([
                    'starting_price' => DB::table('offers as price_offers')
                        ->selectRaw('MIN(price_offers.price)')
                        ->whereColumn('price_offers.product_id', 'products.id')
                        ->where('price_offers.is_active', true),
                ]);

            if (! empty($validated['category'])) {
                $fuzzyQuery->where(
                    'products.category',
                    $validated['category']
                );
            }

            // Preserve price filters for fuzzy results.
            if (
                isset($validated['min_price']) ||
                isset($validated['max_price'])
            ) {
                $minPrice = $validated['min_price'] ?? 0;
                $maxPrice = $validated['max_price'] ?? null;

                $fuzzyQuery->whereExists(function ($offers) use ($minPrice, $maxPrice) {
                    $offers->selectRaw('1')
                        ->from('offers as filtered_offers')
                        ->whereColumn(
                            'filtered_offers.product_id',
                            'products.id'
                        )
                        ->where('filtered_offers.is_active', true)
                        ->where('filtered_offers.price', '>=', $minPrice);

                    if ($maxPrice !== null) {
                        $offers->where('filtered_offers.price', '<=', $maxPrice);
                    }
                });
            }

            // Preserve device filters for fuzzy results.
            if (
                ! empty($validated['device_brand']) ||
                ! empty($validated['device_model'])
            ) {
                $brand = $validated['device_brand'] ?? null;
                $model = $validated['device_model'] ?? null;

                $fuzzyQuery->whereExists(function ($compatibility) use ($brand, $model) {
                    $compatibility->selectRaw('1')
                        ->from('product_compatibilities as pc')
                        ->join(
                            'device_models as dm',
                            'dm.id',
                            '=',
                            'pc.device_model_id'
                        )
                        ->whereColumn('pc.product_id', 'products.id')
                        ->where('pc.is_compatible', true);

                    if ($brand !== null) {
                        $compatibility->where('dm.brand', $brand);
                    }

                    if ($model !== null) {
                        $compatibility->where('dm.model', $model);
                    }
                });
            }

            $this->applySorting($fuzzyQuery, $sort);

            $candidates = $fuzzyQuery->limit(100)->get();

            $products = $this->fuzzyMatch($candidates, $search);
        }

        return response()->json([
            'data' => $this->attachDetails($products),
            'meta' => [
                'count' => $products->count(),
                'search' => $search ?: null,
                'sort' => $sort,
            ],
        ]);
    }

    /**
     * Return one product with all its offers and device compatibility.
     */
    public function show(string $slug): JsonResponse
    {
        $product = DB::table('products')
            ->where('slug', $slug)
            ->where('is_active', true)
            ->select('products.*')
            ->addSelect([
                'starting_price' => DB::table('offers as price_offers')
                    ->selectRaw('MIN(price_offers.price)')
                    ->whereColumn('price_offers.product_id', 'products.id')
                    ->where('price_offers.is_active', true),
            ])
            ->first();

        if (! $product) {
            abort(404, 'Product not found.');
        }

        $details = $this->attachDetails(collect([$product]));

        return response()->json([
            'data' => $details[0],
        ]);
    }

    /**
     * Apply the requested product ordering.
     */
    private function applySorting(Builder $query, string $sort): void
    {
        switch ($sort) {
            case 'price_asc':
                $query->orderBy('starting_price', 'asc');
                break;

            case 'price_desc':
                $query->orderBy('starting_price', 'desc');
                break;

            case 'newest':
                $query->orderBy('products.created_at', 'desc');
                break;

            default:
                $query->orderBy('products.popularity', 'desc');
                break;
        }
    }

    /**
     * Simple Levenshtein-based fallback for misspelled searches.
     *
     * @param  Collection<int, stdClass>  $products
     * @return Collection<int, stdClass>
     */
    private function fuzzyMatch(Collection $products, string $search): Collection
    {
        if ($products->isEmpty()) {
            return $products;
        }

        $queryWords = preg_split(
            '/[^a-z0-9]+/i',
            Str::lower($search),
            -1,
            PREG_SPLIT_NO_EMPTY
        ) ?: [];

        $productIds = $products->pluck('id')->all();

        $deviceTerms = DB::table('product_compatibilities as pc')
            ->join(
                'device_models as dm',
                'dm.id',
                '=',
                'pc.device_model_id'
            )
            ->whereIn('pc.product_id', $productIds)
            ->where('pc.is_compatible', true)
            ->get([
                'pc.product_id',
                'dm.brand',
                'dm.model',
            ])
            ->groupBy('product_id')
            ->map(function ($rows) {
                return $rows->map(
                    fn ($row) => $row->brand.' '.$row->model
                )->implode(' ');
            });

        return $products->filter(function ($product) use ($queryWords, $deviceTerms) {
            $text = Str::lower(
                $product->name.' '.
                $product->category.' '.
                ($product->short_description ?? '').' '.
                ($deviceTerms->get($product->id) ?? '')
            );

            $words = preg_split(
                '/[^a-z0-9]+/',
                $text,
                -1,
                PREG_SPLIT_NO_EMPTY
            ) ?: [];

            foreach ($queryWords as $queryWord) {
                if (strlen($queryWord) < 3) {
                    continue;
                }

                $matched = false;
                $threshold = strlen($queryWord) >= 7 ? 2 : 1;

                foreach ($words as $word) {
                    if (
                        levenshtein($queryWord, $word) <= $threshold ||
                        str_contains($word, $queryWord)
                    ) {
                        $matched = true;
                        break;
                    }
                }

                if (! $matched) {
                    return false;
                }
            }

            return true;
        })->values();
    }

    /**
     * Attach seller offers and compatible device models to products.
     *
     * @param  Collection<int, stdClass>  $products
     * @return array<int, array<string, mixed>>
     */
    private function attachDetails(Collection $products): array
    {
        if ($products->isEmpty()) {
            return [];
        }

        $productIds = $products->pluck('id')->all();

        $offers = DB::table('offers as o')
            ->join('sellers as s', 's.id', '=', 'o.seller_id')
            ->whereIn('o.product_id', $productIds)
            ->where('o.is_active', true)
            ->where('s.is_active', true)
            ->orderBy('o.price')
            ->get([
                'o.id',
                'o.product_id',
                'o.price',
                'o.currency',
                'o.stock',
                'o.delivery_type',
                's.id as seller_id',
                's.name as seller_name',
                's.rating as seller_rating',
                's.review_count as seller_review_count',
            ])
            ->groupBy('product_id');

        $compatibilities = DB::table('product_compatibilities as pc')
            ->join(
                'device_models as dm',
                'dm.id',
                '=',
                'pc.device_model_id'
            )
            ->whereIn('pc.product_id', $productIds)
            ->orderBy('dm.brand')
            ->get([
                'pc.product_id',
                'pc.is_compatible',
                'pc.compatibility_notes',
                'dm.brand',
                'dm.model',
                'dm.operating_system',
            ])
            ->groupBy('product_id');

        return $products->map(function ($product) use ($offers, $compatibilities) {
            $productData = (array) $product;

            $productData['starting_price'] =
                $product->starting_price !== null
                    ? (float) $product->starting_price
                    : null;

            $productData['offers'] = $offers
                ->get($product->id, collect())
                ->map(function ($offer) {
                    return [
                        'id' => $offer->id,
                        'price' => (float) $offer->price,
                        'currency' => $offer->currency,
                        'stock' => $offer->stock,
                        'delivery_type' => $offer->delivery_type,
                        'seller' => [
                            'id' => $offer->seller_id,
                            'name' => $offer->seller_name,
                            'rating' => (float) $offer->seller_rating,
                            'review_count' => $offer->seller_review_count,
                        ],
                    ];
                })
                ->values()
                ->all();

            $productData['compatibilities'] = $compatibilities
                ->get($product->id, collect())
                ->map(function ($item) {
                    return [
                        'brand' => $item->brand,
                        'model' => $item->model,
                        'operating_system' => $item->operating_system,
                        'is_compatible' => (bool) $item->is_compatible,
                        'notes' => $item->compatibility_notes,
                    ];
                })
                ->values()
                ->all();

            return $productData;
        })->values()->all();
    }
}
