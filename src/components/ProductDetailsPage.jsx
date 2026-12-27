import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Gift,
  Globe,
  Mail,
  Maximize2,
  Plus,
  ShieldCheck,
  Snowflake,
  Wind,
  X,
} from 'lucide-react';
import { PRODUCTS, STYLE_WITH_SLUGS, formatPrice } from '../data/products';
import GarmentSVG from './GarmentSVG';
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

function RulerIcon() {
  return (
    <svg
      width="18"
      height="11"
      viewBox="0 0 18 11"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      aria-hidden="true"
      className="text-[#4A4A4A] shrink-0"
    >
      <rect x="0.5" y="1" width="17" height="9" />
      <path d="M4 1v3.5M7 1v2M10 1v3.5M13 1v2" />
      <path d="M4 6.5h10M4 6.5l1.5-1M4 6.5l1.5 1M14 6.5l-1.5-1M14 6.5l-1.5 1" />
    </svg>
  );
}

function IndiaFlagCircle() {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 20 20"
      aria-hidden="true"
      className="shrink-0 rounded-full border border-black/15"
    >
      <clipPath id="inFlagClip">
        <circle cx="10" cy="10" r="10" />
      </clipPath>
      <g clipPath="url(#inFlagClip)">
        <rect width="20" height="6.67" y="0" fill="#FF9933" />
        <rect width="20" height="6.67" y="6.67" fill="#FFFFFF" />
        <rect width="20" height="6.67" y="13.33" fill="#138808" />
        <circle cx="10" cy="10" r="2.2" fill="none" stroke="#000080" strokeWidth="0.7" />
        <circle cx="10" cy="10" r="0.6" fill="#000080" />
      </g>
    </svg>
  );
}

function SegmentedBar({ value = 4, max = 5 }) {
  return (
    <div className="flex items-center gap-[5px] w-full" aria-hidden="true">
      {Array.from({ length: max }).map((_, idx) => {
        const fillPct = Math.max(0, Math.min(1, value - idx)) * 100;
        return (
          <div key={idx} className="relative h-[2.5px] flex-1 bg-[#E5E5E5] overflow-hidden">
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
      label: isOuterwear ? 'Water Resistance' : 'Structure Hold',
      score: 4,
      note: isOuterwear ? 'Dense Weather-Treated Shell' : 'Pre-Shrunk Garment Wash',
    },
    {
      icon: 'insulation',
      label: isOuterwear || isFleece ? 'Insulation' : 'Fabric Weight',
      score: isOuterwear ? 5 : isFleece ? 4.5 : 4,
      note:
        product?.gsm ||
        (isOuterwear ? 'Heavyweight Insulated Fill' : 'Heavyweight Daily Grade'),
    },
    {
      icon: 'breathability',
      label: 'Breathability',
      score: 4,
      note: product?.fabric || 'Combed Natural Fibre Weave',
    },
    {
      icon: 'stretch',
      label: 'Stretch',
      score: 3.5,
      note: 'Relaxed Dropped-Shoulder Construction',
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
  const [openAccordion, setOpenAccordion] = useState('');
  const [addedFlash, setAddedFlash] = useState(false);
  const [notifyMessage, setNotifyMessage] = useState('');
  const [sizeUnit, setSizeUnit] = useState('in');
  const [heightCm, setHeightCm] = useState(178);
  const [fitPref, setFitPref] = useState('relaxed');
  const [loading, setLoading] = useState(true);
  const [showStickyCta, setShowStickyCta] = useState(false);

  const mainCtaRef = useRef(null);
  const flashTimerRef = useRef(null);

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
    setOpenAccordion('');
    setAddedFlash(false);
    setNotifyMessage('');
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);

    window.scrollTo({ top: 0, behavior: 'auto' });
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 380);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productKey]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (loading) {
      setShowStickyCta(false);
      return;
    }
    const el = mainCtaRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setShowStickyCta(!entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [productKey, loading]);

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
  const shortLine =
    product.shortDesc ||
    product.desc ||
    'Heavyweight silhouette engineered for everyday wear';
  const longDescription =
    product.description || product.desc || product.shortDesc || '';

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
          title: 'Thermal Insulation',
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
        <span className="text-[11px] text-[#666666]">Relaxed true-to-size fit</span>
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
      <table className="w-full text-left text-[11.5px] tabular-nums">
        <thead className="border-b border-[#E5E5E5] text-[#666666]">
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
      id: 'description',
      title: 'Description',
      content: (
        <div className="space-y-2 text-[12.5px] text-[#4A4A4A] leading-relaxed">
          <p>{longDescription}</p>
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
        <p className="text-[12.5px] text-[#4A4A4A] leading-relaxed">
          {product.fabric || longDescription}
        </p>
      ),
    },
    {
      id: 'specifications',
      title: 'Specifications',
      content: (
        <dl className="divide-y divide-[#EFEFEF] text-[12px]">
          <div className="flex justify-between py-2">
            <dt className="text-[#666666]">SKU</dt>
            <dd className="font-medium text-[#0A0A0A]">{product.sku || '—'}</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-[#666666]">Line</dt>
            <dd className="font-medium text-[#0A0A0A]">{product.line || 'GARMENTS'}</dd>
          </div>
          <div className="flex justify-between py-2">
            <dt className="text-[#666666]">Category</dt>
            <dd className="font-medium text-[#0A0A0A] capitalize">
              {product.category || 'Collection'}
            </dd>
          </div>
        </dl>
      ),
    },
    {
      id: 'shipping',
      title: 'Shipping & Returns',
      content: (
        <p className="text-[12.5px] text-[#4A4A4A] leading-relaxed">
          Worldwide express DHL delivery in 2–4 business days. Complimentary
          shipping on orders over {formatPrice(300, currency)}. Easy 30-day
          returns and size exchanges.
        </p>
      ),
    },
  ];

  const ctaContent =
    stock === 0 ? (
      'Sold out'
    ) : outOfStockSizes.includes(selectedSize) ? (
      `Notify me — Size ${selectedSize}`
    ) : addedFlash ? (
      <>
        <Check size={14} strokeWidth={2} />
        <span>Added to basket</span>
      </>
    ) : (
      'Add to basket'
    );

  return (
    <main className="bg-[#F7F7F7] text-[#0A0A0A] pt-[56px] lg:pt-[46px] pb-16 md:pb-16">
      {/* Desktop-only subtle Back / SKU row (Mobile starts directly with image) */}
      <div className="hidden md:flex max-w-[1440px] mx-auto px-6 lg:px-8 py-3 items-center justify-between text-[11px] text-[#666666]">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1 hover:text-black cursor-pointer"
        >
          <ArrowLeft size={13} strokeWidth={1.5} />
          <span>Back</span>
        </button>
        <span className="text-[10.5px] uppercase tracking-[0.08em]">
          {product.line || 'GARMENTS'} {product.sku ? `· ${product.sku}` : ''}
        </span>
      </div>

      {/* Main Split: Edge-to-edge on mobile, Sticky 2-col on desktop */}
      <div className="max-w-[1440px] mx-auto px-0 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-[1.25fr_360px] lg:grid-cols-[1.45fr_430px] gap-0 md:gap-8 lg:gap-14 items-start">
          {/* LEFT: Gallery */}
          <div>
            {/* Mobile Single-Slide Gallery — Exact Represent Chip Overlay */}
            <div className="md:hidden relative w-full aspect-[1/1.12] bg-[#F7F7F7] overflow-hidden">
              <GarmentSVG
                product={product}
                color={activeColor}
                slideType={SLIDES[activeSlide].key}
              />

              {/* Subtle invisible/edge swipe tap zones + discreet chevrons */}
              <button
                type="button"
                onClick={() =>
                  setActiveSlide((s) => (s + SLIDES.length - 1) % SLIDES.length)
                }
                aria-label="Previous view"
                className="absolute left-0 inset-y-0 w-12 flex items-center justify-start pl-2 text-black/25 hover:text-black/70 cursor-pointer"
              >
                <ChevronLeft size={18} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide((s) => (s + 1) % SLIDES.length)}
                aria-label="Next view"
                className="absolute right-0 inset-y-0 w-12 flex items-center justify-end pr-2 text-black/25 hover:text-black/70 cursor-pointer"
              >
                <ChevronRight size={18} strokeWidth={1.5} />
              </button>

              {/* Bottom Overlay Strip: [1 / 5] [Model note] ... [Bookmark] */}
              <div className="absolute inset-x-4 bottom-3 flex items-center justify-between gap-2">
                <div className="flex items-center gap-[6px] min-w-0">
                  <span className="shrink-0 bg-white px-[9px] py-[4px] text-[11px] leading-none font-normal text-[#333333] tabular-nums">
                    {activeSlide + 1} / {SLIDES.length}
                  </span>
                  <span className="truncate bg-white px-[10px] py-[4px] text-[11px] leading-none text-[#555555]">
                    {modelNote}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleWishlist?.(wishlistKey)}
                  aria-label={isWishlisted ? 'Remove from saved' : 'Save item'}
                  className="flex h-[24px] w-[24px] shrink-0 items-center justify-center bg-white/80 text-[#0A0A0A] cursor-pointer"
                >
                  <Bookmark
                    size={13}
                    strokeWidth={1.4}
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
                      <span className="bg-white px-2.5 py-1 text-[11px] text-[#555555]">
                        {sl.label} · {modelNote}
                      </span>
                      <span className="bg-white px-2.5 py-1 text-[11px] tabular-nums text-[#0A0A0A]">
                        1 / {SLIDES.length}
                      </span>
                    </div>
                  ) : (
                    <span className="absolute bottom-3 left-3 bg-white/95 px-2 py-1 text-[10px] font-medium uppercase tracking-[0.06em]">
                      {sl.label}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT: Exact Buy Box */}
          <div className="px-4 md:px-0 pt-5 md:pt-0 md:sticky md:top-[68px]">
            {/* Title + Price Single Row */}
            <div className="flex items-baseline justify-between gap-4">
              <h1 className="text-[14.5px] lg:text-[16px] font-bold tracking-[-0.01em] text-[#0A0A0A] leading-snug">
                {product.name}
              </h1>
              <div className="text-right shrink-0 tabular-nums">
                <span
                  className={`text-[14px] lg:text-[15px] font-normal ${
                    compareAt && compareAt > activePrice
                      ? 'text-[#B91C1C]'
                      : 'text-[#0A0A0A]'
                  }`}
                >
                  {formatPrice(activePrice, currency)}
                </span>
                {compareAt && compareAt > activePrice && (
                  <s className="ml-2 text-[12px] text-[#777777]">
                    {formatPrice(compareAt, currency)}
                  </s>
                )}
              </div>
            </div>

            {discountPct && (
              <p className="mt-1 text-[11px] font-medium text-[#B91C1C]">
                {discountPct}% OFF — Save {formatPrice(saveAmt, currency)}
              </p>
            )}

            {/* Colour Swatch Thumbnails */}
            {colors.length > 0 && (
              <div className="mt-7 space-y-3">
                <div className="flex items-baseline gap-3 text-[12.5px]">
                  <span className="font-semibold text-[#0A0A0A]">
                    Colour
                    <sup className="ml-0.5 text-[9px] font-normal text-[#666666]">
                      {colors.length}
                    </sup>
                  </span>
                  <span className="text-[#555555] capitalize">
                    {activeColor?.name}
                  </span>
                </div>

                <div className="flex flex-wrap gap-[6px]">
                  {colors.map((c, idx) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setColorIdx(idx)}
                      title={c.name}
                      aria-label={`Select colour ${c.name}`}
                      className={`h-[72px] w-[58px] bg-white p-[5px] overflow-hidden border-b-[1.5px] transition-colors cursor-pointer ${
                        idx === colorIdx
                          ? 'border-b-[#0A0A0A]'
                          : 'border-b-transparent hover:border-b-black/30'
                      }`}
                    >
                      <GarmentSVG product={product} color={c} slideType="flatlay" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Matrix */}
            <div className="mt-7 space-y-3">
              <div className="flex items-center gap-2.5 text-[12.5px]">
                <span className="font-semibold text-[#0A0A0A]">Size</span>
                <span className="text-[#555555]">{selectedSize}</span>
                {isSelectedSizeOos ? (
                  <span className="text-[#B91C1C]">Out of Stock</span>
                ) : stock <= 5 ? (
                  <span className="text-[#B91C1C]">Only {stock} left</span>
                ) : (
                  <span className="text-[#15803D]">In Stock</span>
                )}
              </div>

              <div className="grid grid-cols-4 gap-[4px]">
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
                      className={`relative h-[40px] flex items-center justify-center text-[12px] bg-white border-b-[1.5px] transition-colors cursor-pointer ${
                        active
                          ? 'border-b-[#0A0A0A] font-semibold text-[#0A0A0A]'
                          : 'border-b-transparent hover:border-b-black/30 font-normal text-[#111111]'
                      } ${oos ? 'text-[#777777]' : ''}`}
                      style={
                        oos
                          ? {
                              backgroundImage:
                                'linear-gradient(to bottom right, transparent calc(50% - 0.5px), #D1D5DB 50%, transparent calc(50% + 0.5px))',
                            }
                          : undefined
                      }
                    >
                      <span>{sz}</span>
                      {active && !oos && (
                        <span className="absolute right-[10px] top-1/2 -translate-y-1/2 h-[5px] w-[5px] rounded-full bg-[#15803D]" />
                      )}
                      {oos && (
                        <Mail
                          size={9.5}
                          strokeWidth={1.3}
                          className="absolute right-[5px] bottom-[4px] text-[#9A9A9A]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Find Your Perfect Size — Directly Attached with 4px Gap */}
              <button
                type="button"
                onClick={() => setSizeFinderOpen(true)}
                className="w-full h-[40px] -mt-[8px] bg-white flex items-center justify-center gap-2 text-[12.5px] text-[#111111] hover:bg-[#FAFAFA] transition-colors cursor-pointer"
              >
                <span>Find your perfect size</span>
                <RulerIcon />
              </button>

              {notifyMessage && (
                <p className="text-[11.5px] text-[#15803D]">{notifyMessage}</p>
              )}

              <div className="pt-2 space-y-1.5">
                <p className="text-[12px] text-[#666666]">{modelNote}</p>
                <button
                  type="button"
                  onClick={() => setSizeChartOpen(true)}
                  className="text-[12px] font-medium text-[#0A0A0A] underline underline-offset-[3px] cursor-pointer"
                >
                  Size Chart
                </button>
              </div>
            </div>

            {/* Stacked CTAs — Exact Black + Violet Button Pair */}
            <div ref={mainCtaRef} className="mt-8 space-y-[8px]">
              <button
                type="button"
                onClick={handleAdd}
                disabled={stock === 0}
                className="w-full h-[44px] bg-[#000000] text-white text-[12.5px] font-semibold tracking-[0.01em] hover:bg-[#1D1D1D] disabled:opacity-45 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {ctaContent}
              </button>

              {!isSelectedSizeOos && (
                <button
                  type="button"
                  onClick={handleAdd}
                  className="w-full h-[44px] bg-[#5A31F4] hover:bg-[#4922DC] text-white text-[13px] font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Express checkout</span>
                  <span className="rounded-[2px] bg-white px-[5px] py-[1px] text-[10px] font-bold leading-tight text-[#5A31F4]">
                    Pay
                  </span>
                </button>
              )}
            </div>

            {/* Borderless Trust Rows */}
            <div className="mt-5 space-y-[18px]">
              <div className="flex items-center justify-between gap-3 text-[12px]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-[34px] flex justify-center shrink-0">
                    <Gift size={16} strokeWidth={1.6} className="text-[#15803D]" />
                  </div>
                  <span className="text-[#15803D] truncate">
                    Buy With Confidence: 30-Day Free Returns
                  </span>
                </div>
                <ChevronRight size={13} strokeWidth={1.5} className="text-[#333333] shrink-0" />
              </div>

              <div className="flex items-center justify-between gap-3 text-[12px]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-[34px] flex justify-center shrink-0">
                    <span className="flex h-[18px] w-[20px] items-center justify-center rounded-[3px] bg-[#0A0A0A] text-[9px] font-bold text-white">
                      4x
                    </span>
                  </div>
                  <span className="text-[#222222] leading-[1.45]">
                    Make 4 interest-free payments of {installmentLabel} fortnightly
                  </span>
                </div>
                <ChevronRight size={13} strokeWidth={1.5} className="text-[#333333] shrink-0" />
              </div>

              <div className="flex items-center justify-between gap-3 text-[12px]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-[34px] flex justify-center shrink-0">
                    {currency === 'INR' ? (
                      <IndiaFlagCircle />
                    ) : (
                      <Globe size={17} strokeWidth={1.5} className="text-[#111111]" />
                    )}
                  </div>
                  <span className="text-[#222222] leading-[1.45]">
                    Free shipping. Duties &amp; Taxes Calculated at Checkout.
                  </span>
                </div>
                <ChevronRight size={13} strokeWidth={1.5} className="text-[#333333] shrink-0" />
              </div>
            </div>

            {/* Loyalty Points Badge */}
            <div className="mt-7 flex items-center gap-4">
              <div
                className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[6px] text-white text-[20px] font-semibold tracking-tight"
                style={{
                  background:
                    'linear-gradient(145deg, #2D2D31 0%, #111113 55%, #050506 100%)',
                }}
              >
                G
              </div>
              <div className="text-[12px] leading-[1.5]">
                <p className="text-[#111111]">
                  Earn <strong className="font-semibold">{rewardPoints}</strong> member
                  points
                </p>
                <p className="text-[#555555] mt-0.5">
                  <Link
                    to="/login"
                    className="underline underline-offset-2 text-[#111111]"
                  >
                    Log in
                  </Link>{' '}
                  or{' '}
                  <Link
                    to="/login"
                    className="underline underline-offset-2 text-[#111111]"
                  >
                    Sign up
                  </Link>{' '}
                  now to claim points
                </p>
              </div>
            </div>

            {/* Compact Style With Strip */}
            {styleWithProducts.length > 0 && (
              <div className="mt-10 space-y-3">
                <h2 className="text-[13px] font-semibold text-[#0A0A0A]">
                  Style With
                </h2>
                <div className="grid grid-cols-4 gap-[6px]">
                  {styleWithProducts.map((p) => {
                    const pPrice = p.priceUSD || p.salePrice || p.price || 0;
                    const pCompare =
                      p.compareAtUSD || (p.salePrice ? p.price : null);
                    return (
                      <button
                        key={p.slug}
                        type="button"
                        onClick={() => onSelectProduct?.(p)}
                        className="text-left group cursor-pointer"
                      >
                        <div className="aspect-[1/1.15] w-full bg-white p-2 overflow-hidden">
                          <GarmentSVG
                            product={p}
                            color={p.colors?.[0]}
                            slideType="flatlay"
                            className="transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                        <p className="mt-1.5 text-[11.5px] font-medium text-[#111111] tabular-nums leading-tight">
                          {formatPrice(pPrice, currency)}
                        </p>
                        {pCompare && pCompare > pPrice && (
                          <s className="block mt-0.5 text-[11.5px] text-[#8A8A8A] tabular-nums leading-tight">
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

        {/* One-Line Garment Summary */}
        <div className="px-4 md:px-0 mt-10 lg:mt-14">
          <p className="text-[12.5px] lg:text-[13.5px] text-[#1A1A1A] leading-relaxed">
            Mens - {shortLine}
          </p>
        </div>

        {/* Key Features Horizontal Snap Carousel */}
        <section className="mt-9 lg:mt-12 pl-4 md:pl-0 pr-0 md:pr-0">
          <h2 className="text-[14.5px] lg:text-[15.5px] font-bold text-[#0A0A0A] mb-4 pr-4">
            Key Features
          </h2>
          <div className="flex overflow-x-auto gap-[6px] pr-4 md:pr-0 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:grid md:grid-cols-3 md:overflow-visible">
            {keyFeatures.map((feat, idx) => (
              <div
                key={idx}
                className="w-[78vw] sm:w-[320px] md:w-auto shrink-0 snap-start border-[1.5px] border-[#0A0A0A] bg-white flex flex-col"
              >
                <div className="aspect-[1/0.88] w-full overflow-hidden bg-[#111111]">
                  <GarmentSVG
                    product={product}
                    color={activeColor}
                    slideType={feat.slideType || 'detail'}
                  />
                </div>
                <div className="bg-[#B5B5B5] px-4 py-4 flex-1 min-h-[104px]">
                  <h3 className="text-[12.5px] font-semibold text-[#0A0A0A]">
                    {feat.title}
                  </h3>
                  <p className="text-[12px] text-[#3F3F3F] mt-1.5 leading-snug">
                    {feat.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Performance Metrics */}
        <section className="px-4 md:px-0 mt-10 lg:mt-14">
          <h2 className="text-[14.5px] lg:text-[15.5px] font-bold text-[#0A0A0A] mb-4">
            Performance
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-[5px]">
            {performanceMetrics.map((metric, idx) => {
              const Icon = ICON_MAP[metric.icon] || ShieldCheck;
              return (
                <div
                  key={idx}
                  className="bg-white px-5 py-5 flex items-center gap-6"
                >
                  <div className="w-[40px] flex justify-center shrink-0">
                    <Icon
                      size={30}
                      strokeWidth={1.15}
                      className="text-[#0A0A0A]"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-baseline justify-between gap-3 mb-2.5">
                      <span className="text-[12.5px] font-semibold text-[#0A0A0A]">
                        {metric.label}
                      </span>
                      <span className="text-[12px] text-[#1A1A1A] tabular-nums">
                        {metric.score}/5
                      </span>
                    </div>
                    <SegmentedBar value={metric.score} max={5} />
                    <p className="text-[12px] text-[#808080] mt-2.5">
                      {metric.note}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Long Editorial Paragraph + Stacked White Accordions + Breadcrumb */}
        <section className="px-4 md:px-0 mt-10 lg:mt-14 max-w-3xl">
          <p className="text-[12.5px] leading-[1.6] text-[#222222]">
            {longDescription}
          </p>

          <div className="mt-7 space-y-[5px]">
            {accordions.map((acc) => {
              const isOpen = openAccordion === acc.id;
              return (
                <div key={acc.id} className="bg-white">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenAccordion(isOpen ? '' : acc.id)}
                    className="w-full px-5 py-4 flex items-center justify-between text-left text-[12.5px] font-semibold text-[#0A0A0A] cursor-pointer"
                  >
                    <span>{acc.title}</span>
                    <ChevronRight
                      size={14}
                      strokeWidth={1.5}
                      className={`text-[#111111] transition-transform duration-200 ${
                        isOpen ? 'rotate-90' : ''
                      }`}
                    />
                  </button>
                  {isOpen && <div className="px-5 pb-5">{acc.content}</div>}
                </div>
              );
            })}
          </div>

          {/* Breadcrumbs Below Accordions */}
          <nav
            aria-label="Breadcrumb"
            className="mt-5 flex flex-wrap items-center gap-1.5 text-[12px] text-[#777777]"
          >
            <Link
              to="/"
              className="underline underline-offset-2 text-[#111111]"
            >
              Home
            </Link>
            <ChevronRight size={11} className="text-[#888888]" />
            <Link
              to={`/collection/${product.category || 'all'}`}
              className="capitalize underline underline-offset-2 text-[#111111]"
            >
              {product.category || 'Collection'}
            </Link>
            <ChevronRight size={11} className="text-[#888888]" />
            <span>{product.name}</span>
          </nav>
        </section>

        {/* Bottom Full Style With — Exact 2-Col / 4-Col Card Layout */}
        {styleWithProducts.length > 0 && (
          <section className="mt-14">
            <h2 className="px-4 md:px-0 text-[14px] lg:text-[15px] font-semibold text-[#0A0A0A] mb-3">
              Style With
            </h2>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-[4px] gap-y-[6px] bg-white">
              {styleWithProducts.map((p) => {
                const pColors = p.colors || [];
                const pPrimaryColor = pColors[0];
                const pPrice = p.priceUSD || p.salePrice || p.price || 0;
                const pCompare =
                  p.compareAtUSD || (p.salePrice ? p.price : null);
                const pDiscount =
                  p.discount ||
                  (pCompare && pCompare > pPrice
                    ? Math.round(((pCompare - pPrice) / pCompare) * 100)
                    : null);
                const pWishlisted = wishlistIds.includes(p.id || p.slug);
                const quickSize = p.sizes?.includes('L')
                  ? 'L'
                  : p.sizes?.[0] || 'M';

                return (
                  <article key={p.slug} className="flex flex-col bg-white">
                    <div className="relative aspect-[1/1.05] bg-[#F7F7F7] p-4 overflow-hidden">
                      {pDiscount && (
                        <span className="absolute left-3 top-3 z-10 text-[10px] font-semibold uppercase tracking-[0.04em] text-[#B91C1C]">
                          SALE
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => onToggleWishlist?.(p.id || p.slug)}
                        aria-label={`Save ${p.name}`}
                        className="absolute right-3 top-3 z-10 text-[#111111] hover:opacity-65 cursor-pointer"
                      >
                        <Bookmark
                          size={13}
                          strokeWidth={1.4}
                          fill={pWishlisted ? '#0A0A0A' : 'none'}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectProduct?.(p)}
                        className="block h-full w-full cursor-pointer"
                      >
                        <GarmentSVG
                          product={p}
                          color={pPrimaryColor}
                          slideType="flatlay"
                        />
                      </button>
                    </div>

                    <div className="px-3 pt-2.5 pb-5 flex flex-col flex-1">
                      <div className="flex items-center justify-between min-h-[18px]">
                        <span className="text-[10px] font-medium uppercase tracking-[0.03em] text-[#B91C1C]">
                          {pDiscount ? `${pDiscount}% OFF` : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onAddToCart?.(p, quickSize, pPrimaryColor?.name)
                          }
                          aria-label={`Quick add ${p.name}`}
                          className="text-[#111111] hover:opacity-60 p-0.5 cursor-pointer"
                        >
                          <Plus size={14} strokeWidth={1.4} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectProduct?.(p)}
                        className="mt-1.5 text-left text-[12px] font-semibold text-[#0A0A0A] leading-snug hover:underline cursor-pointer"
                      >
                        {p.name}
                      </button>

                      <p className="mt-0.5 text-[11.5px] text-[#555555] capitalize">
                        {pPrimaryColor?.name || 'Standard'}
                      </p>

                      {pColors.length > 0 && (
                        <div className="mt-1.5 flex items-center gap-1.5">
                          <div className="flex items-center gap-1">
                            {pColors.slice(0, 3).map((c) => (
                              <span
                                key={c.name}
                                className="h-[9px] w-[9px] rounded-full border border-black/15"
                                style={{ backgroundColor: c.hex || '#18181B' }}
                              />
                            ))}
                          </div>
                          <span className="text-[10.5px] text-[#777777]">
                            {pColors.length}{' '}
                            {pColors.length === 1 ? 'Colour' : 'Colours'}
                          </span>
                        </div>
                      )}

                      <p className="mt-2.5 text-[11px] text-[#777777] leading-[1.4] line-clamp-2">
                        {p.shortDesc || p.desc || p.description}
                      </p>

                      <div className="mt-auto pt-2 flex items-center gap-2 text-[12px] tabular-nums">
                        {pCompare && pCompare > pPrice && (
                          <s className="text-[#777777]">
                            {formatPrice(pCompare, currency)}
                          </s>
                        )}
                        <span
                          className={`font-medium ${
                            pDiscount ? 'text-[#B91C1C]' : 'text-[#0A0A0A]'
                          }`}
                        >
                          {formatPrice(pPrice, currency)}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Mobile Sticky Bottom Bar — Exact Pure Black Centered CTA */}
      <div
        className={`md:hidden fixed bottom-0 inset-x-0 z-40 transition-transform duration-300 ${
          showStickyCta ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <button
          type="button"
          onClick={handleAdd}
          disabled={stock === 0}
          className="w-full h-[48px] bg-[#000000] text-white text-[12.5px] font-semibold tracking-[0.01em] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
        >
          {ctaContent}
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
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em]">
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
              <h3 className="text-[13px] font-semibold uppercase tracking-[0.06em]">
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
              <div className="flex justify-between text-[12px] text-[#555555]">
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
                      : 'bg-white text-[#555555] border-black/15'
                  }`}
                >
                  {pref}
                </button>
              ))}
            </div>

            <div className="bg-[#F7F7F7] px-4 py-3 flex items-center justify-between">
              <span className="text-[12px] text-[#555555]">Suggested Size</span>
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
              className="w-full h-11 bg-[#0A0A0A] text-white text-[12px] uppercase tracking-[0.06em] cursor-pointer"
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
