<?php

use App\Http\Controllers\Api\HomepageController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Support\Facades\Route;

Route::prefix('home')->group(function () {
    Route::get('/banners', [HomepageController::class, 'banners']);
    Route::get('/trending', [HomepageController::class, 'trending']);
    Route::get('/deals', [HomepageController::class, 'deals']);
    Route::get('/new-products', [HomepageController::class, 'newProducts']);
});

Route::get('/products', [ProductController::class, 'index']);

Route::get('/products/{slug}', [ProductController::class, 'show']);
