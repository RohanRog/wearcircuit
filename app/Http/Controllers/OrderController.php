<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class OrderController extends Controller
{
    public function index(Request $request): Response
    {
        $orders = DB::table('orders')
            ->where('user_id', $request->user()->id)
            ->orderByDesc('created_at')
            ->get();

        $orderIds = $orders->pluck('id');

        $itemsByOrder = DB::table('order_items')
            ->leftJoin(
                'digital_keys',
                'order_items.id',
                '=',
                'digital_keys.order_item_id'
            )
            ->whereIn('order_items.order_id', $orderIds)
            ->orderBy('order_items.id')
            ->get([
                'order_items.id',
                'order_items.order_id',
                'order_items.product_name',
                'order_items.seller_name',
                'order_items.unit_price',
                'order_items.quantity',
                'digital_keys.activation_code',
                'digital_keys.status as key_status',
                'digital_keys.issued_at',
            ])
            ->groupBy('order_id');

        $orders = $orders->map(function ($order) use ($itemsByOrder) {
            $items = $itemsByOrder->get($order->id, collect())
                ->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'product_name' => $item->product_name,
                        'seller_name' => $item->seller_name,
                        'unit_price' => (float) $item->unit_price,
                        'quantity' => (int) $item->quantity,
                        'activation_code' => $item->activation_code,
                        'key_status' => $item->key_status,
                        'issued_at' => $item->issued_at,
                    ];
                })
                ->values();

            return [
                'id' => $order->id,
                'total_amount' => (float) $order->total_amount,
                'currency' => $order->currency,
                'status' => $order->status,
                'payment_reference' => $order->payment_reference,
                'created_at' => $order->created_at,
                'items' => $items,
            ];
        })->values();

        return Inertia::render('orders/index', [
            'orders' => $orders,
        ]);
    }
}
