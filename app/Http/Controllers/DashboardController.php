<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Cart;
use App\Models\Order;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index()
    {
        $categories = Category::with('items')->get();

        $cartItems = [];
        $cartTotal = 0;
        $cartCount = 0;
        $orders = [];
        $recentOrder = null;

        if (Auth::check()) {
            $cartItems = Cart::with(['item.category'])
                ->where('user_id', Auth::id())
                ->get();

            $cartTotal = $cartItems->sum('total');
            $cartCount = $cartItems->sum('quantity');

            // Get user's orders
            $orders = Order::with('orderItems')
                ->where('user_id', Auth::id())
                ->orderBy('created_at', 'desc')
                ->get();

            // Get most recent order if order was just created
            if (session('orderSuccess')) {
                $recentOrder = $orders->first();
            }
        }

        return inertia('dashboard', [
            'categories' => $categories,
            'cartItems' => $cartItems,
            'cartTotal' => $cartTotal,
            'cartCount' => $cartCount,
            'orders' => $orders,
            'recentOrder' => $recentOrder,
        ]);
    }
}
