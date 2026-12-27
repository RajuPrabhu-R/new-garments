import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MoveHorizontal } from 'lucide-react';
import { CATEGORIES, formatPrice } from '../data/products';
import GarmentSVG from './GarmentSVG';
import ProductCard from './ProductCard';
import { CategoryGridSkeleton, ProductGridSkeleton } from './SectionLoader';

gsap.registerPlugin(ScrollTrigger);

const HERO_PIECES = [
  { id: '01', slug: 'owners-club-hoodie-black', label: 'Owners Club Hoodie' },
  { id: '02', slug: 'mh-worker-jacket', label: 'MH Worker Jacket' },
  { id: '03', slug: 'apex-low-sneaker', label: 'Apex Low Sneaker' },
];

export default function ReserveHome({
  products = [],
  currency = 'USD',
  wishlistIds = [],
  onToggleWishlist,
  onSelectProduct,
  onQuickAdd,
}) {
  const [showModel, setShowModel] = useState(true);
  const [loadingSections, setLoadingSections] = useState(true);
  const [heroPieceIdx, setHeroPieceIdx] = useState(0);
  const [splitPct, setSplitPct] = useState(50);
  const [dragging, setDragging] = useState(false);
  const heroRef = useRef(null);
  const mainRef = useRef(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoadingSections(false), 450);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-reveal', {
        y: 26,
        opacity: 0,
        duration: 0.85,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform',
      });
    }, mainRef);
    return () => ctx.revert();
  }, []);

  const updateSplitFromClientX = (clientX) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const raw = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.min(82, Math.max(18, raw)));
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => {
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      updateSplitFromClientX(clientX);
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [dragging]);

  const featured = products.slice(0, 8);
  const saleSpotlight = products.filter((p) => p.discount >= 25).slice(0, 4);
  const heroPieceMeta = HERO_PIECES[heroPieceIdx];
  const heroProduct =
    products.find((p) => p.slug === heroPieceMeta.slug) || products[0];
  const catPreview = CATEGORIES.map((cat) => ({
    ...cat,
    sample: products.find((p) => p.category === cat.slug) || products[0],
  }));

  return (
    <main ref={mainRef} className="bg-white text-[#0A0A0A]">
      {/* HERO — Interactive Split-Lookbook (On-Model vs. Flat-Lay) */}
      <section
        ref={heroRef}
        onMouseDown={(e) => {
          if (e.target.closest('a,button')) return;
          setDragging(true);
          updateSplitFromClientX(e.clientX);
        }}
        onTouchStart={(e) => {
          if (e.target.closest('a,button')) return;
          setDragging(true);
          updateSplitFromClientX(e.touches[0].clientX);
        }}
        className="hero-section relative min-h-[88dvh] lg:min-h-[92dvh] w-full overflow-hidden select-none cursor-ew-resize"
      >
        {/* RIGHT LAYER (Full base): Clean Studio Flat-Lay */}
        <div className="absolute inset-0 bg-[#F2F2F2] flex items-center justify-center">
          {heroProduct && (
            <div className="h-[78%] lg:h-[86%] aspect-[3/4] max-w-[90vw] pointer-events-none">
              <GarmentSVG
                product={heroProduct}
                color={heroProduct.colors?.[0]}
                slideType="flatlay"
              />
            </div>
          )}
          {/* Right-side inverted black wordmark */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="font-wordmark text-[17vw] lg:text-[13.5vw] font-bold uppercase tracking-[0.03em] leading-none text-[#0A0A0A]">
              GARMENTS
            </span>
          </div>
          <span className="pointer-events-none absolute top-20 lg:top-16 right-4 lg:right-8 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#0A0A0A]/65">
            Flat-Lay Packshot
          </span>
        </div>

        {/* LEFT LAYER (Clipped by slider): Dark Editorial On-Model */}
        <div
          className="absolute inset-0 bg-[#141416] flex items-center justify-center overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#232327] via-[#141416] to-[#0A0A0C]" />
          {heroProduct && (
            <div className="relative h-[82%] lg:h-[90%] aspect-[3/4] max-w-[90vw] opacity-90 pointer-events-none">
              <GarmentSVG
                product={heroProduct}
                color={heroProduct.colors?.[0]}
                slideType="front"
              />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/45 pointer-events-none" />
          <div className="absolute inset-0 rsv-grain" />

          {/* Left-side white wordmark aligned identically across seam */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <span className="font-wordmark text-[17vw] lg:text-[13.5vw] font-bold uppercase tracking-[0.03em] leading-none text-white">
              GARMENTS
            </span>
          </div>
          <span className="pointer-events-none absolute top-20 lg:top-16 left-4 lg:left-8 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/75">
            On-Model Editorial
          </span>
        </div>

        {/* DRAGGABLE CENTER SEAM & HANDLE */}
        <div
          className="absolute inset-y-0 z-20 pointer-events-none"
          style={{ left: `${splitPct}%` }}
        >
          <div className="absolute inset-y-0 -translate-x-1/2 w-[1.5px] bg-white shadow-[0_0_12px_rgba(0,0,0,0.45)]" />
          <button
            type="button"
            onMouseDown={(e) => {
              e.stopPropagation();
              setDragging(true);
            }}
            onTouchStart={(e) => {
              e.stopPropagation();
              setDragging(true);
            }}
            aria-label="Drag to compare On-Model and Flat-Lay"
            className="pointer-events-auto absolute top-1/2 -translate-x-1/2 -translate-y-1/2 h-11 w-11 rounded-full bg-white text-[#0A0A0A] shadow-[0_4px_20px_rgba(0,0,0,0.28)] border border-black/10 flex items-center justify-center hover:scale-105 transition-transform cursor-ew-resize"
          >
            <MoveHorizontal size={17} strokeWidth={1.8} />
          </button>
        </div>

        {/* Bottom Controls Bar */}
        <div className="absolute bottom-6 lg:bottom-10 inset-x-0 z-30 pointer-events-none">
          <div className="max-w-[1440px] mx-auto px-4 lg:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            {/* Left CTAs */}
            <div className="hero-reveal pointer-events-auto flex flex-wrap items-center gap-2.5">
              <Link
                to="/collection/sale"
                className="h-[42px] px-6 bg-[#0A0A0A] text-white border border-white/25 text-[11px] font-semibold uppercase tracking-[0.1em] inline-flex items-center justify-center hover:bg-white hover:text-[#0A0A0A] transition-colors"
              >
                Shop Vault Sale
              </Link>
              <Link
                to="/collection/247"
                className="h-[42px] px-6 bg-white text-[#0A0A0A] border border-black/20 text-[11px] font-semibold uppercase tracking-[0.1em] inline-flex items-center justify-center hover:bg-[#0A0A0A] hover:text-white transition-colors"
              >
                Explore 247
              </Link>
            </div>

            {/* Right: Hero Piece Switcher */}
            <div className="hero-reveal pointer-events-auto flex items-center gap-2 bg-black/75 backdrop-blur-md text-white px-3 py-2 border border-white/15">
              <span className="text-[10px] uppercase tracking-[0.12em] text-white/60 pr-1 hidden sm:inline">
                Drag Seam
              </span>
              {HERO_PIECES.map((piece, idx) => (
                <button
                  key={piece.id}
                  type="button"
                  onClick={() => setHeroPieceIdx(idx)}
                  className={`px-2 py-1 text-[10.5px] font-semibold tabular-nums transition-colors cursor-pointer ${
                    idx === heroPieceIdx
                      ? 'bg-white text-black'
                      : 'text-white/70 hover:text-white'
                  }`}
                >
                  {piece.id}
                </button>
              ))}
              {heroProduct && (
                <button
                  type="button"
                  onClick={() => onSelectProduct?.(heroProduct)}
                  className="pl-2 border-l border-white/20 text-[11px] font-medium hover:underline underline-offset-2 cursor-pointer whitespace-nowrap"
                >
                  View {heroPieceMeta.label} →
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="bg-black text-white overflow-hidden py-3">
        <div className="rsv-marquee text-[10.5px] font-semibold uppercase tracking-[0.16em]">
          {Array.from({ length: 8 }).map((_, i) => (
            <span key={i} className="pr-10 whitespace-nowrap">
              THE VAULT SALE &middot; UP TO 60% OFF &nbsp;&bull;&nbsp; USE CODE VAULT10 FOR EXTRA 10% OFF &nbsp;&bull;&nbsp; FREE EXPRESS SHIPPING OVER $300
            </span>
          ))}
        </div>
      </div>

      {/* CATEGORY GRID */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-8 py-10 lg:py-14">
        <div className="flex items-end justify-between mb-5">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B]">
              Shop By Department
            </p>
            <h2 className="text-[22px] lg:text-[28px] font-semibold tracking-[-0.02em]">
              Collections
            </h2>
          </div>
          <Link to="/search" className="text-[11px] font-semibold uppercase tracking-[0.08em] border-b border-black pb-0.5">
            View All
          </Link>
        </div>

        {loadingSections ? (
          <CategoryGridSkeleton count={6} />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 lg:gap-4">
            {catPreview.map((cat) => (
              <Link
                key={cat.slug}
                to={`/collection/${cat.slug}`}
                className="group block bg-[#F2F2F2]"
              >
                <div className="aspect-[3/4] overflow-hidden">
                  {cat.sample && (
                    <GarmentSVG
                      product={cat.sample}
                      color={cat.sample.colors?.[0]}
                      slideType="flatlay"
                      className="rep-img"
                    />
                  )}
                </div>
                <div className="bg-white px-2.5 py-2.5 flex items-baseline justify-between">
                  <span className="text-[12px] font-semibold">{cat.label}</span>
                  <span className="text-[10.5px] text-[#6B6B6B]">{cat.count}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* SPLIT CAMPAIGN BANNER */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-8 pb-14">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {[
            {
              eyebrow: 'GARMENTS // MAINLINE',
              title: 'HEAVYWEIGHT ARCHIVE',
              cta: 'Shop Hoodies',
              to: '/collection/hoodies',
              product: products.find((p) => p.slug === 'owners-club-hoodie-white') || products[0],
            },
            {
              eyebrow: '247 DIVISION',
              title: 'ENGINEERED FOR MOVEMENT',
              cta: 'Shop 247',
              to: '/collection/247',
              product: products.find((p) => p.slug === '247-zip-hoodie') || products[1],
            },
          ].map((panel) => (
            <Link
              key={panel.title}
              to={panel.to}
              className="group relative aspect-[3/4] max-h-[640px] bg-[#EFEFEF] overflow-hidden flex items-end"
            >
              {panel.product && (
                <div className="absolute inset-0 scale-105 opacity-90">
                  <GarmentSVG
                    product={panel.product}
                    color={panel.product.colors?.[0]}
                    slideType="front"
                    className="rep-img"
                  />
                </div>
              )}
              <div className="relative z-10 w-full p-6 lg:p-9 bg-gradient-to-t from-black/80 via-black/25 to-transparent text-white">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-white/80 mb-1">
                  {panel.eyebrow}
                </p>
                <h3 className="font-wordmark text-[30px] lg:text-[40px] font-bold uppercase tracking-[0.04em] leading-none mb-4">
                  {panel.title}
                </h3>
                <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.1em] border-b border-white pb-0.5">
                  {panel.cta}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED GRID */}
      <section className="max-w-[1440px] mx-auto px-4 lg:px-8 pb-16">
        <div className="flex items-center justify-between gap-4 mb-5 flex-wrap">
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6B6B6B]">
              Curated Archive
            </p>
            <h2 className="text-[22px] lg:text-[28px] font-semibold tracking-[-0.02em]">
              Featured Pieces
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setShowModel((v) => !v)}
            className="inline-flex items-center gap-2 text-[12px] font-medium cursor-pointer"
          >
            <span>{showModel ? 'On Model' : 'Flat-Lay'}</span>
            <span className="h-[14px] w-[28px] border border-black p-px flex">
              <span
                className={`h-full w-1/2 bg-black transition-transform ${
                  showModel ? 'translate-x-0' : 'translate-x-full'
                }`}
              />
            </span>
          </button>
        </div>

        {loadingSections ? (
          <ProductGridSkeleton count={8} />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-2 lg:gap-x-3 gap-y-6">
            {featured.map((product) => (
              <ProductCard
                key={product.id || product.slug}
                product={product}
                currency={currency}
                showModel={showModel}
                isWishlisted={wishlistIds.includes(product.id || product.slug)}
                onToggleWishlist={onToggleWishlist}
                onQuickView={onSelectProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        )}
      </section>

      {/* DARK 247 / VAULT SPOTLIGHT */}
      <section className="relative bg-[#0E0E0E] text-white py-14 lg:py-16 overflow-hidden">
        <div className="absolute inset-0 rsv-grain" />
        <div className="relative z-10 max-w-[1440px] mx-auto px-4 lg:px-8">
          <div className="flex items-end justify-between mb-6 flex-wrap gap-3">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-white/60">
                Limited Archive Drops
              </p>
              <h2 className="text-[22px] lg:text-[30px] font-semibold tracking-[-0.02em]">
                Vault Sale Spotlight
              </h2>
            </div>
            <Link to="/collection/sale" className="text-[11px] font-semibold uppercase tracking-[0.08em] border-b border-white pb-0.5">
              Shop All Sale
            </Link>
          </div>

          {loadingSections ? (
            <ProductGridSkeleton count={4} cols="grid-cols-2 lg:grid-cols-4" dark />
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {saleSpotlight.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => onSelectProduct?.(p)}
                  className="group text-left bg-[#171717] border border-[#282828] overflow-hidden cursor-pointer"
                >
                  <div className="relative aspect-[3/4] bg-[#F2F2F2] overflow-hidden">
                    <GarmentSVG product={p} color={p.colors?.[0]} slideType="front" className="rep-img" />
                    <span className="absolute top-2.5 left-2.5 bg-white/90 text-[#C81E1E] text-[9.5px] font-semibold px-1.5 py-0.5 uppercase">
                      {p.discount}% OFF
                    </span>
                  </div>
                  <div className="p-3">
                    <p className="text-[12px] font-semibold text-white truncate">{p.name}</p>
                    <div className="mt-1 flex items-center gap-2 text-[11.5px] tabular-nums">
                      <s className="text-white/45">{formatPrice(p.price, currency)}</s>
                      <span className="text-[#FF6B6B] font-semibold">
                        {formatPrice(p.salePrice || p.price, currency)}
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
