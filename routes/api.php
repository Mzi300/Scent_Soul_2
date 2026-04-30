<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use App\Http\Controllers\Api\ColorController;
use App\Http\Controllers\Api\SizeController;
use App\Http\Controllers\Api\AdminUserController;
use App\Http\Controllers\Api\AnalyticsController;
use App\Http\Controllers\Api\NewsletterController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\SiteSettingsController;
use App\Http\Controllers\Api\LoyaltyTransactionController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public Routes
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{slug}', [CategoryController::class, 'show']);

Route::get('/colors', [ColorController::class, 'index']);
Route::get('/sizes', [SizeController::class, 'index']);

Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/brands', [ProductController::class, 'brands']);
Route::get('/products/{slug}', [ProductController::class, 'show']);

Route::get('/site-settings', [SiteSettingsController::class, 'show']);
Route::post('/newsletter/subscribe', [NewsletterController::class, 'subscribe']);
Route::post('/analytics/log', [AnalyticsController::class, 'log']);

// Auth Routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/{provider}-login', [AuthController::class, 'socialLogin'])->where('provider', 'google|facebook');

// Protected Routes
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/profile', [AuthController::class, 'profile']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Orders
    Route::get('/orders', [OrderController::class, 'index']);
    Route::post('/orders', [OrderController::class, 'store']);
    Route::patch('/orders/{id}/status', [OrderController::class, 'updateStatus']);

    // Payments
    Route::post('/payments/create-intent/{orderId}', [PaymentController::class, 'createIntent']);

    // Loyalty
    Route::get('/loyalty', [LoyaltyTransactionController::class, 'index']);

    // Admin Routes
    Route::group(['middleware' => function ($request, $next) {
        if ($request->user() && $request->user()->role === 'ADMIN') {
            return $next($request);
        }
        return response()->json(['error' => 'Unauthorized'], 403);
    }], function () {
        // Admin Users
        Route::apiResource('admin/users', AdminUserController::class);
        
        // Admin Categories
        Route::post('/categories', [CategoryController::class, 'store']);
        Route::patch('/categories/{id}', [CategoryController::class, 'update']);
        Route::delete('/categories/{id}', [CategoryController::class, 'destroy']);
        
        // Admin Products
        Route::post('/products', [ProductController::class, 'store']);
        Route::put('/products/{id}', [ProductController::class, 'update']);
        Route::delete('/products/{id}', [ProductController::class, 'destroy']);
        Route::post('/ai/product-description', [ProductController::class, 'aiProductDescription']);
        
        Route::post('/colors', [ColorController::class, 'store']);
        Route::post('/sizes', [SizeController::class, 'store']);
        
        // Admin Settings & Analytics
        Route::put('/site-settings', [SiteSettingsController::class, 'update']);
        Route::get('/analytics/summary', [AnalyticsController::class, 'summary']);
        Route::post('/admin/newsletter/broadcast', [NewsletterController::class, 'broadcast']);
    });
});
