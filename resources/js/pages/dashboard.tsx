import AppLayout from '@/layouts/app-layout';
import { Head, router, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import { Plus, Minus, ShoppingCart, Star, Search, Grid3X3, List, TrendingUp, Package, Heart, Clock, User, LogOut, Filter, ChefHat, Cookie, Wine, CreditCard, ArrowLeft, CheckCircle, Phone, Trash, MenuIcon } from 'lucide-react';
import AppLogo from '@/components/app-logo';
import AppLogoIcon from '@/components/app-logo-icon';

interface Category {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
    items: Item[];
}

interface Item {
    id: number;
    name: string;
    price: number;
    description: string;
    size: string;
    image: string;
    category_id: number;
    category: Category;
    created_at: string;
    updated_at: string;
}

interface CartItem {
    id: number;
    item_id: number;
    quantity: number;
    price: number;
    total: number;
    item: Item;
}

interface User {
    id: number;
    name: string;
    email: string;
}

interface OrderItem {
    id: number;
    item_name: string;
    quantity: number;
    price: number;
    total: number;
}

interface Order {
    id: number;
    order_number: string;
    total_amount: number;
    status: string;
    customer_info: {
        name: string;
        phone: string;
    };
    notes: string;
    order_items: OrderItem[];
    created_at: string;
}

interface Props {
    categories: Category[];
    cartItems: CartItem[];
    cartTotal: number;
    cartCount: number;
    orders?: Order[];
    recentOrder?: Order;
    auth: {
        user: User | null;
    };
}

export default function Dashboard({ categories, cartItems, cartTotal, cartCount, orders = [], recentOrder, auth }: Props) {
    const [activeTab, setActiveTab] = useState('menu');
    const [showCart, setShowCart] = useState(false);
    const [showOrderSuccess, setShowOrderSuccess] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<number | null>(null);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [searchTerm, setSearchTerm] = useState('');

    // State untuk cart data yang akan diupdate
    const [currentCartItems, setCurrentCartItems] = useState(cartItems);
    const [currentCartTotal, setCurrentCartTotal] = useState(cartTotal);
    const [currentCartCount, setCurrentCartCount] = useState(cartCount);

    // State untuk checkout form
    const [checkoutForm, setCheckoutForm] = useState({
        customer_name: '',
        customer_phone: '',
        notes: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Update cart state when props change
    useEffect(() => {
        setCurrentCartItems(cartItems);
        setCurrentCartTotal(cartTotal);
        setCurrentCartCount(cartCount);
    }, [cartItems, cartTotal, cartCount]);

    // Check for flash messages
    const { flash } = usePage().props as any;
    useEffect(() => {
        if (flash?.cartUpdated) {
            // Refresh cart data
            router.reload({ only: ['cartItems', 'cartTotal', 'cartCount'] });
        }
        if (flash?.orderSuccess) {
            // Tampilkan modal success setelah order berhasil
            setShowOrderSuccess(true);
            setActiveTab('orders');
        }
    }, [flash]);

    // Check if user is authenticated
    const isAuthenticated = auth.user !== null;

    // Function to handle authentication check
    const requireAuth = (callback: () => void) => {
        if (!isAuthenticated) {
            router.visit('/login', {
                onBefore: () => {
                    alert('Please login to continue shopping');
                }
            });
            return;
        }
        callback();
    };

    const addToCart = (itemId: number, quantity: number = 1) => {
        requireAuth(() => {
            router.post('/cart', {
                item_id: itemId,
                quantity: quantity,
            }, {
                preserveState: true,
                preserveScroll: true,
                only: ['cartItems', 'cartTotal', 'cartCount', 'flash'],
                onSuccess: () => {
                    // Cart will be updated via useEffect when props change
                }
            });
        });
    };

    const updateCartQuantity = (cartId: number, quantity: number) => {
        if (quantity < 1) return;

        requireAuth(() => {
            router.put(`/cart/${cartId}`, {
                quantity: quantity,
            }, {
                preserveState: true,
                preserveScroll: true,
                only: ['cartItems', 'cartTotal', 'cartCount', 'flash'],
            });
        });
    };

    const removeFromCart = (cartId: number) => {
        requireAuth(() => {
            router.delete(`/cart/${cartId}`, {
                preserveState: true,
                preserveScroll: true,
                only: ['cartItems', 'cartTotal', 'cartCount', 'flash'],
            });
        });
    };

    const handleShowCart = () => {
        requireAuth(() => {
            setShowCart(true);
        });
    };

    const goToCheckout = () => {
        setShowCart(false);
        requireAuth(() => {
            if (currentCartItems.length === 0) {
                alert('Your cart is empty!');
                return;
            }
            setActiveTab('checkout');
        });
    };

    const handleCheckout = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        router.post('/orders', checkoutForm, {
            preserveState: true,
            preserveScroll: true,
            only: ['cartItems', 'cartTotal', 'cartCount', 'orders', 'recentOrder', 'flash'],
            onSuccess: (page) => {
                // Reset form
                setCheckoutForm({
                    customer_name: '',
                    customer_phone: '',
                    notes: '',
                });

                // Tampilkan modal success
                setShowOrderSuccess(true);
                setActiveTab('orders');
                setIsSubmitting(false);
            },
            onError: (errors) => {
                console.error('Checkout error:', errors);
                setIsSubmitting(false);
            },
            onFinish: () => {
                setIsSubmitting(false);
            }
        });
    };

    // Filter categories berdasarkan seleksi
    const filteredCategories = selectedCategory
        ? categories.filter(cat => cat.id === selectedCategory)
        : categories;

    // Get all items from categories
    const allItems = categories.flatMap(cat => cat.items || []);

    // Filter items berdasarkan search term
    const filteredItems = allItems.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Function to get category icon based on name

    const tabs = [
        { id: 'menu', label: 'Menu', icon: MenuIcon, description: 'Browse our delicious offerings' },
        { id: 'checkout', label: 'Checkout', icon: CreditCard, description: 'Complete your order' },
        { id: 'orders', label: 'My Orders', icon: Package, description: 'Track your orders' },
    ];

    return (
        <>
            <Head title="UrOutfit." />
            <div className="min-h-screen bg-[url('/assets/bg-admin.jpg')] bg-cover bg-center pb-4">
                {/* Header with Navigation */}
                <div className="max-w-7xl mx-auto py-8">
                    <div className="max-w-7xl mx-auto px-4 py-4 bg-white shadow-lg rounded-3xl">
                        <div className=" flex justify-between items-center">
                            <div>
                                <AppLogoIcon />
                            </div>
                            <div className="flex items-center space-x-4">
                                {isAuthenticated && (
                                    <button
                                        onClick={handleShowCart}
                                        className="relative bg-white text-blue-600 px-6 py-3 rounded-xl flex items-center gap-2 shadow-lg transition-all duration-200 transform hover:scale-105 hover:shadow-xl"
                                    >
                                        <ShoppingCart className="h-5 w-5" />
                                        <span className="font-semibold">Cart</span>
                                        {currentCartCount > 0 && (
                                            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-6 w-6 flex items-center justify-center">
                                                {currentCartCount}
                                            </span>
                                        )}
                                    </button>
                                )}
                                {!isAuthenticated ? (
                                    <button
                                        onClick={() => router.visit('/login')}
                                        className="bg-white text-blue-600 px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                                    >
                                        Login to Shop
                                    </button>
                                ) : (
                                    <form
                                        method="post"
                                        action="/logout"
                                        onSubmit={(e) => {
                                            e.preventDefault();
                                            router.post('/logout', {}, {
                                                onSuccess: () => {
                                                    router.visit('/dashboard');
                                                }
                                            });
                                        }}
                                    >
                                        <button
                                            type="submit"
                                            className="bg-red-500 hover:bg-red-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                                        >
                                            <LogOut className="h-5 w-5 inline mr-2" />
                                            Logout
                                        </button>
                                    </form>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="max-w-7xl mx-auto px-6 mt-4 bg-white rounded-2xl">
                    {/* Navigation Tabs */}
                    <div className="flex flex-wrap bg-white border-b border-blue-300">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                disabled={!isAuthenticated && tab.id !== 'menu'}
                                className={`flex items-center space-x-2 px-6 py-6 font-medium transition-all duration-200 ${activeTab === tab.id
                                    ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                                    : `${!isAuthenticated && tab.id !== 'menu' ? 'text-gray-400 cursor-not-allowed opacity-50' : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'}`
                                    }`}
                            >
                                <tab.icon className="h-5 w-5" />
                                <span>{tab.label}</span>
                            </button>
                        ))}
                    </div>

                    {/* Tab Content */}
                    <div className="bg-white bg-opacity-95 backdrop-blur-sm rounded-2xl shadow-xl border border-gray-200">
                        <div className="p-6 lg:p-8">
                            {/* Menu Tab */}
                            {activeTab === 'menu' && (
                                <div>

                                    {/* Category Filter */}
                                    <div className="flex gap-4 mb-8 overflow-x-auto">
                                        <button
                                            onClick={() => setSelectedCategory(null)}
                                            className={`px-6 py-1 rounded-xl whitespace-nowrap font-semibold transition-all duration-200 ${selectedCategory === null
                                                ? 'bg-blue-500 text-white shadow-lg'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                                                }`}
                                        >
                                            All Items
                                        </button>
                                        {categories.map((category) => {
                                            return (
                                                <button
                                                    key={category.id}
                                                    onClick={() => setSelectedCategory(category.id)}
                                                    className={`px-3 py-1 rounded-xl whitespace-nowrap font-semibold transition-all duration-200 ${selectedCategory === category.id
                                                        ? 'bg-blue-500 text-white shadow-lg'
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                                                        }`}
                                                >
                                                    {category.name}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Menu Items */}
                                    <div className="space-y-8">
                                        {filteredCategories.map((category) => {
                                            const categoryItems = category.items || [];

                                            return (
                                                <div key={category.id} className="bg-gray-50 bg-opacity-90 backdrop-blur-sm rounded-xl border border-gray-200">
                                                    <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50 bg-opacity-90">
                                                        <h3 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                                                            {category.name}
                                                            <span className="text-sm font-normal text-gray-500">
                                                                ({categoryItems.length} items)
                                                            </span>
                                                        </h3>
                                                    </div>
                                                    {categoryItems.length > 0 ? (
                                                        <div className={`p-6 grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}>
                                                            {categoryItems.filter(item =>
                                                                searchTerm === '' ||
                                                                item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                                                item.description.toLowerCase().includes(searchTerm.toLowerCase())
                                                            ).map((item) => (
                                                                <div key={item.id} className="bg-white bg-opacity-95 backdrop-blur-sm rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-200 hover:border-blue-300">
                                                                    {item.image && (
                                                                        <div className="relative h-48 overflow-hidden rounded-t-xl">
                                                                            <img
                                                                                src={`/storage/${item.image}`}
                                                                                alt={item.name}
                                                                                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                                                                            />
                                                                            <div className="absolute top-3 right-3">
                                                                                <div className="bg-blue-500 text-white px-3 py-1 rounded-full text-sm flex items-center gap-1">
                                                                                    <Star className="h-3 w-3 fill-current" />
                                                                                    4.5
                                                                                </div>
                                                                            </div>
                                                                            <div className="absolute top-3 left-3">
                                                                                <div className="bg-purple-500 text-white px-2 py-1 rounded-lg text-xs font-semibold">
                                                                                    {item.size.toUpperCase()}
                                                                                </div>
                                                                            </div>
                                                                            {!isAuthenticated && (
                                                                                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                                                                                    <div className="text-white text-center">
                                                                                        <ShoppingCart className="h-8 w-8 mx-auto mb-2" />
                                                                                        <p className="text-sm font-semibold">Login to Shop</p>
                                                                                    </div>
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                    <div className="p-4">
                                                                        <h4 className="font-bold text-lg text-gray-800 mb-2">{item.name}</h4>
                                                                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{item.description}</p>
                                                                        <div className="flex items-center justify-between">
                                                                            <span className="text-2xl font-bold text-blue-600">
                                                                                ${item.price}
                                                                            </span>
                                                                            <button
                                                                                onClick={() => addToCart(item.id)}
                                                                                disabled={!isAuthenticated}
                                                                                className={`px-4 py-2 rounded-xl flex items-center gap-2 font-semibold transition-all duration-200 ${isAuthenticated
                                                                                    ? 'bg-blue-500 text-white hover:bg-blue-600 shadow-lg hover:shadow-xl transform hover:scale-105'
                                                                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-60'
                                                                                    }`}
                                                                            >
                                                                                <ShoppingCart className="h-4 w-4" />

                                                                            </button>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <div className="p-12 text-center text-gray-500">
                                                            <p>No items available in this category</p>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Checkout Tab */}
                            {activeTab === 'checkout' && isAuthenticated && (
                                <div>
                                    {currentCartItems.length === 0 ? (
                                        <div className="text-center py-16">
                                            <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-full w-32 h-32 flex items-center justify-center mx-auto mb-6 shadow-inner">
                                                <ShoppingCart className="h-16 w-16 text-gray-400" />
                                            </div>
                                            <h3 className="text-3xl font-bold text-gray-800 mb-3">Your cart is empty</h3>
                                            <p className="text-gray-600 mb-8 text-lg">Discover our amazing menu and add some delicious items</p>
                                            <button
                                                onClick={() => setActiveTab('menu')}
                                                className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-300 inline-flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:scale-105"
                                            >
                                                <ArrowLeft className="h-5 w-5" />
                                                Explore Menu
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="max-w-6xl mx-auto">
                                            {/* Progress Steps */}
                                            <div className="mb-12">
                                                <div className="flex items-center justify-center space-x-8">
                                                    <div className="flex items-center">
                                                        <div className="flex items-center justify-center w-12 h-12 bg-blue-500 text-white rounded-full font-bold text-lg shadow-lg">
                                                            1
                                                        </div>
                                                        <div className="ml-3">
                                                            <div className="text-sm font-medium text-blue-600">Step 1</div>
                                                            <div className="text-gray-900 font-semibold">Review Order</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 h-1 bg-blue-200 rounded-full mx-4">
                                                        <div className="h-1 bg-blue-500 rounded-full" style={{ width: '50%' }}></div>
                                                    </div>
                                                    <div className="flex items-center">
                                                        <div className="flex items-center justify-center w-12 h-12 bg-blue-500 text-white rounded-full font-bold text-lg shadow-lg">
                                                            2
                                                        </div>
                                                        <div className="ml-3">
                                                            <div className="text-sm font-medium text-blue-600">Step 2</div>
                                                            <div className="text-gray-900 font-semibold">Customer Info</div>
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 h-1 bg-gray-200 rounded-full mx-4"></div>
                                                    <div className="flex items-center">
                                                        <div className="flex items-center justify-center w-12 h-12 bg-gray-300 text-gray-600 rounded-full font-bold text-lg">
                                                            3
                                                        </div>
                                                        <div className="ml-3">
                                                            <div className="text-sm font-medium text-gray-500">Step 3</div>
                                                            <div className="text-gray-500 font-semibold">Confirmation</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                                                {/* Order Items - Left Column */}
                                                <div className="xl:col-span-2">
                                                    <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                                                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 px-8 py-6 border-b border-gray-100">
                                                            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-3">
                                                                <ShoppingCart className="h-6 w-6 text-blue-600" />
                                                                Your Order ({currentCartCount} items)
                                                            </h2>
                                                            <p className="text-gray-600 mt-1">Review your items before checkout</p>
                                                        </div>

                                                        <div className="p-8">
                                                            <div className="space-y-6">
                                                                {currentCartItems.map((cartItem, index) => (
                                                                    <div key={cartItem.id} className="group relative">
                                                                        <div className="flex items-center gap-6 p-6 bg-gradient-to-r from-gray-50 to-gray-100 rounded-2xl border border-gray-200 hover:border-blue-300 transition-all duration-300 hover:shadow-lg">
                                                                            {/* Item Number */}
                                                                            <div className="flex-shrink-0 w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
                                                                                {index + 1}
                                                                            </div>

                                                                            {/* Item Image */}
                                                                            {cartItem.item.image && (
                                                                                <div className="flex-shrink-0">
                                                                                    <img
                                                                                        src={`/storage/${cartItem.item.image}`}
                                                                                        alt={cartItem.item.name}
                                                                                        className="w-20 h-20 object-cover rounded-xl shadow-md group-hover:scale-105 transition-transform duration-300"
                                                                                    />
                                                                                </div>
                                                                            )}

                                                                            {/* Item Details */}
                                                                            <div className="flex-1 min-w-0">
                                                                                <h3 className="text-xl font-bold text-gray-800 mb-1">{cartItem.item.name}</h3>
                                                                                <p className="text-blue-600 font-medium text-sm mb-2">{cartItem.item.category.name}</p>
                                                                                <p className="text-gray-600 text-sm line-clamp-2">{cartItem.item.description}</p>

                                                                                <div className="flex items-center gap-4 mt-3">
                                                                                    <div className="flex items-center gap-2 bg-white rounded-lg px-3 py-1 border border-gray-200">
                                                                                        <button
                                                                                            onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity - 1)}
                                                                                            disabled={cartItem.quantity <= 1}
                                                                                            className="p-1 rounded-md bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                                                                        >
                                                                                            <Minus className="h-3 w-3 text-gray-600" />
                                                                                        </button>
                                                                                        <span className="px-3 py-1 text-gray-800 font-bold min-w-[2rem] text-center">
                                                                                            {cartItem.quantity}
                                                                                        </span>
                                                                                        <button
                                                                                            onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity + 1)}
                                                                                            className="p-1 rounded-md bg-gray-100 hover:bg-gray-200 transition-colors"
                                                                                        >
                                                                                            <Plus className="h-3 w-3 text-gray-600" />
                                                                                        </button>
                                                                                    </div>

                                                                                    <div className="text-sm text-gray-500">
                                                                                        ${cartItem.price} × {cartItem.quantity}
                                                                                    </div>
                                                                                </div>
                                                                            </div>

                                                                            {/* Price & Remove */}
                                                                            <div className="flex flex-col items-end gap-3">
                                                                                <div className="text-right">
                                                                                    <div className="text-2xl font-bold text-blue-600">${cartItem.total}</div>
                                                                                </div>
                                                                                <button
                                                                                    onClick={() => removeFromCart(cartItem.id)}
                                                                                    className="text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100 p-2 rounded-lg transition-colors"
                                                                                >
                                                                                    <Trash className="h-4 w-4" />
                                                                                </button>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                            </div>

                                                            {/* Add More Items */}
                                                            <div className="mt-8 pt-6 border-t border-gray-200">
                                                                <button
                                                                    onClick={() => setActiveTab('menu')}
                                                                    className="w-full bg-gradient-to-r from-green-50 to-green-100 border-2 border-dashed border-green-300 rounded-2xl py-6 px-6 text-green-700 hover:from-green-100 hover:to-green-200 hover:border-green-400 transition-all duration-300 flex items-center justify-center gap-3"
                                                                >
                                                                    <Plus className="h-5 w-5" />
                                                                    <span className="font-semibold">Add More Items</span>
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Customer Form & Summary - Right Column */}
                                                <div className="space-y-8">
                                                    {/* Customer Information Form */}
                                                    <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                                                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 px-6 py-5 border-b border-gray-100">
                                                            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-3">
                                                                <User className="h-5 w-5 text-purple-600" />
                                                                Customer Information
                                                            </h2>
                                                        </div>

                                                        <form onSubmit={handleCheckout} className="p-6">
                                                            <div className="space-y-6">
                                                                <div>
                                                                    <label htmlFor="customer_name" className="block text-sm font-bold text-gray-700 mb-3">
                                                                        Full Name *
                                                                    </label>
                                                                    <input
                                                                        type="text"
                                                                        id="customer_name"
                                                                        value={checkoutForm.customer_name}
                                                                        onChange={(e) => setCheckoutForm({ ...checkoutForm, customer_name: e.target.value })}
                                                                        className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-50 transition-all duration-200"
                                                                        placeholder="Enter your full name"
                                                                        required
                                                                    />
                                                                </div>

                                                                <div>
                                                                    <label htmlFor="customer_phone" className="block text-sm font-bold text-gray-700 mb-3">
                                                                        Phone Number *
                                                                    </label>
                                                                    <input
                                                                        type="tel"
                                                                        id="customer_phone"
                                                                        value={checkoutForm.customer_phone}
                                                                        onChange={(e) => setCheckoutForm({ ...checkoutForm, customer_phone: e.target.value })}
                                                                        className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-50 transition-all duration-200"
                                                                        placeholder="Enter your phone number"
                                                                        required
                                                                    />
                                                                </div>

                                                                <div>
                                                                    <label htmlFor="notes" className="block text-sm font-bold text-gray-700 mb-3">
                                                                        Special Notes
                                                                    </label>
                                                                    <textarea
                                                                        id="notes"
                                                                        value={checkoutForm.notes}
                                                                        onChange={(e) => setCheckoutForm({ ...checkoutForm, notes: e.target.value })}
                                                                        className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 bg-gray-50 transition-all duration-200"
                                                                        rows={4}
                                                                        placeholder="Any special requests, dietary restrictions, or delivery instructions..."
                                                                    />
                                                                </div>
                                                            </div>

                                                            {/* Order Summary Card */}
                                                            <div className="mt-8 bg-gradient-to-br from-blue-50 to-indigo-100 rounded-2xl p-6 border border-blue-200">
                                                                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                                                    <CreditCard className="h-5 w-5 text-blue-600" />
                                                                    Order Summary
                                                                </h3>

                                                                <div className="space-y-3">
                                                                    <div className="flex justify-between items-center">
                                                                        <span className="text-gray-600">Subtotal ({currentCartCount} items)</span>
                                                                        <span className="font-bold text-gray-800">${currentCartTotal}</span>
                                                                    </div>
                                                                    <div className="flex justify-between items-center">
                                                                        <span className="text-gray-600">Service Fee</span>
                                                                        <span className="font-bold text-green-600">Free</span>
                                                                    </div>
                                                                    <div className="flex justify-between items-center">
                                                                        <span className="text-gray-600">Tax</span>
                                                                        <span className="font-bold text-gray-800">$0.00</span>
                                                                    </div>
                                                                    <div className="border-t border-blue-300 pt-3">
                                                                        <div className="flex justify-between items-center">
                                                                            <span className="text-xl font-bold text-gray-800">Total</span>
                                                                            <span className="text-2xl font-bold text-blue-600">${currentCartTotal}</span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Place Order Button */}
                                                            <button
                                                                type="submit"
                                                                disabled={isSubmitting}
                                                                className="w-full mt-8 bg-gradient-to-r from-blue-500 via-blue-600 to-blue-700 hover:from-blue-600 hover:via-blue-700 hover:to-blue-800 text-white py-4 rounded-2xl font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:transform-none flex items-center justify-center gap-3"
                                                            >
                                                                {isSubmitting ? (
                                                                    <>
                                                                        <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                                                        Placing Order...
                                                                    </>
                                                                ) : (
                                                                    <>
                                                                        <CheckCircle className="h-5 w-5" />
                                                                        Place Order - ${currentCartTotal}
                                                                    </>
                                                                )}
                                                            </button>

                                                        </form>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Orders Tab */}
                            {activeTab === 'orders' && isAuthenticated && (
                                <div>
                                    <div className="mb-8">
                                        <h2 className="text-3xl font-bold text-gray-800 mb-2">My Orders</h2>
                                        <p className="text-gray-600">Track and view your order history</p>
                                    </div>

                                    {orders.length > 0 ? (
                                        <div className="space-y-6">
                                            {orders.map((order) => (
                                                <div key={order.id} className="bg-gray-50 bg-opacity-90 backdrop-blur-sm rounded-xl border border-gray-200 p-6">
                                                    <div className="flex justify-between items-start mb-4">
                                                        <div>
                                                            <h3 className="text-xl font-bold text-gray-800">Order #{order.order_number}</h3>
                                                            <p className="text-gray-600">{new Date(order.created_at).toLocaleDateString()}</p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-2xl font-bold text-blue-600">${order.total_amount}</p>
                                                            <p className={`text-sm font-semibold px-3 py-1 rounded-full inline-block ${order.status === 'completed' ? 'bg-green-100 text-green-800' :
                                                                order.status === 'preparing' ? 'bg-yellow-100 text-yellow-800' :
                                                                    'bg-gray-100 text-gray-800'
                                                                }`}>
                                                                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                                        <div className="flex items-center gap-2">
                                                            <User className="h-4 w-4 text-gray-400" />
                                                            <div>
                                                                <p className="text-sm text-gray-500">Customer</p>
                                                                <p className="font-semibold">{order.customer_info.name}</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <Phone className="h-4 w-4 text-gray-400" />
                                                            <div>
                                                                <p className="text-sm text-gray-500">Phone</p>
                                                                <p className="font-semibold">{order.customer_info.phone}</p>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {order.notes && (
                                                        <div className="mb-4">
                                                            <p className="text-sm text-gray-500 mb-2">Special Notes</p>
                                                            <div className="bg-white p-3 rounded-lg">
                                                                <p className="text-gray-700">{order.notes}</p>
                                                            </div>
                                                        </div>
                                                    )}

                                                    <div>
                                                        <p className="text-sm text-gray-500 mb-3">Order Items</p>
                                                        <div className="space-y-2">
                                                            {order.order_items.map((item) => (
                                                                <div key={item.id} className="flex justify-between items-center p-3 bg-white rounded-lg">
                                                                    <div>
                                                                        <p className="font-medium">{item.item_name}</p>
                                                                        <p className="text-sm text-gray-500">Qty: {item.quantity} × ${item.price}</p>
                                                                    </div>
                                                                    <p className="font-semibold">${item.total}</p>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-center py-16">
                                            <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                                            <h3 className="text-xl font-semibold text-gray-800 mb-2">No Orders Yet</h3>
                                            <p className="text-gray-600 mb-6">Your order history will appear here after you place your first order</p>
                                            <button
                                                onClick={() => setActiveTab('menu')}
                                                className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200"
                                            >
                                                Start Shopping
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Order Success Modal */}
                {showOrderSuccess && recentOrder && (
                    <div className="fixed inset-0 z-50 overflow-hidden">
                        <div className="absolute inset-0 bg-black/70" onClick={() => setShowOrderSuccess(false)} />
                        <div className="flex items-center justify-center min-h-screen p-4">
                            <div className="bg-white bg-opacity-95 backdrop-blur-sm shadow-2xl border border-gray-200 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
                                {/* Modal Header */}
                                <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-green-50 to-blue-50 bg-opacity-90 rounded-t-2xl">
                                    <div className="text-center">
                                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <CheckCircle className="h-12 w-12 text-green-600" />
                                        </div>
                                        <h2 className="text-3xl font-bold text-gray-800 mb-2">Order Confirmed!</h2>
                                        <p className="text-gray-600">Thank you for your order. We'll start preparing it right away.</p>
                                    </div>
                                </div>

                                {/* Modal Body */}
                                <div className="flex-1 overflow-y-auto p-6">
                                    <div className="bg-gray-50 rounded-xl p-6 mb-6">
                                        <div className="grid grid-cols-2 gap-4 mb-6">
                                            <div>
                                                <p className="text-sm text-gray-500">Order Number</p>
                                                <p className="font-bold text-lg">{recentOrder.order_number}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm text-gray-500">Total Amount</p>
                                                <p className="font-bold text-lg text-green-600">${recentOrder.total_amount}</p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-4 mb-6">
                                            <div className="flex items-center gap-2">
                                                <User className="h-4 w-4 text-gray-400" />
                                                <div>
                                                    <p className="text-sm text-gray-500">Customer</p>
                                                    <p className="font-semibold">{recentOrder.customer_info.name}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Phone className="h-4 w-4 text-gray-400" />
                                                <div>
                                                    <p className="text-sm text-gray-500">Phone</p>
                                                    <p className="font-semibold">{recentOrder.customer_info.phone}</p>
                                                </div>
                                            </div>
                                        </div>

                                        {recentOrder.notes && (
                                            <div className="mb-6">
                                                <p className="text-sm text-gray-500 mb-2">Special Notes</p>
                                                <div className="bg-white p-3 rounded-lg">
                                                    <p className="text-gray-700">{recentOrder.notes}</p>
                                                </div>
                                            </div>
                                        )}

                                        <div>
                                            <p className="text-sm text-gray-500 mb-3">Order Items</p>
                                            <div className="space-y-2">
                                                {recentOrder.order_items.map((item) => (
                                                    <div key={item.id} className="flex justify-between items-center p-3 bg-white rounded-lg">
                                                        <div>
                                                            <p className="font-medium">{item.item_name}</p>
                                                            <p className="text-sm text-gray-500">Qty: {item.quantity} × ${item.price}</p>
                                                        </div>
                                                        <p className="font-semibold">${item.total}</p>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Modal Footer */}
                                <div className="p-6 border-t border-gray-200 bg-gray-50 bg-opacity-90 rounded-b-2xl">
                                    <div className="flex gap-3">
                                        <button
                                            onClick={() => {
                                                setShowOrderSuccess(false);
                                                setActiveTab('menu');
                                            }}
                                            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                                        >
                                            Continue Shopping
                                        </button>
                                        <button
                                            onClick={() => setShowOrderSuccess(false)}
                                            className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 py-3 rounded-xl font-semibold transition-all duration-200"
                                        >
                                            Close
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Cart Modal */}
                {showCart && isAuthenticated && (
                    <div className="fixed inset-0 z-50 overflow-hidden">
                        <div className="absolute inset-0 bg-black/70" onClick={() => setShowCart(false)} />
                        <div className="flex items-center justify-center min-h-screen p-4">
                            <div className="bg-white bg-opacity-95 backdrop-blur-sm shadow-2xl border border-gray-200 rounded-2xl w-full max-w-md">
                                {/* Modal Header */}
                                <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-purple-50 bg-opacity-90 rounded-t-2xl">
                                    <div className="flex items-center justify-between">
                                        <h2 className="text-2xl font-bold text-gray-800">Shopping Cart</h2>
                                        <button
                                            onClick={() => setShowCart(false)}
                                            className="text-gray-400 hover:text-gray-500"
                                        >
                                            <Minus className="h-6 w-6" />
                                        </button>
                                    </div>
                                </div>

                                {/* Modal Body */}
                                <div className="p-6">
                                    {currentCartItems.length === 0 ? (
                                        <div className="text-center py-16">
                                            <ShoppingCart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                            <h3 className="text-xl font-semibold text-gray-800 mb-2">Your cart is empty</h3>
                                            <p className="text-gray-600">Add some items to get started</p>
                                            <button
                                                onClick={() => {
                                                    setShowCart(false);
                                                    setActiveTab('menu');
                                                }}
                                                className="mt-4 bg-blue-500 hover:bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 inline-flex items-center gap-2"
                                            >
                                                <ArrowLeft className="h-4 w-4" />
                                                Continue Shopping
                                            </button>
                                        </div>
                                    ) : (
                                        <div>
                                            {/* Cart Items */}
                                            <div className="space-y-4">
                                                {currentCartItems.map((cartItem) => (
                                                    <div key={cartItem.id} className="flex items-center justify-between p-4 bg-white rounded-lg shadow-md border border-gray-200">
                                                        <div className="flex items-center gap-4">
                                                            {cartItem.item.image && (
                                                                <img
                                                                    src={`/storage/${cartItem.item.image}`}
                                                                    alt={cartItem.item.name}
                                                                    className="w-16 h-16 object-cover rounded-lg"
                                                                />
                                                            )}
                                                            <div>
                                                                <h4 className="font-semibold text-gray-800">{cartItem.item.name}</h4>
                                                                <p className="text-sm text-gray-500">{cartItem.item.category.name}</p>
                                                                <p className="text-sm text-gray-500">
                                                                    ${cartItem.price} × {cartItem.quantity}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <button
                                                                onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity - 1)}
                                                                disabled={cartItem.quantity <= 1}
                                                                className="p-2 bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200 transition-all duration-200"
                                                            >
                                                                <Minus className="h-4 w-4" />
                                                            </button>
                                                            <span className="text-lg font-bold text-gray-800">{cartItem.quantity}</span>
                                                            <button
                                                                onClick={() => updateCartQuantity(cartItem.id, cartItem.quantity + 1)}
                                                                className="p-2 bg-gray-100 rounded-full text-gray-600 hover:bg-gray-200 transition-all duration-200"
                                                            >
                                                                <Plus className="h-4 w-4" />
                                                            </button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>

                                            {/* Cart Summary */}
                                            <div className="mt-6 p-4 bg-gray-50 rounded-lg shadow-md border border-gray-200">
                                                <h3 className="text-lg font-semibold text-gray-800 mb-4">Cart Summary</h3>
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-gray-600">Subtotal ({currentCartCount} items)</span>
                                                    <span className="font-semibold text-gray-800">${currentCartTotal}</span>
                                                </div>
                                                <div className="flex justify-between items-center mb-2">
                                                    <span className="text-gray-600">Service Fee</span>
                                                    <span className="font-semibold text-gray-800">$0.00</span>
                                                </div>
                                                <div className="flex justify-between items-center text-lg font-bold text-gray-800 border-t pt-2">
                                                    <span>Total</span>
                                                    <span className="text-blue-600">${currentCartTotal}</span>
                                                </div>
                                            </div>

                                            {/* Actions */}
                                            <div className="mt-4 flex flex-col gap-4">
                                                <button
                                                    onClick={goToCheckout}
                                                    className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2"
                                                >
                                                    <CreditCard className="h-5 w-5" />
                                                    Proceed to Checkout
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        currentCartItems.forEach(item => removeFromCart(item.id));
                                                    }}
                                                    className="w-full bg-red-500 hover:bg-red-600 text-white py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2"
                                                >
                                                    <Trash className="h-5 w-5" />
                                                    Remove All Items
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
