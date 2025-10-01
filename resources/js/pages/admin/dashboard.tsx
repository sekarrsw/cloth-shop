import AdminLayout from "@/layouts/admin-layout";
import { useState } from "react";
import { Head, router, usePage } from "@inertiajs/react";
import { Plus, Edit, Trash2, Package, Tag, Eye, EyeOff, Clock, CheckCircle, AlertCircle, Search, Filter, Grid3X3, List, TrendingUp, Menu, X } from "lucide-react";
import AppLayout from "@/layouts/app-layout";

interface Category {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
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

interface Order {
    id: number;
    order_number: string;
    user: { name: string; email: string };
    total_amount: number;
    status: string;
    status_color: string;
    customer_info: { name: string; phone: string };
    notes: string;
    order_items: OrderItem[];
    created_at: string;
}

interface OrderItem {
    id: number;
    item_name: string;
    quantity: number;
    price: number;
    total: number;
}

interface Props {
    categories: Category[];
    items: Item[];
    orders: {
        data: Order[];
        links: any;
        meta: any;
    };
    stats: {
        todayOrders: number;
        pendingOrders: number;
        totalRevenue: number;
    };
}

export default function Dashboard({ categories, items, orders }: Props) {
    const [activeTab, setActiveTab] = useState('items');
    const [showCategoryModal, setShowCategoryModal] = useState(false);
    const [showItemModal, setShowItemModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [editingItem, setEditingItem] = useState<Item | null>(null);
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [showOrderModal, setShowOrderModal] = useState(false);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [searchTerm, setSearchTerm] = useState('');
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const [categoryForm, setCategoryForm] = useState({
        name: ''
    });

    const [itemForm, setItemForm] = useState({
        name: '',
        price: '',
        description: '',
        size: '',
        category_id: '',
        image: null as File | null
    });

    const handleCategorySubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const url = editingCategory ? `/admin/categories/${editingCategory.id}` : '/admin/categories';
        const method = editingCategory ? 'put' : 'post';

        router[method](url, categoryForm, {
            onSuccess: () => {
                setShowCategoryModal(false);
                resetCategoryForm();
            }
        });
    };

    const handleItemSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData();
        formData.append('name', itemForm.name);
        formData.append('price', itemForm.price);
        formData.append('description', itemForm.description);
        formData.append('size', itemForm.size);
        formData.append('category_id', itemForm.category_id);
        if (itemForm.image) {
            formData.append('image', itemForm.image);
        }

        const url = editingItem ? `/admin/items/${editingItem.id}` : '/admin/items';
        const method = editingItem ? 'put' : 'post';

        router[method](url, formData, {
            forceFormData: true,
            onSuccess: () => {
                setShowItemModal(false);
                resetItemForm();
            }
        });
    };

    const deleteCategory = (id: number) => {
        if (confirm('Are you sure you want to delete this category?')) {
            router.delete(`/admin/categories/${id}`);
        }
    };

    const deleteItem = (id: number) => {
        if (confirm('Are you sure you want to delete this item?')) {
            router.delete(`/admin/items/${id}`);
        }
    };

    const resetCategoryForm = () => {
        setCategoryForm({ name: '' });
        setEditingCategory(null);
    };

    const resetItemForm = () => {
        setItemForm({ name: '', price: '', description: '', size: '', category_id: '', image: null });
        setEditingItem(null);
    };

    const editCategory = (category: Category) => {
        setEditingCategory(category);
        setCategoryForm({
            name: category.name
        });
        setShowCategoryModal(true);
    };

    const editItem = (item: Item) => {
        setEditingItem(item);
        setItemForm({
            name: item.name,
            price: item.price.toString(),
            description: item.description,
            size: item.size,
            category_id: item.category_id.toString(),
            image: null
        });
        setShowItemModal(true);
    };

    const updateOrderStatus = (orderId: number, status: string) => {
        router.put(`/admin/orders/${orderId}/status`, { status }, {
            onSuccess: () => {
                setShowOrderModal(false);
            }
        });
    };

    const viewOrder = (order: Order) => {
        setSelectedOrder(order);
        setShowOrderModal(true);
    };

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const filteredCategories = categories.filter(category =>
        category.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const sizeOptions = ['xs', 's', 'm', 'l', 'xl', 'xxl'];

    const tabs = [
        { id: 'items', label: 'Menu Items', icon: Package, description: 'Clothing Items' },
        { id: 'categories', label: 'Categories', icon: Tag, description: 'Product Categories' },
        { id: 'orders', label: 'Orders', icon: CheckCircle, description: 'Manage Orders' },
    ];

    return (
        <>
            <Head title="Admin Dashboard" />
            <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex">
                {/* Sidebar */}
                <div className={`fixed inset-y-0 left-0 z-50 w-80 bg-gradient-to-b from-gray-900 to-gray-800 border-r border-gray-700 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0`}>
                    <div className="flex flex-col h-full">
                        {/* Sidebar Header */}
                        <div className="flex items-center justify-between p-6 border-b border-gray-700">
                            <div>
                                <h2 className="text-2xl font-bold text-white">Admin Panel</h2>
                                <p className="text-sm text-gray-400">Clothing Shop Management</p>
                            </div>
                            <button
                                onClick={() => setSidebarOpen(false)}
                                className="lg:hidden text-gray-400 hover:text-white p-2"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>


                        {/* Navigation Menu */}
                        <div className="flex-1 px-6 mt-8">
                            <div className="space-y-2">
                                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Navigation</p>
                                {tabs.map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => {
                                            setActiveTab(tab.id);
                                            setSidebarOpen(false);
                                        }}
                                        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 text-left ${
                                            activeTab === tab.id
                                                ? 'bg-gradient-to-r from-purple-600 to-purple-700 text-white shadow-lg'
                                                : 'text-gray-400 hover:text-white hover:bg-gray-700'
                                        }`}
                                    >
                                        <tab.icon className="h-5 w-5 flex-shrink-0" />
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium">{tab.label}</p>
                                            <p className="text-xs opacity-75 truncate">{tab.description}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Logout Button */}
                        <div className="p-6 border-t border-gray-700">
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
                                    className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-xl font-semibold transition-all duration-200 shadow-lg hover:shadow-xl"
                                >
                                    Logout
                                </button>
                            </form>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="flex-1 lg:ml-0">
                    {/* Top Header for Mobile */}
                    <div className="lg:hidden bg-gray-800 border-b border-gray-700 p-4">
                        <div className="flex items-center justify-between">
                            <button
                                onClick={() => setSidebarOpen(true)}
                                className="text-gray-400 hover:text-white p-2"
                            >
                                <Menu className="h-6 w-6" />
                            </button>
                            <h1 className="text-xl font-bold text-white">Admin Dashboard</h1>
                            <div className="w-10"></div>
                        </div>
                    </div>

                    {/* Main Content Area */}
                    <div className="p-6 lg:p-8">
                        {/* Page Header */}
                        <div className="mb-8">
                            <h1 className="text-3xl lg:text-4xl font-bold text-white mb-2">
                                {tabs.find(tab => tab.id === activeTab)?.label || 'Dashboard'}
                            </h1>
                            <p className="text-gray-400">
                                {tabs.find(tab => tab.id === activeTab)?.description || 'Manage your cloth business'}
                            </p>
                        </div>

                        {/* Tab Content */}
                        <div className="bg-gray-800 rounded-2xl shadow-xl">
                            <div className="p-6 lg:p-8">

                                {/* Orders Tab */}
                                {activeTab === 'orders' && (
                                    <div>
                                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 space-y-4 lg:space-y-0">
                                            <div>
                                                <h2 className="text-2xl font-bold text-white mb-2">Orders Management</h2>
                                                <p className="text-gray-400">Track and manage customer orders</p>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <div className="relative">
                                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                                    <input
                                                        type="text"
                                                        placeholder="Search orders..."
                                                        className="bg-gray-700 text-white pl-10 pr-4 py-3 rounded-lg border border-gray-600 focus:border-purple-400 focus:outline-none w-64"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-gray-700 rounded-xl overflow-hidden">
                                            <div className="overflow-x-auto">
                                                <table className="min-w-full divide-y divide-gray-600">
                                                    <thead className="bg-gray-800">
                                                        <tr>
                                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Order</th>
                                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Customer</th>
                                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Total</th>
                                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Status</th>
                                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Date</th>
                                                            <th className="px-6 py-4 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">Actions</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-gray-600">
                                                        {orders.data.map((order) => (
                                                            <tr key={order.id} className="hover:bg-gray-600 transition-colors">
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <div className="font-medium text-white">{order.order_number}</div>
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <div className="text-white">{order.customer_info.name}</div>
                                                                    <div className="text-gray-400 text-sm">{order.customer_info.phone}</div>
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <div className="text-white font-semibold">${order.total_amount}</div>
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <span className={`inline-flex px-3 py-1 text-xs font-semibold rounded-full ${order.status_color}`}>
                                                                        {order.status}
                                                                    </span>
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap text-gray-400">
                                                                    {new Date(order.created_at).toLocaleDateString()}
                                                                </td>
                                                                <td className="px-6 py-4 whitespace-nowrap">
                                                                    <div className="flex items-center space-x-2">
                                                                        <button
                                                                            onClick={() => viewOrder(order)}
                                                                            className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-1"
                                                                        >
                                                                            <Eye className="h-4 w-4" />
                                                                            <span>View</span>
                                                                        </button>
                                                                    </div>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* Categories Tab */}
                                {activeTab === 'categories' && (
                                    <div>
                                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 space-y-4 lg:space-y-0">
                                            <div>
                                                <h2 className="text-2xl font-bold text-white mb-2">Categories Management</h2>
                                                <p className="text-gray-400">Organize your menu items by categories</p>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <div className="relative">
                                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                                    <input
                                                        type="text"
                                                        placeholder="Search categories..."
                                                        value={searchTerm}
                                                        onChange={(e) => setSearchTerm(e.target.value)}
                                                        className="bg-gray-700 text-white pl-10 pr-4 py-3 rounded-lg border border-gray-600 focus:border-purple-400 focus:outline-none"
                                                    />
                                                </div>
                                                <button
                                                    onClick={() => setShowCategoryModal(true)}
                                                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-all duration-200"
                                                >
                                                    <Plus className="h-4 w-4" />
                                                    <span>Add Category</span>
                                                </button>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                            {filteredCategories.map((category) => (
                                                <div key={category.id} className="bg-gray-700 rounded-xl p-6 hover:bg-gray-600 transition-all duration-200 border border-gray-600">
                                                    <div className="flex items-center justify-between mb-4">
                                                        <div>
                                                            <h3 className="font-semibold text-white text-lg">{category.name}</h3>
                                                            <p className="text-gray-400 text-sm">
                                                                {items.filter(item => item.category_id === category.id).length} items
                                                            </p>
                                                            <p className="text-gray-500 text-xs mt-1">
                                                                Created: {new Date(category.created_at).toLocaleDateString()}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex justify-end space-x-2">
                                                        <button
                                                            onClick={() => editCategory(category)}
                                                            className="text-blue-400 hover:text-blue-300 p-2 rounded-lg hover:bg-gray-600 transition-colors"
                                                        >
                                                            <Edit className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => deleteCategory(category.id)}
                                                            className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-gray-600 transition-colors"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Items Tab */}
                                {activeTab === 'items' && (
                                    <div>
                                        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 space-y-4 lg:space-y-0">
                                            <div>
                                                <h2 className="text-2xl font-bold text-white mb-2">Menu Items</h2>
                                                <p className="text-gray-400">Manage your clothing items</p>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <div className="relative">
                                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                                    <input
                                                        type="text"
                                                        placeholder="Search items..."
                                                        value={searchTerm}
                                                        onChange={(e) => setSearchTerm(e.target.value)}
                                                        className="bg-gray-700 text-white pl-10 pr-4 py-3 rounded-lg border border-gray-600 focus:border-purple-400 focus:outline-none"
                                                    />
                                                </div>
                                                <div className="flex bg-gray-700 rounded-lg">
                                                    <button
                                                        onClick={() => setViewMode('grid')}
                                                        className={`p-3 rounded-l-lg transition-colors ${viewMode === 'grid' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
                                                    >
                                                        <Grid3X3 className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => setViewMode('list')}
                                                        className={`p-3 rounded-r-lg transition-colors ${viewMode === 'list' ? 'bg-purple-600 text-white' : 'text-gray-400 hover:text-white'}`}
                                                    >
                                                        <List className="h-4 w-4" />
                                                    </button>
                                                </div>
                                                <button
                                                    onClick={() => setShowItemModal(true)}
                                                    className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg flex items-center space-x-2 transition-all duration-200"
                                                >
                                                    <Plus className="h-4 w-4" />
                                                    <span>Add Item</span>
                                                </button>
                                            </div>
                                        </div>

                                        <div className={`grid gap-6 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
                                            {filteredItems.map((item) => (
                                                <div key={item.id} className="bg-gray-700 rounded-xl overflow-hidden hover:bg-gray-600 transition-all duration-200 border border-gray-600">
                                                    {item.image && (
                                                        <div className="h-48 bg-gray-600 overflow-hidden">
                                                            <img
                                                                src={`/storage/${item.image}`}
                                                                alt={item.name}
                                                                className="w-full h-full object-cover"
                                                            />
                                                        </div>
                                                    )}
                                                    <div className="p-6">
                                                        <div className="flex justify-between items-start mb-3">
                                                            <div>
                                                                <h3 className="font-semibold text-white text-lg">{item.name}</h3>
                                                                <p className="text-purple-400 font-bold text-xl">${item.price}</p>
                                                            </div>
                                                            <span className="bg-purple-600 text-white text-xs px-2 py-1 rounded-full">
                                                                {item.size}
                                                            </span>
                                                        </div>
                                                        <p className="text-gray-400 text-sm mb-3">{item.description}</p>
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-gray-500 text-sm">{item.category.name}</span>
                                                            <div className="flex space-x-2">
                                                                <button
                                                                    onClick={() => editItem(item)}
                                                                    className="text-blue-400 hover:text-blue-300 p-2 rounded-lg hover:bg-gray-600 transition-colors"
                                                                >
                                                                    <Edit className="h-4 w-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() => deleteItem(item.id)}
                                                                    className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-gray-600 transition-colors"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Overlay for mobile sidebar */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    ></div>
                )}

                {/* Category Modal */}
                {showCategoryModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
                        <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-md border border-gray-700 mx-4">
                            <h3 className="text-2xl font-bold text-white mb-6">
                                {editingCategory ? 'Edit Category' : 'Add New Category'}
                            </h3>
                            <form onSubmit={handleCategorySubmit}>
                                <div className="mb-6">
                                    <label className="block text-sm font-medium text-gray-300 mb-3">
                                        Category Name
                                    </label>
                                    <input
                                        type="text"
                                        value={categoryForm.name}
                                        onChange={(e) => setCategoryForm({ ...categoryForm, name: e.target.value })}
                                        className="w-full bg-gray-700 text-white border border-gray-600 rounded-lg px-4 py-3 focus:border-purple-400 focus:outline-none"
                                        placeholder="Enter category name"
                                        required
                                    />
                                </div>
                                <div className="flex justify-end space-x-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowCategoryModal(false);
                                            resetCategoryForm();
                                        }}
                                        className="px-6 py-3 text-gray-400 hover:text-white transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-all duration-200"
                                    >
                                        {editingCategory ? 'Update' : 'Create'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Item Modal */}
                {showItemModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
                        <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-lg border border-gray-700 max-h-[90vh] overflow-y-auto mx-4">
                            <h3 className="text-2xl font-bold text-white mb-6">
                                {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
                            </h3>
                            <form onSubmit={handleItemSubmit} className="space-y-6">
                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-3">Item Name</label>
                                    <input
                                        type="text"
                                        value={itemForm.name}
                                        onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                                        className="w-full bg-gray-700 text-white border border-gray-600 rounded-lg px-4 py-3 focus:border-purple-400 focus:outline-none"
                                        required
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-3">Price</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            value={itemForm.price}
                                            onChange={(e) => setItemForm({ ...itemForm, price: e.target.value })}
                                            className="w-full bg-gray-700 text-white border border-gray-600 rounded-lg px-4 py-3 focus:border-purple-400 focus:outline-none"
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-300 mb-3">Size</label>
                                        <select
                                            value={itemForm.size}
                                            onChange={(e) => setItemForm({ ...itemForm, size: e.target.value })}
                                            className="w-full bg-gray-700 text-white border border-gray-600 rounded-lg px-4 py-3 focus:border-purple-400 focus:outline-none"
                                            required
                                        >
                                            <option value="">Select Size</option>
                                            {sizeOptions.map((size) => (
                                                <option key={size} value={size}>{size}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-3">Category</label>
                                    <select
                                        value={itemForm.category_id}
                                        onChange={(e) => setItemForm({ ...itemForm, category_id: e.target.value })}
                                        className="w-full bg-gray-700 text-white border border-gray-600 rounded-lg px-4 py-3 focus:border-purple-400 focus:outline-none"
                                        required
                                    >
                                        <option value="">Select Category</option>
                                        {categories.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-3">Description</label>
                                    <textarea
                                        value={itemForm.description}
                                        onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                                        className="w-full bg-gray-700 text-white border border-gray-600 rounded-lg px-4 py-3 focus:border-purple-400 focus:outline-none"
                                        rows={3}
                                        placeholder="Enter item description"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-300 mb-3">Image</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => setItemForm({ ...itemForm, image: e.target.files?.[0] || null })}
                                        className="w-full bg-gray-700 text-white border border-gray-600 rounded-lg px-4 py-3 focus:border-purple-400 focus:outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700"
                                    />
                                </div>

                                <div className="flex justify-end space-x-4 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowItemModal(false);
                                            resetItemForm();
                                        }}
                                        className="px-6 py-3 text-gray-400 hover:text-white transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg transition-all duration-200"
                                    >
                                        {editingItem ? 'Update' : 'Create'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {/* Order Detail Modal */}
                {showOrderModal && selectedOrder && (
                    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
                        <div className="bg-gray-800 rounded-2xl p-8 w-full max-w-3xl max-h-[80vh] overflow-y-auto border border-gray-700 mx-4">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-2xl font-bold text-white">Order Details</h3>
                                <button
                                    onClick={() => setShowOrderModal(false)}
                                    className="text-gray-400 hover:text-white text-2xl"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                <div className="bg-gray-700 rounded-xl p-4">
                                    <p className="text-gray-400 text-sm">Order Number</p>
                                    <p className="font-semibold text-white text-lg">{selectedOrder.order_number}</p>
                                </div>
                                <div className="bg-gray-700 rounded-xl p-4">
                                    <p className="text-gray-400 text-sm">Customer</p>
                                    <p className="font-semibold text-white">{selectedOrder.customer_info.name}</p>
                                    <p className="text-gray-400 text-sm">{selectedOrder.customer_info.phone}</p>
                                </div>
                                <div className="bg-gray-700 rounded-xl p-4">
                                    <p className="text-gray-400 text-sm">Status</p>
                                    <span className={`inline-flex px-3 py-1 text-sm font-semibold rounded-full ${selectedOrder.status_color}`}>
                                        {selectedOrder.status}
                                    </span>
                                </div>
                                <div className="bg-gray-700 rounded-xl p-4">
                                    <p className="text-gray-400 text-sm">Total Amount</p>
                                    <p className="font-bold text-white text-2xl">${selectedOrder.total_amount}</p>
                                </div>
                            </div>

                            {selectedOrder.notes && (
                                <div className="mb-6">
                                    <p className="text-gray-400 text-sm mb-2">Order Notes</p>
                                    <div className="bg-gray-700 p-4 rounded-xl">
                                        <p className="text-white">{selectedOrder.notes}</p>
                                    </div>
                                </div>
                            )}

                            <div className="mb-6">
                                <p className="text-gray-400 text-sm mb-4">Order Items</p>
                                <div className="space-y-3">
                                    {selectedOrder.order_items.map((item) => (
                                        <div key={item.id} className="flex justify-between items-center p-4 bg-gray-700 rounded-xl">
                                            <div>
                                                <p className="font-medium text-white">{item.item_name}</p>
                                                <p className="text-gray-400 text-sm">Quantity: {item.quantity} × ${item.price}</p>
                                            </div>
                                            <p className="font-semibold text-purple-400 text-lg">${item.total}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <select
                                    onChange={(e) => updateOrderStatus(selectedOrder.id, e.target.value)}
                                    value={selectedOrder.status}
                                    className="flex-1 bg-gray-700 text-white border border-gray-600 rounded-lg px-4 py-3 focus:border-purple-400 focus:outline-none"
                                >
                                    <option value="pending">Pending</option>
                                    <option value="confirmed">Confirmed</option>
                                    <option value="preparing">Preparing</option>
                                    <option value="ready">Ready</option>
                                    <option value="completed">Completed</option>
                                    <option value="cancelled">Cancelled</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
