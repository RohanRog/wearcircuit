<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CheckoutController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:20'],
            'items.*.offer_id' => ['required', 'integer', 'distinct'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:10'],
        ]);

        $order = DB::transaction(function () use ($request, $validated) {
            $lines = [];
            $totalCents = 0;
            $currency = null;

            // Check every offer before creating the order.
            foreach ($validated['items'] as $item) {
                $offer = DB::table('offers')
                    ->join('products', 'offers.product_id', '=', 'products.id')
                    ->join('sellers', 'offers.seller_id', '=', 'sellers.id')
                    ->where('offers.id', $item['offer_id'])
                    ->where('offers.is_active', true)
                    ->where('products.is_active', true)
                    ->where('sellers.is_active', true)
                    ->lockForUpdate()
                    ->first([
                        'offers.id',
                        'offers.product_id',
                        'offers.seller_id',
                        'offers.price',
                        'offers.currency',
                        'offers.stock',
                        'products.name as product_name',
                        'sellers.name as seller_name',
                    ]);

                if (!$offer) {
                    throw ValidationException::withMessages([
                        'items' => 'A selected seller offer is no longer available.',
                    ]);
                }

                $quantity = (int) $item['quantity'];

                if ((int) $offer->stock < $quantity) {
                    throw ValidationException::withMessages([
                        'items' => "Not enough stock for {$offer->product_name}.",
                    ]);
                }

                $offerCurrency = $offer->currency ?: 'EUR';

                if ($currency !== null && $currency !== $offerCurrency) {
                    throw ValidationException::withMessages([
                        'items' => 'All items must use the same currency.',
                    ]);
                }

                $currency = $offerCurrency;

                $unitPriceCents = (int) round((float) $offer->price * 100);

                $totalCents += $unitPriceCents * $quantity;

                $lines[] = [
                    'offer' => $offer,
                    'quantity' => $quantity,
                    'unit_price' => $unitPriceCents / 100,
                ];
            }

            // Create the order. Payment is simulated for this project.
            $now = now();

            $orderId = DB::table('orders')->insertGetId([
                'user_id' => $request->user()->id,
                'total_amount' => $totalCents / 100,
                'currency' => $currency ?? 'EUR',
                'status' => 'completed',
                'payment_reference' => 'FIT-' . Str::upper(Str::random(12)),
                'created_at' => $now,
                'updated_at' => $now,
            ]);

            // Create an order item and demo activation key for each unit.
            foreach ($lines as $line) {
                $offer = $line['offer'];

                for ($i = 0; $i < $line['quantity']; $i++) {
                    $orderItemId = DB::table('order_items')->insertGetId([
                        'order_id' => $orderId,
                        'offer_id' => $offer->id,
                        'product_id' => $offer->product_id,
                        'seller_id' => $offer->seller_id,
                        'product_name' => $offer->product_name,
                        'seller_name' => $offer->seller_name,
                        'unit_price' => $line['unit_price'],
                        'quantity' => 1,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);

                    $activationCode = 'FIT-'
                        . Str::upper(Str::random(4)) . '-'
                        . Str::upper(Str::random(4)) . '-'
                        . Str::upper(Str::random(4));

                    DB::table('digital_keys')->insert([
                        'order_item_id' => $orderItemId,
                        'activation_code' => $activationCode,
                        'status' => 'issued',
                        'issued_at' => $now,
                        'created_at' => $now,
                        'updated_at' => $now,
                    ]);
                }

                // Reduce the available stock.
                DB::table('offers')
                    ->where('id', $offer->id)
                    ->decrement('stock', $line['quantity']);
            }

            return DB::table('orders')
                ->where('id', $orderId)
                ->first();
        });

        $orderItems = DB::table('order_items')
            ->join('digital_keys', 'order_items.id', '=', 'digital_keys.order_item_id')
            ->where('order_items.order_id', $order->id)
            ->get([
                'order_items.product_name',
                'order_items.seller_name',
                'order_items.unit_price',
                'digital_keys.activation_code',
                'digital_keys.status as key_status',
            ]);

        return response()->json([
            'message' => 'Demo checkout completed successfully. No real payment was processed.',
            'order' => $order,
            'items' => $orderItems,
        ], 201);
    }
}