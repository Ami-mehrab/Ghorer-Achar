<?php

use App\Http\Controllers\AcharAssistantController;
use App\Http\Controllers\Admin\Auth\AuthenticatedSessionController as AdminSessionController;
use App\Http\Controllers\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Admin\CouponController as AdminCouponController;
use App\Http\Controllers\Admin\CustomerController as AdminCustomerController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\InventoryController as AdminInventoryController;
use App\Http\Controllers\Admin\OrderController as AdminOrderController;
use App\Http\Controllers\Admin\PaymentController as AdminPaymentController;
use App\Http\Controllers\Admin\ProductController as AdminProductController;
use App\Http\Controllers\Admin\ReviewController as AdminReviewController;
use App\Http\Controllers\Admin\SettingsController as AdminSettingsController;
use App\Http\Controllers\Admin\ShippingZoneController as AdminShippingZoneController;
use App\Http\Controllers\Admin\StaffController as AdminStaffController;
use App\Http\Controllers\Admin\TranslationPreviewController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\ContactController;
use App\Http\Controllers\Customer\AddressController as CustomerAddressController;
use App\Http\Controllers\Customer\DashboardController as CustomerDashboardController;
use App\Http\Controllers\LanguageController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\OrderTrackingController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\StorefrontController;
use Illuminate\Support\Facades\Route;

Route::get('/', [StorefrontController::class, 'index'])->name('home');
Route::post('/language', [LanguageController::class, 'update'])->name('locale.update');
Route::post('/assistant', AcharAssistantController::class)
    ->middleware('throttle:10,1')
    ->name('assistant.ask');
Route::get('/products', [StorefrontController::class, 'catalog'])->name('products.index');
Route::get('/categories/{category:slug}', [StorefrontController::class, 'category'])->name('categories.show');
Route::get('/p/{product:slug}', [StorefrontController::class, 'show'])->name('products.landing');
Route::get('/products/{product:slug}', [StorefrontController::class, 'show'])->name('products.show');
Route::post('/products/{product:slug}/quick-order', [CheckoutController::class, 'quickOrder'])
    ->middleware('throttle:10,1')
    ->name('products.quick-order');

Route::inertia('/about', 'storefront/about')->name('about');
Route::get('/contact', [ContactController::class, 'show'])->name('contact.show');
Route::post('/contact', [ContactController::class, 'store'])->middleware('throttle:5,1')->name('contact.store');
Route::inertia('/privacy', 'storefront/privacy')->name('privacy');
Route::inertia('/terms', 'storefront/terms')->name('terms');
Route::get('/track-order', [OrderTrackingController::class, 'show'])->name('orders.track');
Route::post('/track-order', [OrderTrackingController::class, 'store'])
    ->middleware('throttle:10,1')
    ->name('orders.track.store');

Route::get('/cart', [CartController::class, 'index'])->name('cart.index');
Route::get('/cart/summary', [CartController::class, 'summary'])->name('cart.summary');
Route::post('/cart/items', [CartController::class, 'store'])->middleware('throttle:30,1')->name('cart.items.store');
Route::patch('/cart/items/{cartItem}', [CartController::class, 'update'])->name('cart.items.update');
Route::delete('/cart/items/{cartItem}', [CartController::class, 'destroy'])->name('cart.items.destroy');
Route::get('/checkout', [CheckoutController::class, 'show'])->name('checkout.show');
Route::post('/checkout', [CheckoutController::class, 'store'])->middleware('throttle:10,1')->name('checkout.store');
Route::get('/orders/confirmation/{order:public_id}', [OrderController::class, 'confirmation'])
    ->middleware('signed')
    ->name('orders.confirmation');
Route::post('/products/{product:slug}/reviews', [ReviewController::class, 'store'])
    ->middleware(['auth:customer', 'verified', 'throttle:5,1'])
    ->name('products.reviews.store');

Route::middleware('guest:admin')->group(function (): void {
    Route::get('/login', [AdminSessionController::class, 'create'])->name('admin.login-entry');
    Route::post('/login', [AdminSessionController::class, 'store'])
        ->middleware('throttle:5,1')
        ->name('admin.login-entry.store');
});

Route::prefix('customer')->name('customer.')->middleware('auth:customer')->group(function (): void {
    Route::get('/dashboard', CustomerDashboardController::class)->name('dashboard');

    Route::get('/addresses', [CustomerAddressController::class, 'index'])->name('addresses.index');
    Route::post('/addresses', [CustomerAddressController::class, 'store'])->name('addresses.store');
    Route::put('/addresses/{address}', [CustomerAddressController::class, 'update'])->name('addresses.update');
    Route::delete('/addresses/{address}', [CustomerAddressController::class, 'destroy'])->name('addresses.destroy');

    Route::middleware('verified')->group(function (): void {
        Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
        Route::get('/orders/{order:public_id}', [OrderController::class, 'show'])->name('orders.show');
        Route::post('/orders/{order:public_id}/cancel', [OrderController::class, 'cancel'])->name('orders.cancel');
    });
});

Route::prefix('admin')->name('admin.')->group(function (): void {
    Route::middleware('guest:admin')->group(function (): void {
        Route::get('/login', [AdminSessionController::class, 'create'])->name('login');
        Route::post('/login', [AdminSessionController::class, 'store'])
            ->middleware('throttle:5,1')
            ->name('login.store');
    });

    Route::post('/logout', [AdminSessionController::class, 'destroy'])
        ->middleware('auth:admin')
        ->name('logout');

    Route::middleware(['auth:admin', 'admin.active'])->group(function (): void {
        Route::post('/translations/preview', TranslationPreviewController::class)
            ->middleware(['permission:catalog.manage', 'throttle:10,1'])
            ->name('translations.preview');
        Route::get('/', fn () => to_route('admin.dashboard'))->name('root');
        Route::get('/dashboard', AdminDashboardController::class)->middleware('permission:orders.view')->name('dashboard');
        Route::get('/products', [AdminProductController::class, 'index'])->middleware('permission:catalog.view')->name('products.index');
        Route::get('/products/create', [AdminProductController::class, 'create'])->middleware('permission:catalog.manage')->name('products.create');
        Route::get('/products/{product}/edit', [AdminProductController::class, 'edit'])->middleware('permission:catalog.manage')->name('products.edit');
        Route::post('/products', [AdminProductController::class, 'store'])->middleware('permission:catalog.manage')->name('products.store');
        Route::put('/products/{product}', [AdminProductController::class, 'update'])->middleware('permission:catalog.manage')->name('products.update');
        Route::patch('/products/{product}/status', [AdminProductController::class, 'updateStatus'])->middleware('permission:catalog.manage')->name('products.status.update');
        Route::delete('/products/{product}', [AdminProductController::class, 'destroy'])->middleware('permission:catalog.manage')->name('products.destroy');
        Route::delete('/products/{product}/images/{image}', [AdminProductController::class, 'destroyImage'])->middleware('permission:catalog.manage')->name('products.images.destroy');

        Route::get('/categories', [AdminCategoryController::class, 'index'])->middleware('permission:catalog.view')->name('categories.index');
        Route::get('/categories/create', [AdminCategoryController::class, 'create'])->middleware('permission:catalog.manage')->name('categories.create');
        Route::get('/categories/{category}/edit', [AdminCategoryController::class, 'edit'])->middleware('permission:catalog.manage')->name('categories.edit');
        Route::post('/categories', [AdminCategoryController::class, 'store'])->middleware('permission:catalog.manage')->name('categories.store');
        Route::put('/categories/{category}', [AdminCategoryController::class, 'update'])->middleware('permission:catalog.manage')->name('categories.update');
        Route::delete('/categories/{category}', [AdminCategoryController::class, 'destroy'])->middleware('permission:catalog.manage')->name('categories.destroy');

        Route::get('/inventory', [AdminInventoryController::class, 'index'])->middleware('permission:inventory.manage')->name('inventory.index');
        Route::patch('/inventory/{variant}', [AdminInventoryController::class, 'update'])->middleware('permission:inventory.manage')->name('inventory.update');

        Route::get('/orders', [AdminOrderController::class, 'index'])->middleware('permission:orders.view')->name('orders.index');
        Route::get('/orders/{order:public_id}', [AdminOrderController::class, 'show'])->middleware('permission:orders.view')->name('orders.show');
        Route::get('/orders/{order:public_id}/invoice', [AdminOrderController::class, 'invoice'])->middleware('permission:orders.view')->name('orders.invoice');
        Route::patch('/orders/{order:public_id}/status', [AdminOrderController::class, 'updateStatus'])->middleware('permission:orders.manage')->name('orders.status.update');

        Route::get('/customers', [AdminCustomerController::class, 'index'])->middleware('permission:customers.view')->name('customers.index');
        Route::get('/customers/{customer}', [AdminCustomerController::class, 'show'])->middleware('permission:customers.view')->name('customers.show');
        Route::get('/payments', [AdminPaymentController::class, 'index'])->middleware('permission:payments.view')->name('payments.index');

        Route::get('/coupons', [AdminCouponController::class, 'index'])->middleware('permission:coupons.manage')->name('coupons.index');
        Route::get('/coupons/create', [AdminCouponController::class, 'create'])->middleware('permission:coupons.manage')->name('coupons.create');
        Route::get('/coupons/{coupon}/edit', [AdminCouponController::class, 'edit'])->middleware('permission:coupons.manage')->name('coupons.edit');
        Route::post('/coupons', [AdminCouponController::class, 'store'])->middleware('permission:coupons.manage')->name('coupons.store');
        Route::put('/coupons/{coupon}', [AdminCouponController::class, 'update'])->middleware('permission:coupons.manage')->name('coupons.update');
        Route::delete('/coupons/{coupon}', [AdminCouponController::class, 'destroy'])->middleware('permission:coupons.manage')->name('coupons.destroy');

        Route::get('/shipping-zones', [AdminShippingZoneController::class, 'index'])->middleware('permission:shipping.manage')->name('shipping-zones.index');
        Route::get('/shipping-zones/create', [AdminShippingZoneController::class, 'create'])->middleware('permission:shipping.manage')->name('shipping-zones.create');
        Route::get('/shipping-zones/{shippingZone}/edit', [AdminShippingZoneController::class, 'edit'])->middleware('permission:shipping.manage')->name('shipping-zones.edit');
        Route::post('/shipping-zones', [AdminShippingZoneController::class, 'store'])->middleware('permission:shipping.manage')->name('shipping-zones.store');
        Route::put('/shipping-zones/{shippingZone}', [AdminShippingZoneController::class, 'update'])->middleware('permission:shipping.manage')->name('shipping-zones.update');
        Route::delete('/shipping-zones/{shippingZone}', [AdminShippingZoneController::class, 'destroy'])->middleware('permission:shipping.manage')->name('shipping-zones.destroy');

        Route::get('/reviews', [AdminReviewController::class, 'index'])->middleware('permission:reviews.moderate')->name('reviews.index');
        Route::patch('/reviews/{review}', [AdminReviewController::class, 'update'])->middleware('permission:reviews.moderate')->name('reviews.update');

        Route::get('/settings', [AdminSettingsController::class, 'edit'])->middleware('permission:settings.manage')->name('settings.edit');
        Route::put('/settings', [AdminSettingsController::class, 'update'])->middleware('permission:settings.manage')->name('settings.update');

        Route::get('/staff', [AdminStaffController::class, 'index'])->middleware('permission:staff.manage')->name('staff.index');
        Route::put('/staff/{admin}/roles', [AdminStaffController::class, 'update'])->middleware('permission:staff.manage')->name('staff.roles.update');
    });
});

require __DIR__.'/settings.php';
