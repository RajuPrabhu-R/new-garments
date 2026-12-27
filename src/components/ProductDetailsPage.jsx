import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Truck,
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

export default function ProductDetailsPage({
  product,
  currency = 'USD',
  wishlistIds = [],
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onBack,
}) {
  const [colorIdx, setColorIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(
    product.sizes?.includes('L') ? 'L' : product.sizes?.[0] || 'M'
  );
  const [activeSlide, setActiveSlide] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState('details');
  const [addedFlash, setAddedFlash] = useState(false);
  const [sizeUnit, setSizeUnit] = useState('in');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setColorIdx(0);
    setSelectedSize(product.sizes?.includes('L') ? 'L' : product.sizes?.[0] || 'M');
    setActiveSlide(0);
    setLightboxOpen(false);
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 380);
    return () => window.clearTimeout(timer);
  }, [product.slug, product.sizes]);

  const activeColor = product.colors?.[colorIdx] || product.colors?.[0];
  const isWishlisted = wishlistIds.includes(product.id || product.slug);
  const activePrice = product.priceUSD || product.salePrice || product.price || 0;
  const compareAt = product.compareAtUSD || (product.salePrice ? product.price : null);
  const saveAmt = compareAt && compareAt > activePrice ? compareAt - activePrice : 0;
  const discountPct =
    product.discount || (compareAt && compareAt > activePrice ? Math.round((saveAmt / compareAt) * 100) : null);
  const stock = product.stock ?? 10;

  const styleWithProducts = useMemo(() => {
    const others = STYLE_WITH_SLUGS.map((slug) => PRODUCTS.find((p) => p.slug === slug)).filter(
      (p) => p && p.slug !== product.slug
    );
    return others.length >= 3 ? others.slice(0, 4) : PRODUCTS.filter((p) => p.slug !== product.slug).slice(0, 4);
  }, [product.slug]);

  const handleAdd = () => {
    onAddToCart?.(product, selectedSize, activeColor?.name);
    setAddedFlash(true);
    window.setTimeout(() => setAddedFlash(false), 1400);
  };

  const sizeRows = [
    { size: 'XS', chest: 44, length: 26.5, shoulder: 22 },
    { size: 'S', chest: 46, length: 27.5, shoulder: 23 },
    { size: 'M', chest: 48, length: 28.5, shoulder: 24 },
    { size: 'L', chest: 50, length: 29.5, shoulder: 25 },
    { size: 'XL', chest: 52, length: 30.5, shoulder: 26 },
  ];
  const mult = sizeUnit === 'cm' ? 2.54 : 1;

  if (loading) {
    return (
      <main className="bg-white min-h-screen">
        <ProductDetailSkeleton />
      </main>
    );
  }

  return (
    <main className="bg-white text-[#0A0A0A] pt-[56px] lg:pt-[46px] pb-24 md:pb-16">
      {/* Breadcrumb Bar */}
      <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-3.5 flex items-center justify-between text-[11px] text-[#6B6B6B] border-b border-[#EFEFEF]">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 hover:text-black cursor-pointer shrink-0"
          >
            <ArrowLeft size={13} strokeWidth={1.5} />
            <span>Back</span>
          </button>
          <span>/</span>
          <Link to={`/collection/${product.category || 'all'}`} className="capitalize hover:text-black shrink-0">
            {product.category || 'Collection'}
          </Link>
          <span className="hidden sm:inline">/</span>
          <span className="hidden sm:inline text-[#0A0A0A] font-medium truncate">
            {product.name}
          </span>
        </div>
        <span className="text-[10.5px] uppercase tracking-[0.08em] text-[#6B6B6B] shrink-0">
          {product.sku}
        </span>
      </div>

      {/* Main Editorial Grid */}
      <div className="max-w-[1440px] mx-auto px-0 md:px-6 lg:px-8 pt-0 md:pt-6">
        <div className="grid grid-cols-1 md:grid-cols-[1.25fr_340px] lg:grid-cols-[1.45fr_420px] gap-6 lg:gap-14 items-start">
          {/* LEFT: Gallery */}
          <div>
            {/* Mobile Single Slide Gallery */}
            <div className="md:hidden relative aspect-[3/4] bg-[#F2F2F2] overflow-hidden">
              <GarmentSVG
                product={product}
                color={activeColor}
                slideType={SLIDES[activeSlide].key}
              />
              <button
                type="button"
                onClick={() => setActiveSlide((s) => (s + SLIDES.length - 1) % SLIDES.length)}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 h-9 w-9 bg-white/90 flex items-center justify-center border border-black/10 cursor-pointer"
                aria-label="Previous view"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => setActiveSlide((s) => (s + 1) % SLIDES.length)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 h-9 w-9 bg-white/90 flex items-center justify-center border border-black/10 cursor-pointer"
                aria-label="Next view"
              >
                <ChevronRight size={18} />
              </button>
              <span className="absolute bottom-3 left-3 bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]">
                {SLIDES[activeSlide].label} · {activeSlide + 1}/{SLIDES.length}
              </span>
              <div className="absolute bottom-3.5 right-3 flex gap-1.5">
                {SLIDES.map((sl, i) => (
                  <button
                    key={sl.key}
                    type="button"
                    onClick={() => setActiveSlide(i)}
                    className={`h-1.5 w-1.5 rounded-full transition-all ${
                      i === activeSlide ? 'bg-black scale-125' : 'bg-black/25'
                    }`}
                    aria-label={sl.label}
                  />
                ))}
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
                  <span className="absolute bottom-3 left-3 bg-white/90 px-2 py-1 text-[9.5px] font-semibold uppercase tracking-[0.1em]">
                    {sl.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* RIGHT: Sticky Buy Box */}
          <div className="px-4 md:px-0 md:sticky md:top-[68px] space-y-5">
            {/* Eyebrow & Title */}
            <div className="space-y-2 border-b border-[#EFEFEF] pb-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#6B6B6B]">
                  {product.line || 'GARMENTS'} {product.gsm ? `· ${product.gsm}` : ''}
                </span>
                {stock <= 5 && stock > 0 && (
                  <span className="text-[10px] font-semibold uppercase tracking-[0.06em] text-[#C81E1E]">
                    Only {stock} left
                  </span>
                )}
              </div>

              <div className="flex items-start justify-between gap-4">
                <h1 className="text-[20px] lg:text-[22px] font-semibold tracking-[-0.02em] leading-tight">
                  {product.name}
                </h1>
                <div className="text-right shrink-0 tabular-nums">
                  <div className="flex items-center gap-2 justify-end">
                    {compareAt && (
                      <s className="text-[13px] text-[#6B6B6B]">{formatPrice(compareAt, currency)}</s>
                    )}
                    <span
                      className={`text-[15px] font-semibold ${
                        compareAt ? 'text-[#C81E1E]' : 'text-[#0A0A0A]'
                      }`}
                    >
                      {formatPrice(activePrice, currency)}
                    </span>
                  </div>
                  {discountPct && (
                    <p className="text-[10.5px] font-semibold text-[#C81E1E] uppercase tracking-[0.04em]">
                      {discountPct}% Off — Save {formatPrice(saveAmt, currency)}
                    </p>
                  )}
                </div>
              </div>
              <p className="text-[12px] text-[#575757] leading-relaxed">
                {product.desc || product.shortDesc}
              </p>
            </div>

            {/* Colour Swatch Thumbnails */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-[12px]">
                <span>
                  <span className="text-[#6B6B6B]">Colour:</span>{' '}
                  <strong className="font-medium capitalize">{activeColor?.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => onToggleWishlist?.(product.id || product.slug)}
                  className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#575757] hover:text-black cursor-pointer"
                >
                  <Bookmark size={13} strokeWidth={1.5} fill={isWishlisted ? '#0A0A0A' : 'none'} />
                  <span>{isWishlisted ? 'Saved' : 'Save'}</span>
                </button>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {(product.colors || []).map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setColorIdx(idx)}
                    className={`aspect-[3/4] bg-[#F2F2F2] overflow-hidden border transition-colors cursor-pointer ${
                      idx === colorIdx ? 'border-black border-b-2' : 'border-transparent hover:border-black/40'
                    }`}
                    title={c.name}
                  >
                    <GarmentSVG product={product} color={c} slideType="flatlay" />
                  </button>
                ))}
              </div>
            </div>

            {/* Size Selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold uppercase tracking-[0.08em]">
                  Size: {selectedSize}
                </span>
                <button
                  type="button"
                  onClick={() => setOpenAccordion('size')}
                  className="text-[#6B6B6B] underline underline-offset-2 hover:text-black cursor-pointer"
                >
                  Size Guide
                </button>
              </div>

              <div className="grid grid-cols-5 gap-1.5">
                {(product.sizes || ['XS', 'S', 'M', 'L', 'XL']).map((sz) => {
                  const active = selectedSize === sz;
                  return (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`h-[44px] border text-[12px] font-medium uppercase transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#0A0A0A] text-white border-[#0A0A0A]'
                          : 'bg-white text-[#0A0A0A] border-[#E5E5E5] hover:border-[#0A0A0A]'
                      }`}
                    >
                      {sz}
                    </button>
                  );
                })}
              </div>

              {product.modelNote && (
                <p className="text-[11px] text-[#6B6B6B] pt-0.5">{product.modelNote}</p>
              )}
            </div>

            {/* Primary CTA */}
            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleAdd}
                disabled={stock === 0}
                className="w-full h-[48px] bg-[#0A0A0A] text-white text-[12px] font-semibold uppercase tracking-[0.1em] hover:bg-[#222] disabled:opacity-45 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {stock === 0 ? (
                  'Sold Out'
                ) : addedFlash ? (
                  <>
                    <Check size={15} />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  `Add to Bag — ${formatPrice(activePrice, currency)}`
                )}
              </button>

              {/* Trust Strip */}
              <div className="grid grid-cols-2 gap-2 pt-1 text-[11px] text-[#575757]">
                <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EFEFEF] px-3 py-2">
                  <Truck size={14} strokeWidth={1.4} className="shrink-0" />
                  <span>Free express over {formatPrice(300, currency)}</span>
                </div>
                <div className="flex items-center gap-2 bg-[#FAFAFA] border border-[#EFEFEF] px-3 py-2">
                  <ShieldCheck size={14} strokeWidth={1.4} className="shrink-0" />
                  <span>30-day free returns</span>
                </div>
              </div>
            </div>

            {/* Accordions */}
            <div className="border-t border-[#E5E5E5] divide-y divide-[#E5E5E5] text-[12px]">
              {[
                {
                  id: 'details',
                  title: 'Details & Fabrication',
                  content: (
                    <div className="space-y-2 text-[#575757] leading-relaxed">
                      <p>{product.fabric || product.description}</p>
                      <ul className="list-disc pl-4 space-y-1">
                        <li>Weight: {product.gsm || 'Heavyweight Cotton'}</li>
                        <li>Fit: Boxy dropped-shoulder silhouette</li>
                        <li>Wash cold inside out, dry flat</li>
                      </ul>
                    </div>
                  ),
                },
                {
                  id: 'size',
                  title: 'Size & Measurements',
                  content: (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] text-[#6B6B6B]">Relaxed true-to-size fit</span>
                        <div className="flex border border-black text-[10px] font-semibold">
                          <button
                            type="button"
                            onClick={() => setSizeUnit('in')}
                            className={`px-2 py-0.5 cursor-pointer ${sizeUnit === 'in' ? 'bg-black text-white' : ''}`}
                          >
                            IN
                          </button>
                          <button
                            type="button"
                            onClick={() => setSizeUnit('cm')}
                            className={`px-2 py-0.5 cursor-pointer ${sizeUnit === 'cm' ? 'bg-black text-white' : ''}`}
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
                          {sizeRows.map((r) => (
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
                  ),
                },
                {
                  id: 'shipping',
                  title: 'Shipping & Returns',
                  content: (
                    <p className="text-[#575757] leading-relaxed">
                      Worldwide express DHL delivery in 2–4 business days. Complimentary shipping on orders over {formatPrice(300, currency)}. Easy 30-day returns and size exchanges.
                    </p>
                  ),
                },
              ].map((acc) => {
                const isOpen = openAccordion === acc.id;
                return (
                  <div key={acc.id}>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? '' : acc.id)}
                      className="w-full py-3.5 flex items-center justify-between font-medium text-left cursor-pointer"
                    >
                      <span>{acc.title}</span>
                      <ChevronDown
                        size={15}
                        strokeWidth={1.5}
                        className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
                      />
                    </button>
                    {isOpen && <div className="pb-4">{acc.content}</div>}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* STYLE WITH */}
        <section className="px-4 md:px-0 mt-16 lg:mt-20 border-t border-[#EFEFEF] pt-10">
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

      {/* Mobile Sticky Add-to-Bag Bar */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-black text-white px-4 py-2.5 flex items-center gap-3 border-t border-white/15">
        <div className="h-11 w-9 bg-[#F2F2F2] shrink-0 overflow-hidden">
          <GarmentSVG product={product} color={activeColor} slideType="flatlay" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-semibold truncate">{product.name}</p>
          <p className="text-[10.5px] text-white/70 tabular-nums">
            {formatPrice(activePrice, currency)} · Size {selectedSize}
          </p>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="h-[38px] px-4 bg-white text-black text-[10.5px] font-semibold uppercase tracking-[0.08em] shrink-0 cursor-pointer"
        >
          Add
        </button>
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col">
          <div className="h-[54px] px-5 border-b border-[#E5E5E5] flex items-center justify-between text-[12px]">
            <span className="font-medium">
              {product.name} — {SLIDES[activeSlide].label} ({activeSlide + 1}/{SLIDES.length})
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
              onClick={() => setActiveSlide((s) => (s + SLIDES.length - 1) % SLIDES.length)}
              className="absolute left-4 h-10 w-10 bg-white border border-black/10 flex items-center justify-center cursor-pointer"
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
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
