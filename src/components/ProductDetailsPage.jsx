import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Gift,
  Globe,
  Mail,
  Maximize2,
  Ruler,
  ShieldCheck,
  Snowflake,
  Wind,
  X,
} from 'lucide-react';
import { PRODUCTS, STYLE_WITH_SLUGS, formatPrice } from '../data/products';
import GarmentSVG from './GarmentSVG';
import ProductCard from './ProductCard';
import { ProductDetailSkeleton } from './SectionLoader';

const SLIDES = [
  { key: 'front', label: 'On Model' },
  { key: 'back', label: 'Back View' },
  { key: 'closeup', label: 'Close-Up' },
  { key: 'flatlay', label: 'Flat-Lay' },
  { key: 'detail', label: 'Fabric Detail' },
];

const SIZE_ROWS = [
  { size: 'XS', chest: 44, length: 26.5, shoulder: 22 },
  { size: 'S', chest: 46, length: 27.5, shoulder: 23 },
  { size: 'M', chest: 48, length: 28.5, shoulder: 24 },
  { size: 'L', chest: 50, length: 29.5, shoulder: 25 },
  { size: 'XL', chest: 52, length: 30.5, shoulder: 26 },
];

const ICON_MAP = {
  water: Droplets,
  insulation: Snowflake,
  breathability: Wind,
  stretch: Maximize2,
  durability: ShieldCheck,
};

function SegmentedBar({ value = 4, max = 5 }) {
  return (
    <div className="flex items-center gap-1.5 w-full" aria-hidden="true">
      {Array.from({ length: max }).map((_, idx) => {
        const fillPct = Math.max(0, Math.min(1, value - idx)) * 100;
        return (
          <div key={idx} className="relative h-[2px] flex-1 bg-zinc-200 overflow-hidden">
            <div
              className="absolute inset-y-0 left-0 bg-[#0A0A0A] transition-all duration-500"
              style={{ width: `${fillPct}%` }}
            />
          </div>
        );
      })}
    </div>
  );
}

function buildPerformanceMetrics(product) {
  if (product?.performanceMetrics?.length) return product.performanceMetrics;
  const cat = (product?.category || '').toLowerCase();
  const isOuterwear =
    cat.includes('jacket') || cat.includes('coat') || cat.includes('outerwear');
  const isFleece = cat.includes('hoodie') || cat.includes('sweat');

  return [
    {
      icon: 'water',
      label: isOuterwear ? 'Weather Resistance' : 'Structure Hold',
      score: 4,
      note: isOuterwear ? 'Dense Shell Finish' : 'Pre-Shrunk Garment Wash',
    },
    {
      icon: 'insulation',
      label: isOuterwear || isFleece ? 'Warmth / Weight' : 'Fabric Weight',
      score: isOuterwear ? 5 : isFleece ? 4.5 : 4,
      note:
        product?.gsm ||
        (isOuterwear ? 'Heavyweight Outerwear Grade' : 'Everyday Mid-Heavy Grade'),
    },
    {
      icon: 'breathability',
      label: 'Breathability',
      score: 4,
      note: product?.fabric || 'Combed Natural Fibre Weave',
    },
    {
      icon: 'stretch',
      label: 'Mobility / Stretch',
      score: 3.5,
      note: 'Relaxed Dropped-Shoulder Cut',
    },
  ];
}

export default function ProductDetailsPage({
  product,
  currency = 'USD',
  wishlistIds = [],
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onBack,
}) {
  const productKey = product?.slug || product?.id;

  const [colorIdx, setColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(() => {
    const sizes = product?.sizes || ['XS', 'S', 'M', 'L', 'XL'];
    const oos = product?.outOfStockSizes || [];
    if (sizes.includes('L') && !oos.includes('L')) return 'L';
    return sizes.find((sz) => !oos.includes(sz)) || sizes[0] || 'M';
  });
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [sizeChartOpen, setSizeChartOpen] = useState(false);
  const [sizeFinderOpen, setSizeFinderOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState('details');
  const [addedFlash, setAddedFlash] = useState(false);
  const [notifyMessage, setNotifyMessage] = useState('');
  const [sizeUnit, setSizeUnit] = useState('in');
  const [heightCm, setHeightCm] = useState(178);
  const [fitPref, setFitPref] = useState('relaxed');
  const [loading, setLoading] = useState(true);
  const [showStickyCta, setShowStickyCta] = useState(false);

  const mainCtaRef = useRef(null);
  const flashTimerRef = useRef(null);

  // Reset UI & show skeleton cleanly when switching products
  useEffect(() => {
    if (!product) return;
    const sizes = product.sizes || ['XS', 'S', 'M', 'L', 'XL'];
    const oos = product.outOfStockSizes || [];
    const defaultSize =
      sizes.includes('L') && !oos.includes('L')
        ? 'L'
        : sizes.find((sz) => !oos.includes(sz)) || sizes[0] || 'M';

    setColorIdx(0);
    setSelectedSize(defaultSize);
    setActiveSlide(0);
    setLightboxOpen(false);
    setSizeChartOpen(false);
    setSizeFinderOpen(false);
    setOpenAccordion('details');
    setAddedFlash(false);
    setNotifyMessage('');
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);

    window.scrollTo({ top: 0, behavior: 'auto' });
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 380);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productKey]);

  // Clear flash timer on unmount
  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  // Show sticky mobile Add to Bag bar once main CTA scrolls out of view
  useEffect(() => {
    if (loading) {
      setShowStickyCta(false);
      return;
    }
    const el = mainCtaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyCta(!entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [productKey, loading]);

  // Keyboard controls for modals & lightbox
  useEffect(() => {
    if (!lightboxOpen && !sizeChartOpen && !sizeFinderOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
        setSizeChartOpen(false);
        setSizeFinderOpen(false);
      } else if (lightboxOpen && e.key === 'ArrowLeft') {
        setActiveSlide((s) => (s + SLIDES.length - 1) % SLIDES.length);
      } else if (lightboxOpen && e.key === 'ArrowRight') {
        setActiveSlide((s) => (s + 1) % SLIDES.length);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, sizeChartOpen, sizeFinderOpen]);

  const styleWithProducts = useMemo(() => {
    if (!product) return [];
    const others = STYLE_WITH_SLUGS.map((slug) =>
      PRODUCTS.find((p) => p.slug === slug)
    ).filter((p) => p && p.slug !== product.slug);
    return others.length >= 3
      ? others.slice(0, 4)
      : PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 4);
  }, [product]);

  const recommendedSize = useMemo(() => {
    if (heightCm < 168) return fitPref === 'oversized' ? 'M' : 'S';
    if (heightCm < 178) return fitPref === 'oversized' ? 'L' : 'M';
    if (heightCm < 188) return fitPref === 'oversized' ? 'XL' : 'L';
    return 'XL';
  }, [heightCm, fitPref]);

  if (!product) return null;

  if (loading) {
    return (
      <main className="bg-[#F7F7F7] min-h-screen">
        <ProductDetailSkeleton />
      </main>
    );
  }

  const colors = product.colors || [];
  const activeColor = colors[colorIdx] || colors[0];
  const wishlistKey = product.id || product.slug;
  const isWishlisted = wishlistIds.includes(wishlistKey);

  const activePrice = product.priceUSD || product.salePrice || product.price || 0;
  const compareAt =
    product.compareAtUSD || (product.salePrice ? product.price : null);
  const saveAmt = compareAt && compareAt > activePrice ? compareAt - activePrice : 0;
  const discountPct =
    product.discount ||
    (compareAt && compareAt > activePrice
      ? Math.round((saveAmt / compareAt) * 100)
      : null);

  const stock = product.stock ?? 10;
  const sizes = product.sizes || ['XS', 'S', 'M', 'L', 'XL'];
  const outOfStockSizes = product.outOfStockSizes || [];
  const isSelectedSizeOos = stock === 0 || outOfStockSizes.includes(selectedSize);

  const modelNote = product.modelNote || 'Model is 183cm and wearing size M';
  const mult = sizeUnit === 'cm' ? 2.54 : 1;
  const installmentLabel = formatPrice(activePrice / 4, currency);
  const rewardPoints = Math.round(activePrice);
  const performanceMetrics = buildPerformanceMetrics(product);

  const keyFeatures = product.keyFeatures?.length
    ? product.keyFeatures
    : [
        {
          slideType: 'detail',
          title: 'Fabric & Construction',
          subtitle: product.gsm || 'Heavyweight Daily Grade',
        },
        {
          slideType: 'closeup',
          title: 'Refined Finishing',
          subtitle: product.fabric || 'Structured Seams & Tonal Trim',
        },
        {
          slideType: 'back',
          title: 'Boxy Silhouette',
          subtitle: 'Relaxed Dropped-Shoulder Drape',
        },
      ];

  const handleAdd = () => {
    if (stock === 0) return;
    if (outOfStockSizes.includes(selectedSize)) {
      setNotifyMessage(
        `We'll notify you when size ${selectedSize} is back in stock.`
      );
      return;
    }
    onAddToCart?.(product, selectedSize, activeColor?.name);
    setAddedFlash(true);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setAddedFlash(false), 1400);
  };

  const sizeTable = (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-[#6B6B6B]">Relaxed true-to-size fit</span>
        <div className="flex border border-[#0A0A0A] text-[10px] font-semibold">
          <button
            type="button"
            onClick={() => setSizeUnit('in')}
            className={`px-2 py-0.5 cursor-pointer ${
              sizeUnit === 'in' ? 'bg-[#0A0A0A] text-white' : 'bg-white text-[#0A0A0A]'
            }`}
          >
            IN
          </button>
          <button
            type="button"
            onClick={() => setSizeUnit('cm')}
            className={`px-2 py-0.5 cursor-pointer ${
              sizeUnit === 'cm' ? 'bg-[#0A0A0A] text-white' : 'bg-white text-[#0A0A0A]'
            }`}
          >
            CM
          </button>
        </div>
      </div>
      <table className="w-full text-left text-[11px] tabular-nums">
        <thead className="border-b border-[#E5E5E5] text-[#6B6B6B]">
          <tr>
            <th className="py-1.5 font-medium">Size</th>
            <th className="py-1.5 font-medium">Chest</th>
            <th className="py-1.5 font-medium">Length</th>
            <th className="py-1.5 font-medium">Shoulder</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#EFEFEF]">
          {SIZE_ROWS.map((r) => (
            <tr key={r.size}>
              <td className="py-1.5 font-medium">{r.size}</td>
              <td className="py-1.5">{(r.chest * mult).toFixed(1)}</td>
              <td className="py-1.5">{(r.length * mult).toFixed(1)}</td>
              <td className="py-1.5">{(r.shoulder * mult).toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const accordions = [
    {
      id: 'details',
      title: 'Description',
      content: (
        <div className="space-y-2 text-[12.5px] text-[#575757] leading-relaxed">
          <p>{product.description || product.desc || product.shortDesc}</p>
          <ul className="list-disc pl-4 space-y-1">
            <li>Weight: {product.gsm || 'Heavyweight Cotton'}</li>
            <li>Fit: Boxy dropped-shoulder silhouette</li>
            <li>Wash cold inside out, dry flat</li>
          </ul>
        </div>
      ),
    },
    {
      id: 'materials',
      title: 'Materials',
      content: (
        <p className="text-[12.5px] text-[#575757] leading-relaxed">
          {product.fabric || product.description || product.desc}
        </p>
      ),
    },
    {
      id: 'size',
      title: 'Size & Specifications',
      content: (
        <div className="space-y-4">
          <dl className="divide-y divide-[#EFEFEF] text-[12px]">
            <div className="flex justify-between py-1.5">
              <dt className="text-[#6B6B6B]">SKU</dt>
              <dd className="font-medium text-[#0A0A0A]">{product.sku || '—'}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-[#6B6B6B]">Line</dt>
              <dd className="font-medium text-[#0A0A0A]">{product.line || 'GARMENTS'}</dd>
            </div>
            <div className="flex justify-between py-1.5">
              <dt className="text-[#6B6B6B]">Category</dt>
              <dd className="font-medium text-[#0A0A0A] capitalize">
                {product.category || 'Collection'}
              </dd>
            </div>
          </dl>
          {sizeTable}
        </div>
      ),
    },
    {
      id: 'shipping',
      title: 'Shipping & Returns',
      content: (
        <p className="text-[12.5px] text-[#575757] leading-relaxed">
          Worldwide express DHL delivery in 2–4 business days. Complimentary
          shipping on orders over {formatPrice(300, currency)}. Easy 30-day
          returns and size exchanges.
        </p>
      ),
    },
  ];

  const primaryCtaLabel =
    stock === 0 ? (
      'Sold Out'
    ) : outOfStockSizes.includes(selectedSize) ? (
      `Notify Me — Size ${selectedSize}`
    ) : addedFlash ? (
      <>
        <Check size={15} />
        <span>Added to Bag</span>
      </>
    ) : (
      `Add to Basket — ${formatPrice(activePrice, currency)}`
    );

  return (
    <main className="bg-[#F7F7F7] text-[#0A0A0A] pt-[56px] lg:pt-[46px] pb-24 md:pb-16">
      {/* Compact Top Utility Strip */}
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-3 flex items-center justify-between text-[11px] text-[#6B6B6B]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 hover:text-black cursor-pointer shrink-0"
        >
          <ArrowLeft size={13} strokeWidth={1.5} />
          <span>Back</span>
        </button>
        <span className="text-[10.5px] uppercase tracking-[0.08em] text-[#6B6B6B] shrink-0">
          {product.line || 'GARMENTS'} {product.sku ? `· ${product.sku}` : ''}
        </span>
      </div>

      {/* Main Editorial Grid: Mobile Stacked, Desktop Sticky 2-Column */}
      <div className="max-w-[1440px] mx-auto px-0 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-[1.25fr_350px] lg:grid-cols-[1.45fr_430px] gap-6 lg:gap-12 items-start">
          {/* LEFT: Gallery */}
          <div>
            {/* Mobile Single-Slide Gallery with Represent Overlay Chips */}
            <div className="md:hidden relative aspect-[3/4] bg-[#F2F2F2] overflow-hidden">
              <GarmentSVG
                product={product}
                color={activeColor}
                slideType={SLIDES[activeSlide].key}
              />

              <button
                type="button"
                onClick={() =>
                  setActiveSlide((s) => (s + SLIDES.length - 1) % SLIDES.length)
                }
                className="absolute left-2.5 top-1/2 -translate-y-1/2 h-8 w-8 bg-white/85 flex items-center justify-center border border-black/10 cursor-pointer"
                aria-label="Previous view"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide((s) => (s + 1) % SLIDES.length)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 h-8 w-8 bg-white/85 flex items-center justify-center border border-black/10 cursor-pointer"
                aria-label="Next view"
              >
                <ChevronRight size={16} />
              </button>

              {/* Bottom Overlay Chips: Counter + Model Note + Bookmark */}
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="shrink-0 bg-white px-2.5 py-1 text-[11px] font-medium tabular-nums text-[#0A0A0A]">
                    {activeSlide + 1} / {SLIDES.length}
                  </span>
                  <span className="truncate bg-white/95 px-2.5 py-1 text-[11px] text-[#575757]">
                    {modelNote}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleWishlist?.(wishlistKey)}
                  aria-label={isWishlisted ? 'Remove from saved' : 'Save item'}
                  className="flex h-7 w-7 shrink-0 items-center justify-center bg-white text-[#0A0A0A] cursor-pointer"
                >
                  <Bookmark
                    size={14}
                    strokeWidth={1.6}
                    fill={isWishlisted ? '#0A0A0A' : 'none'}
                  />
                </button>
              </div>
            </div>

            {/* Desktop 2-Column Editorial Gallery */}
            <div className="hidden md:grid grid-cols-2 gap-2">
              {SLIDES.map((sl, i) => (
                <button
                  key={sl.key}
                  type="button"
                  onClick={() => {
                    setActiveSlide(i);
                    setLightboxOpen(true);
                  }}
                  className={`group relative overflow-hidden bg-[#F2F2F2] cursor-zoom-in aspect-[3/4] ${
                    i === 0 ? 'col-span-2' : ''
                  }`}
                >
                  <GarmentSVG
                    product={product}
                    color={activeColor}
                    slideType={sl.key}
                    className="rep-img"
                  />
                  {i === 0 ? (
                    <div className="absolute inset-x-4 bottom-4 flex items-center justify-between">
                      <span className="bg-white/95 px-3 py-1 text-[11px] text-[#575757]">
                        {sl.label} · {modelNote}
                      </span>
                      <span className="bg-white/95 px-2.5 py-1 text-[10.5px] font-medium tabular-nums text-[#0A0A0A]">
                        1 / {SLIDES.length}
                      </span>
                    </div>
                  ) : (
                    <span className="absolute bottom-3 left-3 bg-white/90 px-2 py-1 text-[9.5px] font-semibold uppercase tracking-[0.1em]">
                      {sl.label}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT: Sticky Buy Box */}
          <div className="px-4 md:px-0 md:sticky md:top-[68px] space-y-5">
            {/* Title + Price Single-Row Header */}
            <div className="space-y-1.5">
              <div className="flex items-start justify-between gap-4">
                <h1 className="text-[16px] lg:text-[18px] font-semibold tracking-[-0.015em] leading-snug text-[#0A0A0A]">
                  {product.name}
                </h1>
                <div className="text-right shrink-0 tabular-nums">
                  <div className="flex items-center justify-end gap-2">
                    {compareAt && compareAt > activePrice && (
                      <s className="text-[12.5px] text-[#6B6B6B]">
                        {formatPrice(compareAt, currency)}
                      </s>
                    )}
                    <span
                      className={`text-[15px] font-medium ${
                        compareAt && compareAt > activePrice
                          ? 'text-[#C81E1E]'
                          : 'text-[#0A0A0A]'
                      }`}
                    >
                      {formatPrice(activePrice, currency)}
                    </span>
                  </div>
                  {discountPct && (
                    <p className="text-[10px] font-semibold uppercase tracking-[0.04em] text-[#C81E1E]">
                      {discountPct}% Off · Save {formatPrice(saveAmt, currency)}
                    </p>
                  )}
                </div>
              </div>

              {stock <= 5 && stock > 0 && (
                <p className="text-[11px] font-medium text-[#C81E1E]">
                  Low stock — only {stock} left
                </p>
              )}
            </div>

            {/* Colour Swatches with Superscript Count */}
            {colors.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-baseline gap-2 text-[12px]">
                  <span className="font-semibold text-[#0A0A0A]">
                    Colour
                    <sup className="ml-0.5 text-[9px] font-normal text-[#6B6B6B]">
                      {colors.length}
                    </sup>
                  </span>
                  <span className="text-[#6B6B6B] capitalize">
                    {activeColor?.name}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {colors.map((c, idx) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setColorIdx(idx)}
                      title={c.name}
                      aria-label={`Select colour ${c.name}`}
                      className={`h-16 w-14 bg-white p-1 overflow-hidden border transition-colors cursor-pointer ${
                        idx === colorIdx
                          ? 'border-black/15 border-b-[1.5px] border-b-[#0A0A0A]'
                          : 'border-transparent hover:border-black/25'
                      }`}
                    >
                      <GarmentSVG product={product} color={c} slideType="flatlay" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 4-Column Size Matrix */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-[12px]">
                <span className="font-semibold text-[#0A0A0A]">Size</span>
                <span className="text-[#0A0A0A]">{selectedSize}</span>
                {isSelectedSizeOos ? (
                  <span className="text-[#C81E1E] font-medium">Out of Stock</span>
                ) : (
                  <span className="text-emerald-700 font-medium">In Stock</span>
                )}
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {sizes.map((sz) => {
                  const oos = stock === 0 || outOfStockSizes.includes(sz);
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => {
                        setSelectedSize(sz);
                        setNotifyMessage('');
                      }}
                      className={`relative h-[44px] flex items-center justify-center text-[12px] tracking-[0.02em] bg-white border transition-colors cursor-pointer ${
                        active
                          ? 'border-black/15 border-b-[1.5px] border-b-[#0A0A0A] font-semibold text-[#0A0A0A]'
                          : 'border-transparent hover:border-black/25 text-[#0A0A0A]'
                      } ${oos ? 'text-zinc-400' : ''}`}
                      style={
                        oos
                          ? {
                              backgroundImage:
                                'linear-gradient(to top left, transparent calc(50% - 0.5px), #d4d4d8 50%, transparent calc(50% + 0.5px))',
                            }
                          : undefined
                      }
                    >
                      <span>{sz}</span>
                      {active && !oos && (
                        <span className="absolute right-2.5 top-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-emerald-600" />
                      )}
                      {oos && (
                        <Mail
                          size={10}
                          className="absolute right-1.5 bottom-1.5 text-zinc-400"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {notifyMessage && (
                <p className="text-[11px] text-emerald-700">{notifyMessage}</p>
              )}

              {/* Find Your Perfect Size Button */}
              <button
                type="button"
                onClick={() => setSizeFinderOpen(true)}
                className="w-full h-[44px] bg-white border border-transparent hover:border-black/20 flex items-center justify-center gap-2 text-[12px] text-[#0A0A0A] transition-colors cursor-pointer"
              >
                <span>Find your perfect size</span>
                <Ruler size={14} strokeWidth={1.5} className="text-[#6B6B6B]" />
              </button>

              <div className="space-y-1 pt-0.5">
                <p className="text-[12px] text-[#6B6B6B]">{modelNote}</p>
                <button
                  type="button"
                  onClick={() => setSizeChartOpen(true)}
                  className="text-[12px] font-medium text-[#0A0A0A] underline underline-offset-4 cursor-pointer"
                >
                  Size Chart
                </button>
              </div>
            </div>

            {/* Primary CTA Stack */}
            <div ref={mainCtaRef} className="space-y-2 pt-1">
              <button
                type="button"
                onClick={handleAdd}
                disabled={stock === 0}
                className="w-full h-[48px] bg-[#0A0A0A] text-white text-[13px] font-medium tracking-[0.02em] hover:bg-[#222] disabled:opacity-45 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {primaryCtaLabel}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist?.(wishlistKey)}
                className="w-full h-[46px] bg-white border border-black/15 text-[#0A0A0A] text-[12.5px] font-medium hover:border-[#0A0A0A] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Bookmark
                  size={14}
                  strokeWidth={1.6}
                  fill={isWishlisted ? '#0A0A0A' : 'none'}
                />
                <span>{isWishlisted ? 'Saved to Wishlist' : 'Save to Wishlist'}</span>
              </button>
            </div>

            {/* Fulfillment / Trust Perk Rows */}
            <div className="divide-y divide-black/10 border-y border-black/10">
              <div className="flex items-center justify-between gap-3 py-3 text-[12px]">
                <div className="flex items-center gap-3 min-w-0">
                  <Gift size={15} strokeWidth={1.6} className="text-emerald-700 shrink-0" />
                  <span className="text-emerald-700 font-medium truncate">
                    Buy With Confidence: 30-Day Free Returns
                  </span>
                </div>
                <ChevronRight size={14} className="text-[#6B6B6B] shrink-0" />
              </div>

              <div className="flex items-center justify-between gap-3 py-3 text-[12px]">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center bg-[#0A0A0A] text-white text-[9px] font-bold">
                    4x
                  </span>
                  <span className="text-[#575757]">
                    Make 4 interest-free payments of{' '}
                    <span className="font-medium text-[#0A0A0A]">
                      {installmentLabel}
                    </span>{' '}
                    fortnightly
                  </span>
                </div>
                <ChevronRight size={14} className="text-[#6B6B6B] shrink-0" />
              </div>

              <div className="flex items-center justify-between gap-3 py-3 text-[12px]">
                <div className="flex items-center gap-3 min-w-0">
                  <Globe size={15} strokeWidth={1.5} className="text-[#0A0A0A] shrink-0" />
                  <span className="text-[#575757]">
                    Free express shipping over {formatPrice(300, currency)}. Duties
                    calculated at checkout.
                  </span>
                </div>
                <ChevronRight size={14} className="text-[#6B6B6B] shrink-0" />
              </div>
            </div>

            {/* Rewards Badge */}
            <div className="flex items-center gap-3.5 py-1">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center bg-[#0A0A0A] text-white text-base font-semibold tracking-tight">
                G
              </div>
              <div className="text-[12px] leading-snug">
                <p className="text-[#0A0A0A]">
                  Earn <span className="font-semibold">{rewardPoints}</span> member
                  points
                </p>
                <p className="text-[#6B6B6B] mt-0.5">
                  Applied automatically at checkout
                </p>
              </div>
            </div>

            {/* Compact Style With Strip */}
            {styleWithProducts.length > 0 && (
              <div className="space-y-2.5 pt-1">
                <h2 className="text-[13px] font-semibold text-[#0A0A0A]">
                  Style With
                </h2>
                <div className="grid grid-cols-4 gap-2">
                  {styleWithProducts.map((p) => {
                    const pPrice = p.priceUSD || p.salePrice || p.price || 0;
                    const pCompare = p.compareAtUSD || (p.salePrice ? p.price : null);
                    return (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={() => onSelectProduct?.(p)}
                        className="text-left group cursor-pointer"
                      >
                        <div className="aspect-[3/3.4] w-full overflow-hidden bg-white">
                          <GarmentSVG
                            product={p}
                            color={p.colors?.[0]}
                            slideType="flatlay"
                            className="transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <p className="mt-1.5 text-[11px] font-medium text-[#0A0A0A] tabular-nums leading-tight">
                          {formatPrice(pPrice, currency)}
                        </p>
                        {pCompare && pCompare > pPrice && (
                          <s className="block text-[10px] text-[#6B6B6B] tabular-nums leading-tight">
                            {formatPrice(pCompare, currency)}
                          </s>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* LOWER EDITORIAL BANDS */}
        <div className="px-4 md:px-0 mt-10 lg:mt-16 space-y-12">
          {/* Short One-Line Garment Summary */}
          {(product.shortDesc || product.desc) && (
            <p className="text-[13px] lg:text-[14px] text-[#575757] max-w-2xl leading-relaxed">
              {product.shortDesc || product.desc}
            </p>
          )}

          {/* Key Features Carousel */}
          <section className="space-y-4">
            <h2 className="text-[15px] font-semibold text-[#0A0A0A]">
              Key Features
            </h2>
            <div className="flex overflow-x-auto gap-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:overflow-visible">
              {keyFeatures.map((feat, idx) => (
                <div
                  key={idx}
                  className="min-w-[78vw] sm:min-w-[300px] md:min-w-0 snap-start border border-[#0A0A0A] bg-white flex flex-col"
                >
                  <div className="aspect-[4/3.1] w-full overflow-hidden bg-[#141414]">
                    <GarmentSVG
                      product={product}
                      color={activeColor}
                      slideType={feat.slideType || 'detail'}
                    />
                  </div>
                  <div className="bg-[#B8B8B8] px-4 py-4 flex-1">
                    <h3 className="text-[13px] font-semibold text-[#0A0A0A]">
                      {feat.title}
                    </h3>
                    <p className="text-[12px] text-[#2A2A2A] mt-1">
                      {feat.subtitle}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Performance Metrics */}
          <section className="space-y-4">
            <h2 className="text-[15px] font-semibold text-[#0A0A0A]">
              Performance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
              {performanceMetrics.map((metric, idx) => {
                const Icon = ICON_MAP[metric.icon] || ShieldCheck;
                return (
                  <div
                    key={idx}
                    className="bg-white px-5 py-5 flex items-center gap-5"
                  >
                    <Icon
                      size={26}
                      strokeWidth={1.25}
                      className="text-[#0A0A0A] shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-2.5">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="text-[13px] font-semibold text-[#0A0A0A]">
                          {metric.label}
                        </span>
                        <span className="text-[12px] text-[#575757] tabular-nums">
                          {metric.score}/5
                        </span>
                      </div>
                      <SegmentedBar value={metric.score} max={5} />
                      <p className="text-[12px] text-[#6B6B6B]">{metric.note}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Narrative Paragraph + Stacked White Accordions + Breadcrumb */}
          <section className="max-w-3xl space-y-6">
            <p className="text-[13px] leading-[1.7] text-[#575757]">
              {product.description || product.desc || product.shortDesc}
            </p>

            <div className="space-y-1">
              {accordions.map((acc) => {
                const isOpen = openAccordion === acc.id;
                return (
                  <div key={acc.id} className="bg-white">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenAccordion(isOpen ? '' : acc.id)}
                      className="w-full px-5 py-4 flex items-center justify-between text-left text-[13px] font-semibold text-[#0A0A0A] cursor-pointer"
                    >
                      <span>{acc.title}</span>
                      <ChevronDown
                        size={15}
                        strokeWidth={1.5}
                        className={`text-[#6B6B6B] transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : '-rotate-90'
                        }`}
                      />
                    </button>
                    {isOpen && <div className="px-5 pb-5">{acc.content}</div>}
                  </div>
                );
              })}
            </div>

            {/* Bottom Breadcrumbs */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-1.5 text-[12px] text-[#6B6B6B] pt-1"
            >
              <Link
                to="/"
                className="underline underline-offset-2 text-[#0A0A0A]"
              >
                Home
              </Link>
              <ChevronRight size={12} />
              <Link
                to={`/collection/${product.category || 'all'}`}
                className="capitalize underline underline-offset-2 text-[#0A0A0A]"
              >
                {product.category || 'Collection'}
              </Link>
              <ChevronRight size={12} />
              <span>{product.name}</span>
            </nav>
          </section>

          {/* Bottom Full Style With Grid (Uses Your Real ProductCard) */}
          <section className="pt-4">
            <div className="flex items-end justify-between mb-6">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B]">
                  Complete The Look
                </p>
                <h2 className="text-[18px] lg:text-[22px] font-semibold tracking-[-0.02em]">
                  Style With
                </h2>
              </div>
              <Link
                to="/search"
                className="text-[11px] font-semibold uppercase tracking-[0.08em] border-b border-black pb-0.5"
              >
                View All
              </Link>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-2 lg:gap-x-3 gap-y-8">
              {styleWithProducts.map((p) => (
                <ProductCard
                  key={p.slug}
                  product={p}
                  currency={currency}
                  isWishlisted={wishlistIds.includes(p.id || p.slug)}
                  onToggleWishlist={onToggleWishlist}
                  onQuickView={onSelectProduct}
                  onQuickAdd={onAddToCart}
                />
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Mobile Sticky Bottom Add-to-Basket Bar */}
      <div
        className={`md:hidden fixed bottom-0 inset-x-0 z-40 transition-transform duration-300 ${
          showStickyCta ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <button
          type="button"
          onClick={handleAdd}
          disabled={stock === 0}
          className="w-full h-[50px] bg-[#0A0A0A] text-white text-[13px] font-medium tracking-[0.03em] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
        >
          {stock === 0
            ? 'Sold Out'
            : outOfStockSizes.includes(selectedSize)
            ? `Notify Me — Size ${selectedSize}`
            : addedFlash
            ? 'Added to Bag'
            : `Add to Basket — ${formatPrice(activePrice, currency)} · ${selectedSize}`}
        </button>
      </div>

      {/* Size Chart Modal */}
      {sizeChartOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSizeChartOpen(false)}
        >
          <div
            className="w-full max-w-md bg-white p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em]">
                Size Chart
              </h3>
              <button
                type="button"
                onClick={() => setSizeChartOpen(false)}
                className="p-1 cursor-pointer"
                aria-label="Close size chart"
              >
                <X size={18} />
              </button>
            </div>
            {sizeTable}
          </div>
        </div>
      )}

      {/* Find Your Perfect Size Modal */}
      {sizeFinderOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setSizeFinderOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-white p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.08em]">
                Find Your Perfect Size
              </h3>
              <button
                type="button"
                onClick={() => setSizeFinderOpen(false)}
                className="p-1 cursor-pointer"
                aria-label="Close size finder"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-[12px] text-[#575757]">
                <span>Height</span>
                <span className="font-semibold text-[#0A0A0A]">{heightCm} cm</span>
              </div>
              <input
                type="range"
                min={155}
                max={200}
                value={heightCm}
                onChange={(e) => setHeightCm(Number(e.target.value))}
                className="w-full accent-[#0A0A0A]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              {['relaxed', 'oversized'].map((pref) => (
                <button
                  key={pref}
                  type="button"
                  onClick={() => setFitPref(pref)}
                  className={`h-10 text-[11.5px] uppercase tracking-[0.06em] border cursor-pointer ${
                    fitPref === pref
                      ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                      : 'bg-white text-[#575757] border-black/15'
                  }`}
                >
                  {pref}
                </button>
              ))}
            </div>

            <div className="bg-[#F7F7F7] px-4 py-3 flex items-center justify-between">
              <span className="text-[12px] text-[#575757]">Suggested Size</span>
              <span className="text-[18px] font-semibold text-[#0A0A0A]">
                {recommendedSize}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (sizes.includes(recommendedSize)) {
                  setSelectedSize(recommendedSize);
                }
                setSizeFinderOpen(false);
              }}
              className="w-full h-11 bg-[#0A0A0A] text-white text-[12px] uppercase tracking-[0.08em] cursor-pointer"
            >
              Select Size {recommendedSize}
            </button>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col">
          <div className="h-[54px] px-5 border-b border-[#E5E5E5] flex items-center justify-between text-[12px]">
            <span className="font-medium">
              {product.name} — {SLIDES[activeSlide].label} ({activeSlide + 1}/
              {SLIDES.length})
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="p-1.5 hover:opacity-60 cursor-pointer"
              aria-label="Close gallery"
            >
              <X size={20} />
            </button>
          </div>
          <div className="flex-1 bg-[#F2F2F2] relative flex items-center justify-center p-6 overflow-hidden">
            <button
              type="button"
              onClick={() =>
                setActiveSlide((s) => (s + SLIDES.length - 1) % SLIDES.length)
              }
              className="absolute left-4 h-10 w-10 bg-white border border-black/10 flex items-center justify-center cursor-pointer"
              aria-label="Previous image"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="h-full max-h-[75vh] aspect-[3/4]">
              <GarmentSVG
                product={product}
                color={activeColor}
                slideType={SLIDES[activeSlide].key}
              />
            </div>
            <button
              type="button"
              onClick={() => setActiveSlide((s) => (s + 1) % SLIDES.length)}
              className="absolute right-4 h-10 w-10 bg-white border border-black/10 flex items-center justify-center cursor-pointer"
              aria-label="Next image"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
