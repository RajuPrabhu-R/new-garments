import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Check, ChevronDown, ChevronRight, Lock, Minus, Plus, Trash2 } from 'lucide-react';
import { PRODUCTS, formatPrice, getProductPath } from '../data/products';
import GarmentSVG from './GarmentSVG';
import { SectionSpinner } from './SectionLoader';

const FREE_SHIPPING_THRESHOLD_USD = 300;
const PAYMENT_METHODS = [
  'AMEX',
  'Apple Pay',
  'Diners',
  'Discover',
  'G Pay',
  'Maestro',
  'Mastercard',
  'PayPal',
  'Shop Pay',
  'UnionPay',
  'Visa',
];

export default function CartPage({
  products = PRODUCTS,
  items = [],
  currency,
  wishlistIds = [],
  onToggleWishlist,
  onUpdateQty,
  onRemove,
  onPlaceOrder,
  onClearCart,
  onQuickAdd,
}) {
  const [shippingOpen, setShippingOpen] = useState(false);
  const [checkedOut, setCheckedOut] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoError, setPromoError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 300);
    return () => window.clearTimeout(timer);
  }, []);

  const totalCount = items.reduce((acc, i) => acc + i.qty, 0);
  const subtotalOriginalUSD = items.reduce(
    (sum, item) => sum + (item.product.compareAtUSD || item.product.priceUSD) * item.qty,
    0
  );
  const rawTotalUSD = items.reduce((sum, item) => sum + item.product.priceUSD * item.qty, 0);
  const promoDiscountUSD = promoCode ? Math.round(rawTotalUSD * 0.1) : 0;
  const totalUSD = Math.max(0, rawTotalUSD - promoDiscountUSD);
  const discountUSD = Math.max(0, subtotalOriginalUSD - totalUSD);
  const remainingUSD = Math.max(0, FREE_SHIPPING_THRESHOLD_USD - totalUSD);
  const shippingPct = Math.min(100, (totalUSD / FREE_SHIPPING_THRESHOLD_USD) * 100);

  const upsellProducts = useMemo(() => {
    const inCartIds = new Set(items.map((i) => i.product.id));
    return products.filter((p) => !inCartIds.has(p.id)).slice(0, 4);
  }, [products, items]);

  const handleApplyPromo = (e) => {
    e?.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'VAULT10' || code === 'WELCOME10') {
      setPromoCode(code);
      setPromoError('');
    } else {
      setPromoError('Try VAULT10 or WELCOME10');
    }
  };

  const handleCheckout = () => {
    onPlaceOrder?.(items, totalUSD);
    setCheckedOut(true);
    window.setTimeout(() => {
      onClearCart?.();
    }, 1800);
  };

  return (
    <main className="min-h-[calc(100svh-56px)] lg:min-h-[calc(100svh-46px)] mt-[56px] lg:mt-[46px] bg-white text-[#0D0E0E] border-b border-black">
      <div className="max-w-[1160px] mx-auto px-4 lg:px-8 py-6 lg:py-10">
        {loading ? (
          <SectionSpinner label="Loading bag..." />
        ) : checkedOut ? (
          <div className="py-24 text-center space-y-4 max-w-[460px] mx-auto">
            <div className="mx-auto flex h-12 w-12 items-center justify-center bg-[#0D0E0E] text-white">
              <Check size={20} strokeWidth={1.6} />
            </div>
            <h1 className="text-[16px] font-semibold uppercase tracking-[0.06em]">
              Order Confirmed
            </h1>
            <p className="text-[12.5px] text-[#737373]">
              Thank you for your order. Track it anytime inside your account dashboard.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
              <Link
                to="/account"
                className="inline-flex h-[40px] items-center justify-center bg-black px-6 text-[11px] font-semibold uppercase tracking-[0.08em] text-white"
              >
                View Orders
              </Link>
              <Link
                to="/search"
                className="inline-flex h-[40px] items-center justify-center border border-black px-6 text-[11px] font-semibold uppercase tracking-[0.08em] text-black"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="max-w-[920px] mx-auto">
            {/* Empty State Header */}
            <div className="py-8 lg:py-12 text-center space-y-4">
              <h1 className="text-[16px] lg:text-[18px] font-semibold uppercase tracking-[0.04em] text-[#0D0E0E]">
                Your Cart Is Empty
              </h1>
              <p className="text-[12.5px] text-[#737373]">
                Explore the Winter Vault Sale and 247 essentials to fill your bag.
              </p>
              <Link
                to="/search"
                className="inline-flex h-[38px] items-center justify-center bg-black px-7 text-[11px] font-semibold leading-none uppercase tracking-[0.08em] text-white hover:bg-[#1f1f1f] transition-colors"
              >
                Explore New Arrivals
              </Link>
            </div>

            {/* Responsive Upsell Grid */}
            <section className="py-8 border-t border-[#EAE9E9]">
              <h2 className="text-[12px] leading-[1.3] font-semibold uppercase tracking-[0.08em] text-black mb-5">
                You May Also Like
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {upsellProducts.map((p) => (
                  <Link key={p.id} to={getProductPath(p)} className="group block min-w-0">
                    <div className="aspect-[3/4] bg-[#F7F7F7] rounded-[2px] overflow-hidden">
                      <GarmentSVG
                        product={p}
                        color={p.colors?.[0]}
                        slideType="flatlay"
                        className="rep-img"
                      />
                    </div>
                    <p className="mt-2.5 text-[12px] leading-[1.3] font-medium text-[#0D0E0E] truncate">
                      {p.name}
                    </p>
                    <div className="mt-0.5 flex items-center gap-x-2 text-[12px] leading-[1.3] tabular-nums">
                      {p.compareAtUSD && (
                        <s className="text-black/54">{formatPrice(p.compareAtUSD, currency)}</s>
                      )}
                      <span className={p.compareAtUSD ? 'text-[#AE0200]' : 'text-[#0D0E0E]'}>
                        {formatPrice(p.priceUSD, currency)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Responsive 2-Column Filled Cart */}
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 lg:gap-12 items-start">
              {/* LEFT: Cart Items */}
              <div className="min-w-0">
                <div className="flex items-baseline justify-between gap-3 pb-4 border-b border-[#E5E5E5]">
                  <div className="flex items-baseline gap-2">
                    <h1 className="text-[16px] lg:text-[20px] font-semibold uppercase tracking-[-0.01em]">
                      Your Cart
                    </h1>
                    <span className="text-[12px] text-[#757575] tabular-nums">
                      ({totalCount} {totalCount === 1 ? 'item' : 'items'})
                    </span>
                  </div>
                  <Link
                    to="/search"
                    className="text-[11px] font-medium uppercase tracking-[0.06em] underline underline-offset-4 text-[#575757] hover:text-black"
                  >
                    Continue Shopping
                  </Link>
                </div>

                {/* Free-Shipping Bar */}
                <div className="py-4 space-y-2 border-b border-[#EFEFEF]">
                  <p className="text-[12px] text-black">
                    {remainingUSD === 0
                      ? 'You have unlocked free express shipping.'
                      : `You're ${formatPrice(remainingUSD, currency)} away from free express shipping.`}
                  </p>
                  <div className="relative h-[3px] flex items-center">
                    <div className="h-px w-full rounded-[2px] bg-[#A36A00]/40" />
                    <div
                      className="absolute left-0 h-[3px] rounded-[2px] bg-[#A36A00] transition-all duration-300"
                      style={{ width: `${shippingPct}%` }}
                    />
                  </div>
                </div>

                {/* Line Items */}
                <ul className="divide-y divide-[#EFEFEF]">
                  {items.map((item) => {
                    const isSaved = wishlistIds.includes(item.product.id);
                    const hasSale =
                      item.product.compareAtUSD &&
                      item.product.compareAtUSD > item.product.priceUSD;

                    return (
                      <li key={item.key} className="relative flex gap-4 py-5">
                        <Link
                          to={getProductPath(item.product)}
                          className="w-[96px] h-[124px] sm:w-[110px] sm:h-[138px] shrink-0 overflow-hidden rounded-[2px] bg-[#F7F7F7]"
                        >
                          <GarmentSVG
                            product={item.product}
                            color={
                              item.product.colors?.find((c) => c.name === item.color) ||
                              item.product.colors?.[0]
                            }
                            slideType="flatlay"
                          />
                        </Link>

                        <div className="flex flex-1 flex-col justify-between min-w-0">
                          <div className="space-y-1.5">
                            <h3 className="text-[13px] font-medium pr-12 text-black leading-snug">
                              <Link
                                to={getProductPath(item.product)}
                                className="hover:underline underline-offset-2"
                              >
                                {item.product.name}
                              </Link>
                            </h3>

                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#757575]">
                              <span className="uppercase">Size: {item.size}</span>
                              <span className="capitalize">{item.color}</span>
                            </div>

                            <div className="flex items-center gap-2 text-[12.5px] tabular-nums pt-0.5">
                              {hasSale && (
                                <s className="text-black/45">
                                  {formatPrice(item.product.compareAtUSD * item.qty, currency)}
                                </s>
                              )}
                              <span className={hasSale ? 'text-[#AE0200] font-medium' : 'font-medium text-black'}>
                                {formatPrice(item.product.priceUSD * item.qty, currency)}
                              </span>
                            </div>
                          </div>

                          {/* Quantity + Actions */}
                          <div className="flex items-center justify-between pt-3">
                            <div className="inline-flex items-center border border-[#D9D9D9]">
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, -1)}
                                className="flex h-8 w-8 items-center justify-center text-black hover:bg-[#F7F7F7] cursor-pointer"
                                aria-label="Decrease quantity"
                              >
                                <Minus size={12} strokeWidth={1.6} />
                              </button>
                              <span className="w-8 text-center text-[12px] font-medium tabular-nums">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQty(item.key, 1)}
                                className="flex h-8 w-8 items-center justify-center text-black hover:bg-[#F7F7F7] cursor-pointer"
                                aria-label="Increase quantity"
                              >
                                <Plus size={12} strokeWidth={1.6} />
                              </button>
                            </div>

                            <div className="flex items-center gap-3 sm:absolute sm:top-5 sm:right-0">
                              <button
                                type="button"
                                onClick={() => onToggleWishlist?.(item.product.id)}
                                className="p-1 text-black hover:opacity-60 cursor-pointer"
                                aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
                              >
                                <Bookmark
                                  size={15}
                                  strokeWidth={1.35}
                                  fill={isSaved ? '#0D0E0E' : 'none'}
                                />
                              </button>
                              <button
                                type="button"
                                onClick={() => onRemove(item.key)}
                                className="p-1 text-[#757575] hover:text-[#AE0200] cursor-pointer"
                                aria-label="Remove item"
                              >
                                <Trash2 size={15} strokeWidth={1.35} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

              {/* RIGHT: Sticky Order Summary */}
              <aside className="lg:sticky lg:top-[76px] space-y-4">
                <div className="bg-[#FAFAFA] border border-[#E5E5E5] p-5 space-y-4">
                  <h2 className="text-[12px] font-bold uppercase tracking-[0.08em]">
                    Order Summary
                  </h2>

                  {/* Promo Code */}
                  <form onSubmit={handleApplyPromo} className="space-y-1.5">
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Promo (VAULT10 / WELCOME10)"
                        className="flex-1 min-w-0 h-[38px] px-3 border border-[#D9D9D9] bg-white text-[11px] uppercase outline-none focus:border-black"
                      />
                      <button
                        type="submit"
                        className="h-[38px] px-4 bg-[#0A0A0A] text-white text-[10px] font-semibold uppercase tracking-[0.08em] shrink-0 cursor-pointer"
                      >
                        Apply
                      </button>
                    </div>
                    {promoCode && (
                      <p className="text-[11px] text-[#15803D] font-medium">
                        Code {promoCode} applied — extra 10% off.
                      </p>
                    )}
                    {promoError && (
                      <p className="text-[11px] text-[#AE0200]">{promoError}</p>
                    )}
                  </form>

                  {/* Totals */}
                  <div className="space-y-2 pt-2 border-t border-[#E5E5E5] text-[12px] tabular-nums">
                    <div className="flex items-center justify-between">
                      <span className="text-[#575757]">Subtotal</span>
                      <span>{formatPrice(subtotalOriginalUSD, currency)}</span>
                    </div>
                    {discountUSD > 0 && (
                      <div className="flex items-center justify-between text-[#AE0200]">
                        <span>Discount</span>
                        <span>-{formatPrice(discountUSD, currency)}</span>
                      </div>
                    )}
                    <div className="flex items-center justify-between">
                      <span className="text-[#575757]">Shipping</span>
                      <span>{remainingUSD === 0 ? 'FREE' : 'Calculated at checkout'}</span>
                    </div>
                    <div className="flex items-center justify-between text-[14px] font-semibold pt-2 border-t border-[#E5E5E5]">
                      <span>Total</span>
                      <span>{formatPrice(totalUSD, currency)}</span>
                    </div>
                  </div>

                  {/* Checkout CTA */}
                  <button
                    type="button"
                    onClick={handleCheckout}
                    className="h-12 w-full bg-[#0D0E0E] rounded-[2px] text-[12px] font-medium uppercase tracking-[0.08em] text-white flex items-center justify-center gap-1.5 hover:bg-[#222222] transition-colors cursor-pointer"
                  >
                    <Lock size={13} strokeWidth={1.7} />
                    <span>Secure Checkout</span>
                  </button>

                  {/* Payment Badges */}
                  <div className="flex flex-wrap items-center justify-center gap-1 pt-1">
                    {PAYMENT_METHODS.map((pm) => (
                      <span
                        key={pm}
                        className="inline-flex h-[18px] items-center justify-center rounded-[2px] border border-[#E5E5E5] bg-white px-1.5 text-[8px] font-semibold tracking-[0.02em] text-[#404040]"
                      >
                        {pm}
                      </span>
                    ))}
                  </div>

                  {/* Shipping & Returns Accordion */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => setShippingOpen((v) => !v)}
                      className="w-full py-2.5 border-t border-[#E5E5E5] flex items-center justify-between text-[11.5px] text-black cursor-pointer"
                    >
                      <span>Shipping &amp; Returns</span>
                      {shippingOpen ? (
                        <ChevronDown size={16} strokeWidth={1.4} />
                      ) : (
                        <ChevronRight size={16} strokeWidth={1.4} />
                      )}
                    </button>
                    {shippingOpen && (
                      <p className="pb-2 text-[11.5px] leading-relaxed text-[#737373]">
                        Express worldwide delivery in 2–4 business days. Free returns and exchanges within 30 days.
                      </p>
                    )}
                  </div>

                  <div className="text-[10px] leading-[1.4] text-[#757575] text-center space-y-0.5">
                    <p>Duties &amp; Taxes calculated at checkout.</p>
                    <p>Gift cards &amp; promotional codes applied at checkout.</p>
                  </div>
                </div>
              </aside>
            </div>

            {/* Responsive Upsell Section */}
            <section className="pt-10 border-t border-[#EAE9E9]">
              <h2 className="text-[12px] font-semibold uppercase tracking-[0.08em] text-black mb-5">
                You May Also Like
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {upsellProducts.map((p) => (
                  <div key={p.id} className="group min-w-0">
                    <Link to={getProductPath(p)} className="block">
                      <div className="aspect-[3/4] bg-[#F7F7F7] rounded-[2px] overflow-hidden">
                        <GarmentSVG
                          product={p}
                          color={p.colors?.[0]}
                          slideType="flatlay"
                          className="rep-img"
                        />
                      </div>
                    </Link>
                    <p className="mt-2.5 text-[12px] font-medium text-[#0D0E0E] truncate">
                      {p.name}
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-2 text-[12px] tabular-nums">
                      <div className="flex items-center gap-x-2">
                        {p.compareAtUSD && (
                          <s className="text-black/54">{formatPrice(p.compareAtUSD, currency)}</s>
                        )}
                        <span className={p.compareAtUSD ? 'text-[#AE0200]' : 'text-[#0D0E0E]'}>
                          {formatPrice(p.priceUSD, currency)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onQuickAdd?.(p, p.sizes?.[1] || p.sizes?.[0] || 'M', p.colors?.[0]?.name)}
                        className="text-[11px] font-medium uppercase underline underline-offset-2 text-[#0D0E0E] hover:opacity-60 cursor-pointer"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
}
