<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class HomepageController extends Controller
{
    /**
     * Return active homepage banners.
     */
    public function banners(): JsonResponse
    {
        $banners = DB::table('homepage_banners')
            ->where('is_active', true)
            ->orderBy('sort_order')
            ->get();

        return response()->json([
            'data' => $banners,
        ]);
    }

    /**
     * Return popular and trending products.
     */
    public function trending(): JsonResponse
    {
        return $this->productsByFlag('is_trending', 'popularity');
    }

    /**
     * Return products ordered by their lowest available seller price.
     *
     * These are demonstration marketplace deals, not advertised discounts.
     */
    public function deals(): JsonResponse
    {
        $products = DB::table('products')
            ->where('products.is_active', true)
            ->whereExists(function ($offers) {
                $offers->selectRaw('1')
                    ->from('offers')
                    ->whereColumn('offers.product_id', 'products.id')
                    ->where('offers.is_active', true);
            })
            ->select('products.*')
            ->addSelect([
                'starting_price' => DB::table('offers as price_offers')
                    ->selectRaw('MIN(price_offers.price)')
                    ->whereColumn('price_offers.product_id', 'products.id')
                    ->where('price_offers.is_active', true),
            ])
            ->orderBy('starting_price')
            ->limit(8)
            ->get();

        return response()->json([
            'data' => $products,
        ]);
    }

    /**
     * Return recently added products marked as new.
     */
    public function newProducts(): JsonResponse
    {
        return $this->productsByFlag('is_new', 'created_at');
    }

    /**
     * Shared query for trending and new products.
     */
    private function productsByFlag(
        string $flag,
        string $sortColumn
    ): JsonResponse {
        $allowedFlags = ['is_trending', 'is_new'];

        $allowedSortColumns = ['popularity', 'created_at'];

        if (
            !in_array($flag, $allowedFlags, true) ||
            !in_array($sortColumn, $allowedSortColumns, true)
        ) {
            abort(400, 'Invalid homepage product configuration.');
        }

        $products = DB::table('products')
            ->where('products.is_active', true)
            ->where('products.' . $flag, true)
            ->select('products.*')
            ->addSelect([
                'starting_price' => DB::table('offers as price_offers')
                    ->selectRaw('MIN(price_offers.price)')
                    ->whereColumn('price_offers.product_id', 'products.id')
                    ->where('price_offers.is_active', true),
            ])
            ->orderByDesc('products.' . $sortColumn)
            ->limit(8)
            ->get();

        return response()->json([
            'data' => $products,
        ]);
    }
}
