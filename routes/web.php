<?php

use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\OrderController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Homepage
Route::inertia('/', 'welcome')->name('home');

// Shopping cart
Route::inertia('/cart', 'cart')->name('cart');

// Product details
Route::get('/products/{slug}', function (string $slug) {
    return Inertia::render('products/show', [
        'slug' => $slug,
    ]);
})->name('products.show');

// Protected customer routes
Route::middleware('auth')->group(function () {

    // Checkout
    Route::post(
        '/checkout',
        [CheckoutController::class, 'store']
    )->name('checkout.store');

    // My Orders
    Route::get(
        '/orders',
        [OrderController::class, 'index']
    )->name('orders.index');

    // Dashboard - login required, email verification not mandatory
    Route::inertia('/dashboard', 'dashboard')->name('dashboard');
});

// Settings
require __DIR__.'/settings.php';
