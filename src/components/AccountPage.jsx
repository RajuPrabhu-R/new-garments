import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Check,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Plus,
  ShoppingBag,
  Trash2,
  User,
} from 'lucide-react';
import { formatPrice } from '../data/products';
import ProductCard from './ProductCard';

const USER_KEY = 'garments_user_profile_v1';
const ADDR_KEY = 'garments_user_addresses_v1';

const STATUS_STYLE = {
  Processing: 'bg-[#FEF3C7] text-[#92400E]',
  Shipped: 'bg-[#DBEAFE] text-[#1E40AF]',
  Delivered: 'bg-[#DCFCE7] text-[#166534]',
  Cancelled: 'bg-[#FEE2E2] text-[#991B1B]',
};

const DEFAULT_USER = {
  name: 'Raju Prabhu',
  email: 'member@garments.co',
  phone: '+91 98765 43210',
};

const DEFAULT_ADDRESSES = [
  {
    id: 'addr-1',
    label: 'Home',
    name: 'Raju Prabhu',
    street: '14 Bandra West',
    city: 'Mumbai 400050',
    country: 'India',
  },
];

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function AccountPage({
  products = [],
  orders = [],
  wishlistIds = [],
  cartCount = 0,
  currency = 'USD',
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
  onNotify,
}) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [user, setUser] = useState(() => readJSON(USER_KEY, DEFAULT_USER));
  const [profileSaved, setProfileSaved] = useState(false);

  const [addresses, setAddresses] = useState(() => readJSON(ADDR_KEY, DEFAULT_ADDRESSES));
  const [showAddrForm, setShowAddrForm] = useState(false);
  const [newAddr, setNewAddr] = useState({ label: 'Office', name: '', street: '', city: '', country: 'India' });

  const savedProducts = useMemo(
    () => products.filter((p) => wishlistIds.includes(p.id || p.slug)),
    [products, wishlistIds]
  );

  const totalSpentUSD = useMemo(
    () =>
      orders
        .filter((o) => o.status !== 'Cancelled')
        .reduce((sum, o) => sum + (o.totalUSD || 0), 0),
    [orders]
  );

  const points = Math.max(460, Math.round(totalSpentUSD));
  const tier =
    points >= 6000 ? 'Platinum' : points >= 3000 ? 'Gold' : points >= 1000 ? 'Silver' : 'Member';
  const nextGoal = tier === 'Member' ? 1000 : tier === 'Silver' ? 3000 : tier === 'Gold' ? 6000 : points;
  const progressPct = tier === 'Platinum' ? 100 : Math.min(100, Math.round((points / nextGoal) * 100));

  const saveProfile = (e) => {
    e.preventDefault();
    try {
      localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
      // ignore storage errors
    }
    setProfileSaved(true);
    onNotify?.('Profile updated');
    window.setTimeout(() => setProfileSaved(false), 1800);
  };

  const addAddress = (e) => {
    e.preventDefault();
    if (!newAddr.street.trim()) return;
    const updated = [...addresses, { ...newAddr, id: `addr-${Date.now()}` }];
    setAddresses(updated);
    try {
      localStorage.setItem(ADDR_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
    setNewAddr({ label: 'Office', name: '', street: '', city: '', country: 'India' });
    setShowAddrForm(false);
    onNotify?.('Address saved');
  };

  const removeAddress = (id) => {
    const updated = addresses.filter((a) => a.id !== id);
    setAddresses(updated);
    try {
      localStorage.setItem(ADDR_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleSignOut = () => {
    try {
      localStorage.removeItem(USER_KEY);
    } catch {
      // ignore
    }
    onNotify?.('Signed out');
    navigate('/login');
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: Package, count: orders.length },
    { id: 'wishlist', label: 'Wishlist', icon: Bookmark, count: savedProducts.length },
    { id: 'addresses', label: 'Addresses', icon: MapPin, count: addresses.length },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <main className="min-h-screen bg-[#FAFAFA] text-[#0A0A0A] pt-[56px] lg:pt-[46px] pb-16 border-b border-black">
      {/* Dark Prestige Banner */}
      <div className="relative bg-[#0E0E0E] text-white overflow-hidden">
        <div className="absolute inset-0 rsv-grain" />
        <div className="relative z-10 max-w-[1280px] mx-auto px-4 lg:px-8 py-8 lg:py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-[4px] bg-white text-black flex items-center justify-center font-serif-rsv italic font-bold text-[19px]">
                G
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60">
                  GARMENTS Prestige · {tier} Tier
                </p>
                <h1 className="text-[20px] lg:text-[24px] font-semibold tracking-[-0.02em] leading-tight">
                  {user.name}
                </h1>
              </div>
            </div>
            <p className="text-[12px] text-white/65">{user.email}</p>
          </div>

          <div className="w-full md:w-[320px] space-y-2">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.06em]">
              <span className="text-white/65">Points Balance</span>
              <span className="font-semibold tabular-nums">
                {points.toLocaleString()} PTS
                {tier !== 'Platinum' ? ` / ${nextGoal.toLocaleString()}` : ''}
              </span>
            </div>
            <div className="h-[3px] w-full bg-white/20">
              <div
                className="h-full bg-white transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between pt-1">
              <Link to="/prestige" className="text-[11px] text-white/75 underline underline-offset-2 hover:text-white">
                View Tier Benefits
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 text-[11px] text-white/75 hover:text-white cursor-pointer"
              >
                <LogOut size={12} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dashboard Layout */}
      <div className="max-w-[1280px] mx-auto px-4 lg:px-8 pt-6 lg:pt-8">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
          {/* Sidebar / Horizontal Mobile Tabs */}
          <aside className="w-full lg:w-[230px] shrink-0 bg-white border border-[#E5E5E5] lg:sticky lg:top-[68px]">
            <nav className="flex lg:flex-col gap-1 p-2 overflow-x-auto no-scrollbar">
              {tabs.map((t) => {
                const Icon = t.icon;
                const active = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`flex items-center justify-between gap-2.5 px-3 py-2.5 text-[12px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      active
                        ? 'bg-[#0A0A0A] text-white'
                        : 'text-[#575757] hover:bg-[#F7F7F7] hover:text-[#0A0A0A]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon size={14} strokeWidth={1.6} />
                      <span>{t.label}</span>
                    </span>
                    {typeof t.count === 'number' && (
                      <span
                        className={`text-[10px] tabular-nums ${
                          active ? 'text-white/75' : 'text-[#6B6B6B]'
                        }`}
                      >
                        {t.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Content Area */}
          <div className="flex-1 min-w-0 w-full">
            {/* OVERVIEW */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {[
                    { label: 'Total Orders', value: orders.length },
                    { label: 'Saved Items', value: savedProducts.length },
                    { label: 'Items In Bag', value: cartCount },
                    { label: 'Total Spent', value: formatPrice(totalSpentUSD, currency) },
                  ].map((kpi) => (
                    <div key={kpi.label} className="bg-white border border-[#E5E5E5] p-4 lg:p-5">
                      <p className="text-[10.5px] uppercase tracking-[0.08em] text-[#6B6B6B]">
                        {kpi.label}
                      </p>
                      <p className="mt-2 text-[22px] font-semibold tracking-[-0.02em] tabular-nums">
                        {kpi.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <Link
                    to="/search"
                    className="bg-white border border-[#E5E5E5] p-4 flex items-center justify-between hover:border-black transition-colors"
                  >
                    <span className="text-[12px] font-semibold uppercase tracking-[0.06em]">
                      Browse Catalog
                    </span>
                    <span className="text-[12px]">→</span>
                  </Link>
                  <Link
                    to="/cart"
                    className="bg-white border border-[#E5E5E5] p-4 flex items-center justify-between hover:border-black transition-colors"
                  >
                    <span className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em]">
                      <ShoppingBag size={14} />
                      View Bag ({cartCount})
                    </span>
                    <span className="text-[12px]">→</span>
                  </Link>
                  <Link
                    to="/wishlist"
                    className="bg-white border border-[#E5E5E5] p-4 flex items-center justify-between hover:border-black transition-colors"
                  >
                    <span className="text-[12px] font-semibold uppercase tracking-[0.06em]">
                      Saved ({savedProducts.length})
                    </span>
                    <span className="text-[12px]">→</span>
                  </Link>
                </div>

                {/* Recent Orders */}
                <div className="bg-white border border-[#E5E5E5]">
                  <div className="px-5 py-4 border-b border-[#E5E5E5] flex items-center justify-between">
                    <h2 className="text-[12px] font-bold uppercase tracking-[0.08em]">
                      Recent Orders
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-[11px] underline underline-offset-2 text-[#575757] hover:text-black cursor-pointer"
                    >
                      View all
                    </button>
                  </div>
                  {orders.length === 0 ? (
                    <p className="p-6 text-[12px] text-[#6B6B6B]">No orders yet.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-[12px]">
                        <thead className="bg-[#FAFAFA] border-b border-[#E5E5E5] text-[10px] uppercase tracking-[0.06em] text-[#6B6B6B]">
                          <tr>
                            <th className="px-5 py-3 font-medium">Order</th>
                            <th className="px-5 py-3 font-medium">Date</th>
                            <th className="px-5 py-3 font-medium">Status</th>
                            <th className="px-5 py-3 font-medium text-right">Total</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E5E5]">
                          {orders.slice(0, 4).map((o) => (
                            <tr key={o.id} className="hover:bg-[#FAFAFA]">
                              <td className="px-5 py-3.5 font-medium tabular-nums">{o.id}</td>
                              <td className="px-5 py-3.5 text-[#6B6B6B] tabular-nums">{o.date}</td>
                              <td className="px-5 py-3.5">
                                <span
                                  className={`inline-block px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                    STATUS_STYLE[o.status] || 'bg-[#F2F2F2] text-[#575757]'
                                  }`}
                                >
                                  {o.status}
                                </span>
                              </td>
                              <td className="px-5 py-3.5 text-right font-medium tabular-nums">
                                {formatPrice(o.totalUSD, currency)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* ORDERS */}
            {activeTab === 'orders' && (
              <div className="space-y-4">
                <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Order History</h2>
                {orders.length === 0 ? (
                  <div className="bg-white border border-[#E5E5E5] p-10 text-center space-y-3">
                    <p className="text-[12px] text-[#6B6B6B]">You haven't placed any orders yet.</p>
                    <Link
                      to="/search"
                      className="inline-flex h-[38px] items-center justify-center bg-black text-white px-6 text-[11px] font-semibold uppercase tracking-[0.08em]"
                    >
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <div key={order.id} className="bg-white border border-[#E5E5E5] p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFEFEF]">
                          <div className="flex items-center gap-3">
                            <span className="text-[13px] font-semibold tabular-nums">{order.id}</span>
                            <span className="text-[11.5px] text-[#6B6B6B] tabular-nums">{order.date}</span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span
                              className={`px-2 py-0.5 text-[10px] font-semibold uppercase ${
                                STATUS_STYLE[order.status] || 'bg-[#F2F2F2] text-[#575757]'
                              }`}
                            >
                              {order.status}
                            </span>
                            <span className="text-[13px] font-semibold tabular-nums">
                              {formatPrice(order.totalUSD, currency)}
                            </span>
                          </div>
                        </div>
                        <div className="space-y-1.5 text-[12px] text-[#575757]">
                          {order.items?.map((it, idx) => (
                            <div key={idx} className="flex items-center justify-between gap-2">
                              <span>
                                {it.qty}× {it.name} — {it.color} / {it.size}
                              </span>
                              <span className="tabular-nums text-[#0A0A0A]">
                                {formatPrice(it.priceUSD * it.qty, currency)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* WISHLIST */}
            {activeTab === 'wishlist' && (
              <div className="space-y-4">
                <h2 className="text-[16px] font-semibold tracking-[-0.01em]">
                  Saved Items ({savedProducts.length})
                </h2>
                {savedProducts.length === 0 ? (
                  <div className="bg-white border border-[#E5E5E5] p-10 text-center space-y-3">
                    <p className="text-[12px] text-[#6B6B6B]">No saved pieces yet.</p>
                    <Link
                      to="/search"
                      className="inline-flex h-[38px] items-center justify-center bg-black text-white px-6 text-[11px] font-semibold uppercase tracking-[0.08em]"
                    >
                      Explore Catalog
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {savedProducts.map((p) => (
                      <ProductCard
                        key={p.id || p.slug}
                        product={p}
                        currency={currency}
                        isWishlisted
                        onToggleWishlist={onToggleWishlist}
                        onQuickView={onSelectProduct}
                        onQuickAdd={onQuickAdd}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ADDRESSES */}
            {activeTab === 'addresses' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-[16px] font-semibold tracking-[-0.01em]">Saved Addresses</h2>
                  <button
                    type="button"
                    onClick={() => setShowAddrForm((v) => !v)}
                    className="h-[34px] bg-black text-white px-3.5 text-[11px] font-medium uppercase tracking-[0.06em] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus size={13} />
                    Add Address
                  </button>
                </div>

                {showAddrForm && (
                  <form
                    onSubmit={addAddress}
                    className="bg-white border border-[#E5E5E5] p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12px]"
                  >
                    <input
                      required
                      type="text"
                      placeholder="Label (Home / Office)"
                      value={newAddr.label}
                      onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                      className="h-[38px] px-3 border border-[#D9D9D9] outline-none focus:border-black"
                    />
                    <input
                      required
                      type="text"
                      placeholder="Full Name"
                      value={newAddr.name}
                      onChange={(e) => setNewAddr({ ...newAddr, name: e.target.value })}
                      className="h-[38px] px-3 border border-[#D9D9D9] outline-none focus:border-black"
                    />
                    <input
                      required
                      type="text"
                      placeholder="Street Address"
                      value={newAddr.street}
                      onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                      className="h-[38px] px-3 border border-[#D9D9D9] outline-none focus:border-black sm:col-span-2"
                    />
                    <input
                      required
                      type="text"
                      placeholder="City & Postal Code"
                      value={newAddr.city}
                      onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                      className="h-[38px] px-3 border border-[#D9D9D9] outline-none focus:border-black"
                    />
                    <input
                      required
                      type="text"
                      placeholder="Country"
                      value={newAddr.country}
                      onChange={(e) => setNewAddr({ ...newAddr, country: e.target.value })}
                      className="h-[38px] px-3 border border-[#D9D9D9] outline-none focus:border-black"
                    />
                    <div className="sm:col-span-2 flex justify-end gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setShowAddrForm(false)}
                        className="h-[36px] px-4 border border-[#D9D9D9] text-[11px] uppercase cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="h-[36px] px-5 bg-black text-white text-[11px] font-semibold uppercase cursor-pointer"
                      >
                        Save Address
                      </button>
                    </div>
                  </form>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {addresses.map((addr) => (
                    <div
                      key={addr.id}
                      className="bg-white border border-[#E5E5E5] p-5 flex items-start justify-between gap-3"
                    >
                      <div className="space-y-1 text-[12px]">
                        <span className="inline-block bg-[#F2F2F2] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.06em]">
                          {addr.label}
                        </span>
                        <p className="font-semibold pt-1">{addr.name}</p>
                        <p className="text-[#575757]">{addr.street}</p>
                        <p className="text-[#575757]">
                          {addr.city}, {addr.country}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeAddress(addr.id)}
                        className="p-1.5 text-[#6B6B6B] hover:text-[#C81E1E] cursor-pointer"
                        aria-label="Delete address"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* PROFILE */}
            {activeTab === 'profile' && (
              <div className="bg-white border border-[#E5E5E5] p-5 lg:p-7 max-w-[560px]">
                <h2 className="text-[16px] font-semibold tracking-[-0.01em] mb-5">
                  Account Details
                </h2>
                <form onSubmit={saveProfile} className="space-y-4 text-[12px]">
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6B6B6B] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={user.name}
                      onChange={(e) => setUser({ ...user, name: e.target.value })}
                      className="w-full h-[40px] px-3 border border-[#D9D9D9] outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6B6B6B] mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={user.email}
                      onChange={(e) => setUser({ ...user, email: e.target.value })}
                      className="w-full h-[40px] px-3 border border-[#D9D9D9] outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-[#6B6B6B] mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={user.phone}
                      onChange={(e) => setUser({ ...user, phone: e.target.value })}
                      className="w-full h-[40px] px-3 border border-[#D9D9D9] outline-none focus:border-black"
                    />
                  </div>
                  <button
                    type="submit"
                    className="h-[42px] px-7 bg-black text-white text-[11px] font-semibold uppercase tracking-[0.1em] inline-flex items-center gap-2 hover:bg-[#222] cursor-pointer"
                  >
                    {profileSaved ? (
                      <>
                        <Check size={14} />
                        <span>Saved</span>
                      </>
                    ) : (
                      <span>Save Changes</span>
                    )}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
