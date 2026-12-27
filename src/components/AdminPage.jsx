import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  LayoutDashboard,
  Package,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { formatPrice, slugify } from '../data/products';
import GarmentSVG from './GarmentSVG';

const ORDER_STATUSES = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];
const CATEGORIES = ['Outerwear', 'Tailoring', 'Heavyweight', 'Knitwear', 'Trousers', 'Accessories'];
const ALL_SIZES = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36', 'OS'];
const BADGE_OPTIONS = ['', 'New', 'Restocked', 'Sale', 'Limited'];

const STATUS_STYLE = {
  Processing: 'bg-[#FEF3C7] text-[#92400E]',
  Shipped: 'bg-[#DBEAFE] text-[#1E40AF]',
  Delivered: 'bg-[#DCFCE7] text-[#166534]',
  Cancelled: 'bg-[#FEE2E2] text-[#991B1B]',
};

const TIER_STYLE = {
  Platinum: 'bg-[#0D0E0E] text-white',
  Gold: 'bg-[#FEF3C7] text-[#92400E]',
  Silver: 'bg-[#F3F4F6] text-[#374151]',
  Member: 'bg-[#F7F7F7] text-[#737373]',
};

function emptyProductForm() {
  return {
    name: '',
    sku: '',
    line: 'Garments',
    row: 'outerwear',
    category: 'Outerwear',
    gender: 'Men',
    priceUSD: '',
    compareAtUSD: '',
    stock: 10,
    badge: 'New',
    image: '',
    shortDesc: '',
    sizes: ['S', 'M', 'L', 'XL'],
    colors: [{ name: 'Jet Black', hex: '#111111' }],
  };
}

export default function AdminPage({
  products = [],
  orders = [],
  customers = [],
  currency = 'USD',
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateOrderStatus,
  onResetStore,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [productQuery, setProductQuery] = useState('');
  const [orderFilter, setOrderFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyProductForm());
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#111111');

  const stats = useMemo(() => {
    const revenue = orders
      .filter((o) => o.status !== 'Cancelled')
      .reduce((sum, o) => sum + o.totalUSD, 0);
    const lowStock = products.filter((p) => (p.stock ?? 0) <= 5);
    return {
      revenue,
      ordersCount: orders.length,
      productsCount: products.length,
      lowStock,
    };
  }, [orders, products]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) =>
      `${p.name} ${p.sku} ${p.category} ${p.line}`.toLowerCase().includes(q)
    );
  }, [products, productQuery]);

  const filteredOrders = useMemo(() => {
    if (orderFilter === 'All') return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orders, orderFilter]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyProductForm());
    setModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || '',
      sku: product.sku || '',
      line: product.line || 'Garments',
      row: product.row || 'outerwear',
      category: product.category || 'Outerwear',
      gender: product.gender || 'Men',
      priceUSD: String(product.priceUSD ?? ''),
      compareAtUSD: product.compareAtUSD ? String(product.compareAtUSD) : '',
      stock: product.stock ?? 10,
      badge: product.badge || '',
      image: product.image || '',
      shortDesc: product.shortDesc || '',
      sizes: product.sizes?.length ? [...product.sizes] : ['S', 'M', 'L', 'XL'],
      colors: product.colors?.length
        ? product.colors.map((c) => ({ ...c }))
        : [{ name: 'Jet Black', hex: '#111111' }],
    });
    setModalOpen(true);
  };

  const toggleFormSize = (size) => {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(size)
        ? prev.sizes.filter((s) => s !== size)
        : [...prev.sizes, size],
    }));
  };

  const addColorToForm = () => {
    if (!newColorName.trim()) return;
    setForm((prev) => ({
      ...prev,
      colors: [...prev.colors, { name: newColorName.trim(), hex: newColorHex }],
    }));
    setNewColorName('');
  };

  const removeColorFromForm = (index) => {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.filter((_, i) => i !== index),
    }));
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    const price = Number(form.priceUSD);
    if (!form.name.trim() || Number.isNaN(price) || price <= 0) return;
    const compareAt = form.compareAtUSD ? Number(form.compareAtUSD) : null;
    const badgeVal = form.badge || null;
    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim() || `GM-${Math.floor(100 + Math.random() * 899)}`,
      slug: slugify(form.name),
      line: form.line,
      row:
        form.line === '247'
          ? 'heavyweight'
          : form.category === 'Knitwear' || form.category === 'Trousers' || form.category === 'Accessories'
          ? 'essentials'
          : 'outerwear',
      category: form.category,
      gender: form.gender,
      priceUSD: price,
      compareAtUSD: compareAt && compareAt > price ? compareAt : null,
      stock: Math.max(0, Number(form.stock) || 0),
      badge: badgeVal,
      badgeType: badgeVal === 'Sale' ? 'sale' : badgeVal ? 'default' : null,
      image:
        form.image.trim() ||
        'https://images.unsplash.com/photo-1611817757591-c3f345024273?fm=jpg&q=80&w=1000&auto=format&fit=crop',
      shortDesc: form.shortDesc.trim() || `${form.category} piece from the FW26 collection`,
      sizes: form.sizes.length ? form.sizes : ['S', 'M', 'L', 'XL'],
      colors: form.colors.length ? form.colors : [{ name: 'Jet Black', hex: '#111111' }],
      description: form.shortDesc.trim() || `${form.name.trim()} crafted in signature heavyweight fabrication.`,
      details: ['Custom seasonal release', 'Relaxed boxy drape', 'Tonal matte hardware'],
      fabricSpec: form.line === '247' ? '480GSM Loopback Cotton' : 'Seasonal Premium Fabric',
      fit: 'Relaxed Boxy Fit',
      active: true,
    };

    if (editingId) {
      onUpdateProduct(editingId, payload);
    } else {
      onAddProduct(payload);
    }
    setModalOpen(false);
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package, count: products.length },
    { id: 'orders', label: 'Orders', icon: ShoppingBag, count: orders.length },
    { id: 'customers', label: 'Customers', icon: Users, count: customers.length },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#0D0E0E] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-[240px] shrink-0 bg-white border-b lg:border-b-0 lg:border-r border-[#EAE9E9] flex flex-col">
        <div className="h-[58px] px-5 border-b border-[#EAE9E9] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-wordmark text-[20px] font-bold tracking-[0.14em] uppercase">
              GARMENTS
            </span>
            <span className="text-[9px] font-semibold uppercase tracking-[0.12em] bg-[#0D0E0E] text-white px-1.5 py-0.5">
              Admin
            </span>
          </div>
          <Link
            to="/"
            className="lg:hidden inline-flex items-center gap-1 text-[11px] font-medium text-[#737373] hover:text-[#0D0E0E]"
          >
            Store
            <ArrowUpRight size={12} />
          </Link>
        </div>

        <nav className="flex lg:flex-col gap-1 p-3 overflow-x-auto no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2.5 text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#0D0E0E] text-white'
                    : 'text-[#575757] hover:bg-[#F7F7F7] hover:text-[#0D0E0E]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon size={15} strokeWidth={1.6} />
                  <span>{item.label}</span>
                </span>
                {typeof item.count === 'number' && (
                  <span
                    className={`text-[10px] tabular-nums ${
                      active ? 'text-white/75' : 'text-[#737373]'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex mt-auto p-4 border-t border-[#EAE9E9] flex-col gap-2">
          <Link
            to="/"
            className="flex items-center justify-between px-3 py-2 text-[12px] font-medium border border-[#EAE9E9] hover:border-[#0D0E0E] transition-colors"
          >
            <span>View Storefront</span>
            <ArrowUpRight size={14} strokeWidth={1.5} />
          </Link>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('Reset products, orders, and customers to defaults?')) {
                onResetStore();
              }
            }}
            className="px-3 py-1.5 text-left text-[11px] text-[#737373] hover:text-[#AE0200] cursor-pointer"
          >
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 lg:p-8">
        {/* OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6 max-w-[1200px]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-[20px] font-semibold tracking-[-0.02em]">Overview</h1>
                <p className="text-[12px] text-[#737373]">
                  Store performance synced with localStorage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('products');
                  openCreateModal();
                }}
                className="h-[36px] bg-[#0D0E0E] text-white px-4 text-[11px] font-medium uppercase tracking-[0.08em] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#222]"
              >
                <Plus size={14} />
                Add Product
              </button>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: 'Total Revenue', value: formatPrice(stats.revenue, currency) },
                { label: 'Total Orders', value: stats.ordersCount },
                { label: 'Active Products', value: stats.productsCount },
                {
                  label: 'Low Stock (≤5)',
                  value: stats.lowStock.length,
                  danger: stats.lowStock.length > 0,
                },
              ].map((kpi) => (
                <div key={kpi.label} className="bg-white border border-[#EAE9E9] p-5">
                  <p className="text-[11px] uppercase tracking-[0.06em] text-[#737373]">
                    {kpi.label}
                  </p>
                  <p
                    className={`mt-2 text-[24px] font-semibold tracking-[-0.02em] tabular-nums ${
                      kpi.danger ? 'text-[#AE0200]' : 'text-[#0D0E0E]'
                    }`}
                  >
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
              {/* Recent Orders */}
              <div className="xl:col-span-2 bg-white border border-[#EAE9E9]">
                <div className="px-5 py-4 border-b border-[#EAE9E9] flex items-center justify-between">
                  <h2 className="text-[12px] font-bold uppercase tracking-[0.06em]">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-[11px] underline underline-offset-2 text-[#575757] hover:text-[#0D0E0E] cursor-pointer"
                  >
                    View all
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[12px]">
                    <thead className="border-b border-[#EAE9E9] bg-[#FAFAFA] text-[10px] uppercase tracking-[0.06em] text-[#737373]">
                      <tr>
                        <th className="px-5 py-3 font-medium">Order</th>
                        <th className="px-5 py-3 font-medium">Customer</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                        <th className="px-5 py-3 font-medium text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAE9E9]">
                      {orders.slice(0, 5).map((order) => (
                        <tr key={order.id} className="hover:bg-[#FAFAFA]">
                          <td className="px-5 py-3.5 font-medium tabular-nums">{order.id}</td>
                          <td className="px-5 py-3.5">
                            <p className="font-medium">{order.customerName}</p>
                            <p className="text-[11px] text-[#737373]">{order.date}</p>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`inline-block px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.04em] ${
                                STATUS_STYLE[order.status] || 'bg-[#F7F7F7] text-[#575757]'
                              }`}
                            >
                              {order.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right font-medium tabular-nums">
                            {formatPrice(order.totalUSD, currency)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Low Stock Alerts */}
              <div className="bg-white border border-[#EAE9E9]">
                <div className="px-5 py-4 border-b border-[#EAE9E9]">
                  <h2 className="text-[12px] font-bold uppercase tracking-[0.06em]">
                    Low Stock Alerts
                  </h2>
                </div>
                {stats.lowStock.length === 0 ? (
                  <p className="p-5 text-[12px] text-[#737373]">All products are well stocked.</p>
                ) : (
                  <ul className="divide-y divide-[#EAE9E9]">
                    {stats.lowStock.map((p) => (
                      <li key={p.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="h-10 w-8 bg-[#F2F2F2] overflow-hidden shrink-0">
                            <GarmentSVG product={p} color={p.colors?.[0]} slideType="flatlay" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[12px] font-medium truncate">{p.name}</p>
                            <p className="text-[11px] text-[#AE0200] font-medium tabular-nums">
                              {p.stock ?? 0} left
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onUpdateProduct(p.id, { stock: (p.stock ?? 0) + 10 })}
                          className="shrink-0 px-2.5 py-1 border border-[#0D0E0E] text-[10px] font-semibold uppercase hover:bg-[#0D0E0E] hover:text-white transition-colors cursor-pointer"
                        >
                          +10
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {/* PRODUCTS */}
        {activeTab === 'products' && (
          <div className="space-y-5 max-w-[1200px]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-[20px] font-semibold tracking-[-0.02em]">Products</h1>
                <p className="text-[12px] text-[#737373]">
                  Edits update the storefront, search, and product pages live.
                </p>
              </div>
              <button
                type="button"
                onClick={openCreateModal}
                className="h-[36px] bg-[#0D0E0E] text-white px-4 text-[11px] font-medium uppercase tracking-[0.08em] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#222]"
              >
                <Plus size={14} />
                Add Product
              </button>
            </div>

            <div className="bg-white border border-[#EAE9E9]">
              <div className="p-4 border-b border-[#EAE9E9] flex items-center gap-2.5">
                <Search size={15} className="text-[#737373]" />
                <input
                  type="text"
                  value={productQuery}
                  onChange={(e) => setProductQuery(e.target.value)}
                  placeholder="Search by name, SKU, category..."
                  className="w-full text-[12px] outline-none bg-transparent"
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-[12px]">
                  <thead className="border-b border-[#EAE9E9] bg-[#FAFAFA] text-[10px] uppercase tracking-[0.06em] text-[#737373]">
                    <tr>
                      <th className="px-4 py-3 font-medium">Product</th>
                      <th className="px-4 py-3 font-medium">Category</th>
                      <th className="px-4 py-3 font-medium">Price</th>
                      <th className="px-4 py-3 font-medium">Stock</th>
                      <th className="px-4 py-3 font-medium">Badge</th>
                      <th className="px-4 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAE9E9]">
                    {filteredProducts.map((p) => {
                      const stock = p.stock ?? 0;
                      return (
                        <tr key={p.id} className="hover:bg-[#FAFAFA]">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="h-12 w-9 bg-[#F2F2F2] overflow-hidden shrink-0">
                                <GarmentSVG product={p} color={p.colors?.[0]} slideType="flatlay" />
                              </div>
                              <div className="min-w-0">
                                <p className="font-medium text-[#0D0E0E]">{p.name}</p>
                                <p className="text-[11px] text-[#737373]">{p.sku}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-[#575757]">
                            <p>{p.category}</p>
                            <p className="text-[11px] text-[#737373]">
                              {p.line} · {p.gender || 'Men'}
                            </p>
                          </td>
                          <td className="px-4 py-3 tabular-nums">
                            {p.compareAtUSD && (
                              <s className="text-[#737373] mr-1.5">
                                {formatPrice(p.compareAtUSD, currency)}
                              </s>
                            )}
                            <span className={p.compareAtUSD ? 'text-[#AE0200] font-medium' : 'font-medium'}>
                              {formatPrice(p.priceUSD, currency)}
                            </span>
                          </td>
                          <td className="px-4 py-3 tabular-nums">
                            <span
                              className={`inline-block px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                stock === 0
                                  ? 'bg-[#FEE2E2] text-[#991B1B]'
                                  : stock <= 5
                                  ? 'bg-[#FEF3C7] text-[#92400E]'
                                  : 'bg-[#F7F7F7] text-[#0D0E0E]'
                              }`}
                            >
                              {stock === 0 ? 'Out' : `${stock} in stock`}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-[11px] text-[#575757]">
                            {p.badge || '—'}
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditModal(p)}
                                className="p-1.5 text-[#575757] hover:text-[#0D0E0E] cursor-pointer"
                                aria-label={`Edit ${p.name}`}
                              >
                                <Pencil size={14} />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Delete "${p.name}"?`)) {
                                    onDeleteProduct(p.id);
                                  }
                                }}
                                className="p-1.5 text-[#737373] hover:text-[#AE0200] cursor-pointer"
                                aria-label={`Delete ${p.name}`}
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ORDERS */}
        {activeTab === 'orders' && (
          <div className="space-y-5 max-w-[1200px]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="text-[20px] font-semibold tracking-[-0.02em]">Orders</h1>
                <p className="text-[12px] text-[#737373]">
                  New orders placed from /cart appear here automatically.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {['All', ...ORDER_STATUSES].map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setOrderFilter(st)}
                    className={`h-[30px] px-3 text-[11px] font-medium cursor-pointer transition-colors ${
                      orderFilter === st
                        ? 'bg-[#0D0E0E] text-white'
                        : 'bg-white border border-[#EAE9E9] text-[#575757] hover:text-[#0D0E0E]'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-[#EAE9E9] overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#EAE9E9] bg-[#FAFAFA] text-[10px] uppercase tracking-[0.06em] text-[#737373]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Order</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Items</th>
                    <th className="px-4 py-3 font-medium">Total</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE9E9]">
                  {filteredOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3.5 font-medium tabular-nums">{order.id}</td>
                      <td className="px-4 py-3.5 text-[#737373] tabular-nums">{order.date}</td>
                      <td className="px-4 py-3.5">
                        <p className="font-medium">{order.customerName}</p>
                        <p className="text-[11px] text-[#737373]">{order.customerEmail}</p>
                      </td>
                      <td className="px-4 py-3.5 text-[#575757]">
                        {order.items.map((it, i) => (
                          <p key={i} className="text-[11.5px]">
                            {it.qty}× {it.name} ({it.size})
                          </p>
                        ))}
                      </td>
                      <td className="px-4 py-3.5 font-medium tabular-nums">
                        {formatPrice(order.totalUSD, currency)}
                      </td>
                      <td className="px-4 py-3.5">
                        <select
                          value={order.status}
                          onChange={(e) => onUpdateOrderStatus(order.id, e.target.value)}
                          className="border border-[#D9D9D9] bg-white px-2 py-1 text-[11px] font-medium outline-none cursor-pointer"
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CUSTOMERS */}
        {activeTab === 'customers' && (
          <div className="space-y-5 max-w-[1200px]">
            <div>
              <h1 className="text-[20px] font-semibold tracking-[-0.02em]">Customers</h1>
              <p className="text-[12px] text-[#737373]">Prestige loyalty members &amp; spend.</p>
            </div>

            <div className="bg-white border border-[#EAE9E9] overflow-x-auto">
              <table className="w-full text-left text-[12px]">
                <thead className="border-b border-[#EAE9E9] bg-[#FAFAFA] text-[10px] uppercase tracking-[0.06em] text-[#737373]">
                  <tr>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Tier</th>
                    <th className="px-4 py-3 font-medium">Points</th>
                    <th className="px-4 py-3 font-medium">Orders</th>
                    <th className="px-4 py-3 font-medium text-right">Total Spent</th>
                    <th className="px-4 py-3 font-medium text-right">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE9E9]">
                  {customers.map((cus) => (
                    <tr key={cus.id} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3.5">
                        <p className="font-medium">{cus.name}</p>
                        <p className="text-[11px] text-[#737373]">{cus.email}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.04em] ${
                            TIER_STYLE[cus.tier] || TIER_STYLE.Member
                          }`}
                        >
                          {cus.tier}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 tabular-nums">{cus.points.toLocaleString()}</td>
                      <td className="px-4 py-3.5 tabular-nums">{cus.ordersCount}</td>
                      <td className="px-4 py-3.5 text-right font-medium tabular-nums">
                        {formatPrice(cus.totalSpentUSD, currency)}
                      </td>
                      <td className="px-4 py-3.5 text-right text-[#737373] tabular-nums">
                        {cus.joined}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Add / Edit Product Slide-Over */}
      {modalOpen && (
        <div className="fixed inset-0 z-[90] flex justify-end">
          <div className="absolute inset-0 bg-black/40" onClick={() => setModalOpen(false)} />
          <div className="relative z-10 w-full max-w-[480px] h-full bg-white border-l border-[#EAE9E9] flex flex-col">
            <div className="h-[54px] px-5 border-b border-[#EAE9E9] flex items-center justify-between shrink-0">
              <h2 className="text-[12px] font-bold uppercase tracking-[0.08em]">
                {editingId ? 'Edit Product' : 'New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 text-[#575757] hover:text-[#0D0E0E] cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex-1 overflow-y-auto p-5 space-y-4 text-[12px]">
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1">
                  Product Name *
                </label>
                <input
                  required
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Heavyweight Boxy Hoodie"
                  className="w-full h-[38px] px-3 border border-[#D9D9D9] outline-none focus:border-[#0D0E0E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1">
                    SKU
                  </label>
                  <input
                    type="text"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder="GM-247-15"
                    className="w-full h-[38px] px-3 border border-[#D9D9D9] outline-none focus:border-[#0D0E0E]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1">
                    Stock *
                  </label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full h-[38px] px-3 border border-[#D9D9D9] outline-none focus:border-[#0D0E0E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full h-[38px] px-2 border border-[#D9D9D9] bg-white outline-none focus:border-[#0D0E0E]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1">
                    Line
                  </label>
                  <select
                    value={form.line}
                    onChange={(e) => setForm({ ...form, line: e.target.value })}
                    className="w-full h-[38px] px-2 border border-[#D9D9D9] bg-white outline-none focus:border-[#0D0E0E]"
                  >
                    <option value="Garments">Garments</option>
                    <option value="247">247</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1">
                    Gender
                  </label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full h-[38px] px-2 border border-[#D9D9D9] bg-white outline-none focus:border-[#0D0E0E]"
                  >
                    <option value="Men">Men</option>
                    <option value="Women">Women</option>
                    <option value="Unisex">Unisex</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1">
                    Price (USD) *
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={form.priceUSD}
                    onChange={(e) => setForm({ ...form, priceUSD: e.target.value })}
                    placeholder="210"
                    className="w-full h-[38px] px-3 border border-[#D9D9D9] outline-none focus:border-[#0D0E0E]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1">
                    Compare At
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.compareAtUSD}
                    onChange={(e) => setForm({ ...form, compareAtUSD: e.target.value })}
                    placeholder="260"
                    className="w-full h-[38px] px-3 border border-[#D9D9D9] outline-none focus:border-[#0D0E0E]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1">
                    Badge
                  </label>
                  <select
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    className="w-full h-[38px] px-2 border border-[#D9D9D9] bg-white outline-none focus:border-[#0D0E0E]"
                  >
                    {BADGE_OPTIONS.map((b) => (
                      <option key={b || 'none'} value={b}>
                        {b || 'None'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1">
                  Image URL
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    value={form.image}
                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                    placeholder="https://images.unsplash.com/..."
                    className="flex-1 h-[38px] px-3 border border-[#D9D9D9] outline-none focus:border-[#0D0E0E]"
                  />
                  {form.image && (
                    <img
                      src={form.image}
                      alt=""
                      className="h-[38px] w-[30px] object-cover bg-[#F7F7F7] border border-[#EAE9E9]"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1">
                  Short Description
                </label>
                <textarea
                  rows={2}
                  value={form.shortDesc}
                  onChange={(e) => setForm({ ...form, shortDesc: e.target.value })}
                  placeholder="Heavyweight cotton jersey cut with dropped shoulders"
                  className="w-full p-3 border border-[#D9D9D9] outline-none focus:border-[#0D0E0E] resize-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1.5">
                  Sizes
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ALL_SIZES.map((s) => {
                    const active = form.sizes.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleFormSize(s)}
                        className={`h-[28px] px-2.5 text-[11px] font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#0D0E0E] text-white'
                            : 'bg-[#F7F7F7] text-[#575757] hover:bg-[#EAE9E9]'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.06em] text-[#737373] mb-1.5">
                  Colours
                </label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {form.colors.map((c, idx) => (
                    <span
                      key={`${c.name}-${idx}`}
                      className="inline-flex items-center gap-1.5 px-2 py-1 bg-[#F7F7F7] text-[11px]"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full border border-black/20"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                      {form.colors.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeColorFromForm(idx)}
                          className="text-[#737373] hover:text-[#0D0E0E] cursor-pointer"
                        >
                          ×
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    placeholder="Colour name"
                    className="flex-1 h-[34px] px-2.5 border border-[#D9D9D9] text-[11px] outline-none"
                  />
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="h-[34px] w-[38px] border border-[#D9D9D9] p-0.5 cursor-pointer"
                  />
                  <button
                    type="button"
                    onClick={addColorToForm}
                    className="h-[34px] px-3 border border-[#0D0E0E] text-[11px] font-medium hover:bg-[#0D0E0E] hover:text-white cursor-pointer"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div className="pt-4 border-t border-[#EAE9E9] flex gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 h-[40px] border border-[#D9D9D9] text-[11px] font-semibold uppercase tracking-[0.06em] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 h-[40px] bg-[#0D0E0E] text-white text-[11px] font-semibold uppercase tracking-[0.06em] hover:bg-[#222] cursor-pointer"
                >
                  {editingId ? 'Save Changes' : 'Create Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
