import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import gsap from 'gsap';
import { ArrowLeft, SlidersHorizontal, X } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import ProductCard from './ProductCard';
import { ProductGridSkeleton } from './SectionLoader';

const COLLECTION_META = {
  all: {
    title: 'All Menswear',
    subtitle: 'Full Winter Vault architectural menswear and 247 essentials.',
  },
  sale: {
    title: 'The Vault Sale',
    subtitle: 'Archive & seasonal staples up to 60% off — use code VAULT10 for extra 10%.',
  },
  hoodies: {
    title: 'Hoodies',
    subtitle: 'Heavyweight 420–480GSM loopback cotton hoodies and quarter zips.',
  },
  't-shirts': {
    title: 'T-Shirts',
    subtitle: 'Boxy dropped-shoulder tees, thermal long sleeves, and waffle henleys.',
  },
  jackets: {
    title: 'Jackets',
    subtitle: 'Cropped canvas workwear jackets and wool-blend bombers.',
  },
  denim: {
    title: 'Denim & Bottoms',
    subtitle: 'Italian selvedge straight denim and heavyweight loopback sweatpants.',
  },
  footwear: {
    title: 'Footwear',
    subtitle: 'Minimalist court silhouettes crafted in full-grain Italian calfskin.',
  },
  caps: {
    title: 'Caps & Accessories',
    subtitle: 'Garment-washed twill caps, merino beanies, socks, and transit carry.',
  },
  outerwear: {
    title: 'Outerwear & Tailoring',
    subtitle: 'Double-faced virgin wool coats, storm trenches, and unpadded blazers.',
  },
  '247': {
    title: '247 On A Mission',
    subtitle: 'Performance-driven technical fleece, mesh shorts, and everyday essentials.',
  },
  heavyweight: {
    title: 'Heavyweight Jersey',
    subtitle: 'Pigment-dyed fleece, boxy hoodies, and matte technical shells.',
  },
  essentials: {
    title: 'Essentials & Carry',
    subtitle: 'Pleated wide-leg trousers, extra-fine merino knits, and Italian calfskin.',
  },
  vault: {
    title: 'The Vault Archive',
    subtitle: 'Numbered seasonal pieces and rare archive releases.',
  },
  'new-arrivals': {
    title: 'New Arrivals',
    subtitle: 'Latest seasonal releases across mainline and 247.',
  },
  collaborations: {
    title: 'Collaborations',
    subtitle: 'Limited capsule editions and archival partnerships.',
  },
};

export default function CollectionListingPage({
  products = PRODUCTS,
  currency,
  wishlistIds,
  onToggleWishlist,
  onQuickView,
  onQuickAdd,
}) {
  const navigate = useNavigate();
  const { collection = 'all' } = useParams();
  const key = collection.toLowerCase();
  const meta = COLLECTION_META[key] || {
    title: key.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase()),
    subtitle: 'Explore curated GARMENTS pieces.',
  };

  const [cols, setCols] = useState(4);
  const [showModel, setShowModel] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sortBy, setSortBy] = useState('featured');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSize, setSelectedSize] = useState('All');
  const [loading, setLoading] = useState(true);
  const pageRef = useRef(null);
  const drawerRef = useRef(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setSelectedCategory('All');
    setSelectedSize('All');
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 380);
    return () => window.clearTimeout(timer);
  }, [key]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.col-header', {
        y: 16,
        opacity: 0,
        duration: 0.55,
        ease: 'power2.out',
      });
      gsap.from('.product-card', {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.05,
        ease: 'power2.out',
        clearProps: 'transform',
      });
    }, pageRef);
    return () => ctx.revert();
  }, [key, selectedCategory, selectedSize, sortBy]);

  useEffect(() => {
    if (drawerOpen && drawerRef.current) {
      gsap.fromTo(
        drawerRef.current,
        { xPercent: 100 },
        { xPercent: 0, duration: 0.36, ease: 'power3.out' }
      );
    }
  }, [drawerOpen]);

  const baseProducts = useMemo(() => {
    if (key === 'all') return products;
    if (key === 'sale' || key === 'vault')
      return products.filter((p) => (p.discount && p.discount > 0) || p.badgeType === 'sale' || p.tags?.includes('sale'));
    if (key === '247' || key === 'heavyweight')
      return products.filter((p) => p.line === '247' || p.tags?.includes('247') || p.category === 'hoodies');
    if (key === 'new-arrivals')
      return products.filter((p) => p.tags?.includes('new-arrivals') || p.badge === 'New');
    if (key === 'collaborations')
      return products.filter((p) => p.tags?.includes('collaborations'));
    if (key === 'outerwear')
      return products.filter((p) => p.category === 'jackets' || p.row === 'outerwear');
    if (key === 'essentials')
      return products.filter((p) => p.category === 't-shirts' || p.category === 'socks' || p.row === 'essentials');
    const byCat = products.filter((p) => (p.category || '').toLowerCase() === key);
    if (byCat.length > 0) return byCat;
    return products.filter((p) => p.tags?.includes(key));
  }, [products, key]);

  const categories = useMemo(() => {
    const set = new Set(baseProducts.map((p) => p.category));
    return ['All', ...Array.from(set)];
  }, [baseProducts]);

  const filtered = useMemo(() => {
    let list = [...baseProducts];
    if (selectedCategory !== 'All') {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (selectedSize !== 'All') {
      list = list.filter((p) => p.sizes.includes(selectedSize));
    }
    if (sortBy === 'price-asc') list.sort((a, b) => a.priceUSD - b.priceUSD);
    if (sortBy === 'price-desc') list.sort((a, b) => b.priceUSD - a.priceUSD);
    return list;
  }, [baseProducts, selectedCategory, selectedSize, sortBy]);

  const gridColsClass =
    cols === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : cols === 3
      ? 'grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-2 lg:grid-cols-4';

  return (
    <div ref={pageRef} className="min-h-screen bg-white text-[#0D0E0E] pt-[56px] lg:pt-[46px]">
      {/* Collection Title Strip */}
      <div className="col-header border-b border-[#EAE9E9]">
        <div className="max-w-[1440px] mx-auto px-4 lg:px-8 py-6 lg:py-9 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-3">
          <button
            type="button"
            onClick={() => (window.history.length > 1 ? navigate(-1) : navigate('/'))}
            className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#575757] hover:text-[#0D0E0E] transition-colors cursor-pointer"
          >
            <ArrowLeft size={14} strokeWidth={1.6} />
            <span>Back</span>
          </button>
          <div className="space-y-1.5">
            <h1 className="text-[20px] lg:text-[24px] font-semibold tracking-[-0.02em] text-[#0D0E0E]">
              {meta.title}
            </h1>
            <p className="text-[12px] text-[#737373] max-w-xl">{meta.subtitle}</p>
          </div>
        </div>
        <span className="text-[11px] font-medium text-[#737373] tabular-nums">
          {filtered.length} {filtered.length === 1 ? 'Product' : 'Products'}
        </span>
        </div>
      </div>

      {/* Exact Represent Toolbar */}
      <div className="sticky top-[56px] lg:top-[46px] z-30 border-b border-[#EAE9E9] bg-white/[0.98] backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto flex h-[44px] items-center justify-between px-4 lg:px-8 text-[12px] font-medium">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              {[2, 3, 4].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setCols(n)}
                  aria-label={`${n} column grid`}
                  className={`flex items-center justify-center p-1 cursor-pointer transition-opacity ${
                    cols === n ? 'opacity-100' : 'opacity-35 hover:opacity-75'
                  }`}
                >
                  <span
                    className="grid gap-[1.5px]"
                    style={{
                      gridTemplateColumns: `repeat(${n === 2 ? 2 : n === 3 ? 3 : 4}, 3px)`,
                    }}
                  >
                    {Array.from({ length: n === 2 ? 4 : n === 3 ? 6 : 8 }).map((_, i) => (
                      <span key={i} className="h-[3px] w-[3px] bg-[#0D0E0E]" />
                    ))}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowModel((v) => !v)}
              className="flex items-center gap-2 text-[11.5px] font-medium cursor-pointer"
            >
              <span>Model</span>
              <span
                className={`relative inline-flex h-[12px] w-[22px] items-center border border-[#0D0E0E] transition-colors ${
                  showModel ? 'bg-white' : 'bg-[#0D0E0E]'
                }`}
              >
                <span
                  className={`h-[8px] w-[8px] transition-transform ${
                    showModel
                      ? 'translate-x-[11px] bg-[#0D0E0E]'
                      : 'translate-x-[1px] bg-white'
                  }`}
                />
              </span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="flex items-center gap-1.5 text-[11.5px] font-medium hover:opacity-65 cursor-pointer"
          >
            <SlidersHorizontal size={12} strokeWidth={1.6} />
            <span>Filter &amp; Sort</span>
          </button>
        </div>
      </div>

      {/* Product Grid */}
      <div className="max-w-[1440px] mx-auto">
      {loading ? (
        <div className="px-4 lg:px-6 py-6">
          <ProductGridSkeleton count={8} cols={gridColsClass} />
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-24 text-center space-y-4">
          <p className="text-[12px] text-[#737373]">No garments match the selected filters.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCategory('All');
              setSelectedSize('All');
              setSortBy('featured');
            }}
            className="btn-primary-rep px-6 py-2.5 text-[11px] uppercase cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className={`grid ${gridColsClass} gap-x-[1px] gap-y-0 bg-white pb-16`}>
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currency={currency}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onQuickView={onQuickView}
              onQuickAdd={onQuickAdd}
              showModel={showModel}
            />
          ))}
        </div>
      )}
      </div>

      {/* Slide-Over Filter & Sort Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-[90] flex justify-end">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            ref={drawerRef}
            className="relative z-10 w-full max-w-[400px] h-full bg-white p-6 flex flex-col justify-between overflow-y-auto border-l border-[#EAE9E9]"
          >
            <div className="space-y-8">
              <div className="flex items-center justify-between border-b border-[#EAE9E9] pb-4">
                <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em]">
                  Filter &amp; Sort
                </h2>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  className="cursor-pointer hover:opacity-60"
                >
                  <X size={18} strokeWidth={1.4} />
                </button>
              </div>

              {/* Sort */}
              <div className="space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#737373]">
                  Sort By
                </p>
                <div className="flex flex-col gap-2 text-[12px]">
                  {[
                    { id: 'featured', label: 'Featured' },
                    { id: 'price-asc', label: 'Price: Low to High' },
                    { id: 'price-desc', label: 'Price: High to Low' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setSortBy(opt.id)}
                      className={`text-left py-1 cursor-pointer ${
                        sortBy === opt.id
                          ? 'text-[#0D0E0E] font-semibold underline underline-offset-4'
                          : 'text-[#575757] hover:text-[#0D0E0E]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Category */}
              <div className="space-y-3 border-t border-[#EAE9E9] pt-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#737373]">
                  Category
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className={`px-3 py-1.5 text-[11px] font-medium border transition-colors cursor-pointer ${
                        selectedCategory === cat
                          ? 'bg-[#0D0E0E] text-white border-[#0D0E0E]'
                          : 'bg-white text-[#0D0E0E] border-[#D9D9D9] hover:border-[#0D0E0E]'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size */}
              <div className="space-y-3 border-t border-[#EAE9E9] pt-6">
                <p className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[#737373]">
                  Size
                </p>
                <div className="grid grid-cols-5 gap-1.5">
                  {['All', 'XS', 'S', 'M', 'L', 'XL'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize(s)}
                      className={`py-2 text-[11px] font-medium border transition-colors cursor-pointer ${
                        selectedSize === s
                          ? 'bg-[#0D0E0E] text-white border-[#0D0E0E]'
                          : 'bg-[#F7F7F7] text-[#0D0E0E] border-transparent hover:border-[#0D0E0E]'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-6 border-t border-[#EAE9E9]">
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSelectedSize('All');
                  setSortBy('featured');
                }}
                className="flex-1 h-[44px] border border-[#D9D9D9] text-[11.5px] font-medium uppercase cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="btn-primary-rep flex-[2] h-[44px] uppercase cursor-pointer"
              >
                Apply ({filtered.length})
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
