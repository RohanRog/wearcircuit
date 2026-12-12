<?php

use App\Http\Controllers\Settings\ProfileController;
use App\Http\Controllers\Settings\SecurityController;
use Illuminate\Auth\Middleware\RequirePassword;
use Illuminate\Support\Facades\Route;

// All account settings require login, but not email verification.
Route::middleware(['auth'])->group(function () {

    // Settings homepage
    Route::redirect('settings', '/settings/profile');

    // Profile settings
    Route::get(
        'settings/profile',
        [ProfileController::class, 'edit']
    )->name('profile.edit');

    Route::patch(
        'settings/profile',
        [ProfileController::class, 'update']
    )->name('profile.update');

    // Account deletion
    Route::delete(
        'settings/profile',
        [ProfileController::class, 'destroy']
    )->name('profile.destroy');

    // Security settings
    Route::get(
        'settings/security',
        [SecurityController::class, 'edit']
    )
        ->middleware(RequirePassword::class)
        ->name('security.edit');

    // Password updates
    Route::put(
        'settings/password',
        [SecurityController::class, 'update']
    )
        ->middleware('throttle:6,1')
        ->name('user-password.update');

    // Appearance settings
    Route::inertia(
        'settings/appearance',
        'settings/appearance'
    )->name('appearance.edit');
});

// Passkey discovery endpoint
Route::get('.well-known/passkey-endpoints', function () {
    return response()->json([
        'enroll' => route('security.edit'),
        'manage' => route('security.edit'),
    ]);
})->name('well-known.passkeys');
