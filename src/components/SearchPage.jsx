import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronDown, Search } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import ProductCard from './ProductCard';
import { ProductGridSkeleton } from './SectionLoader';

const GENDER_FILTERS = ['Men', 'Women'];

const COLOR_FILTERS = [
  { name: 'Black', dots: ['#111111', '#1D1D1D', '#2D2D2D', '#0A0A0A'] },
  { name: 'Blue', dots: ['#0F172A', '#3B5B8C', '#7DA1C4', '#1E40AF'] },
  { name: 'Brown', dots: ['#3B2820', '#6E5041', '#9C8373'] },
  { name: 'Cream', dots: ['#ECE6DA'] },
  { name: 'Green', dots: ['#2E7D4F', '#3E5C4E', '#5D6E5E'] },
  { name: 'Grey', dots: ['#A3A3A3', '#8A8A8A', '#6E6E6E', '#404040'] },
  { name: 'White', dots: ['#ECEAE3', '#F5F5F4', '#FFFFFF'] },
];

const SIZE_FILTERS = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL'];

const GRID_MODES = [
  { cols: 2, grid: 2, count: 4 },
  { cols: 3, grid: 3, count: 9 },
  { cols: 4, grid: 4, count: 16 },
];

function ColourDots({ dots }) {
  return (
    <span className="inline-flex items-center shrink-0">
      {dots.map((hex, i) => (
        <span
          key={`${hex}-${i}`}
          className={`block h-[10px] w-[10px] rounded-full border border-black/20 ${
            i > 0 ? '-ml-[3px]' : ''
          }`}
          style={{ backgroundColor: hex }}
        />
      ))}
    </span>
  );
}

export default function SearchPage({
  products = PRODUCTS,
  currency,
  wishlistIds = [],
  onToggleWishlist,
  onQuickView,
  onQuickAdd,
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(urlQuery);
  const [selectedGender, setSelectedGender] = useState('Men');
  const [selectedColors, setSelectedColors] = useState([]);
  const [selectedSizes, setSelectedSizes] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [gridCols, setGridCols] = useState(4);
  const [showModel, setShowModel] = useState(true);
  const [visibleCount, setVisibleCount] = useState(12);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const handleLoadMore = () => {
    if (loadingMore) return;
    setLoadingMore(true);
    window.setTimeout(() => {
      setVisibleCount((v) => v + 12);
      setLoadingMore(false);
    }, 550);
  };

  useEffect(() => {
    setQuery(urlQuery);
  }, [urlQuery]);

  useEffect(() => {
    document.title = query.trim()
      ? `Search: '${query.trim()}' | GARMENTS`
      : 'Search | GARMENTS';
    setVisibleCount(12);
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 320);
    return () => window.clearTimeout(timer);
  }, [query, selectedColors, selectedSizes, selectedGender]);

  const handleQueryChange = (val) => {
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val, type: 'product' }, { replace: true });
    } else {
      setSearchParams({ type: 'product' }, { replace: true });
    }
  };

  const toggleColor = (name) => {
    setSelectedColors((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    );
  };

  const toggleSize = (size) => {
    setSelectedSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedGender === 'Women' && p.gender === 'Men') return false;
      if (q) {
        const hay = `${p.name} ${p.category} ${p.shortDesc || ''} ${p.description || ''} ${p.sku || ''} ${p.line || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (
        selectedColors.length > 0 &&
        !selectedColors.some((col) =>
          p.colors?.some((c) => c.name.toLowerCase().includes(col.toLowerCase()))
        )
      ) {
        return false;
      }
      if (selectedSizes.length > 0 && !selectedSizes.some((s) => p.sizes?.includes(s))) {
        return false;
      }
      return true;
    });
  }, [products, query, selectedColors, selectedSizes, selectedGender]);

  const shownProducts = results.slice(0, visibleCount);

  return (
    <main className="mt-[56px] lg:mt-[46px] min-h-[calc(100svh-56px)] lg:min-h-[calc(100svh-46px)] block border-b border-solid border-black bg-white relative z-10">
      {/* Top Search Bar — sticky with fade on mobile, static on desktop */}
      <div className="relative sticky top-[56px] z-20 bg-white lg:static">
        <div className="max-w-[1440px] mx-auto flex flex-row items-center px-4 lg:px-8 h-[72px]">
          <Search
            size={15}
            strokeWidth={1.5}
            className="text-[#0D0E0E] shrink-0 ml-2 mr-3"
          />
          <form
            onSubmit={(e) => e.preventDefault()}
            className="w-full flex flex-row justify-between items-center pr-1 min-h-[32px] h-[48px]"
          >
            <input
              type="text"
              name="q"
              value={query}
              onChange={(e) => handleQueryChange(e.target.value)}
              placeholder="Search menswear..."
              className="w-full bg-transparent text-[24px] leading-[32px] font-medium tracking-[-0.05em] text-[#0D0E0E] outline-none placeholder:font-normal placeholder:text-[#9A9A9A]"
            />
            {query && (
              <button
                type="button"
                onClick={() => handleQueryChange('')}
                className="text-[12px] leading-[16px] text-[#737373] border-b border-[#737373] mr-5 lg:mr-2 cursor-pointer capitalize hover:text-[#0D0E0E] hover:border-[#0D0E0E] shrink-0 transition-colors"
              >
                Clear
              </button>
            )}
          </form>
        </div>
        <div className="pointer-events-none absolute inset-x-0 -bottom-6 h-6 bg-gradient-to-b from-white to-transparent lg:hidden" />
      </div>

      {/* Exact Represent 2-Column Content Grid */}
      <div className="max-w-[1440px] mx-auto flex flex-col pt-[6px] lg:pt-[22px] lg:flex-row">
        {/* Left Sticky Sidebar */}
        <aside className="w-full px-4 mb-[22px] lg:max-w-[350px] lg:pl-[30px] lg:pr-[4px] lg:mb-0 shrink-0">
          <div className="lg:sticky lg:top-[68px] flex flex-col gap-y-[22px]">
            {/* Mobile Accordion Toggle */}
            <button
              type="button"
              onClick={() => setFiltersOpen((v) => !v)}
              className="flex lg:hidden w-full items-center justify-between text-[12px] leading-[16px] py-3 font-bold text-[#0D0E0E] border-t border-[#E5E5E5] cursor-pointer"
              aria-expanded={filtersOpen}
            >
              <span>Search filters</span>
              <ChevronDown
                size={14}
                strokeWidth={1.5}
                className={`transition-transform duration-200 ${
                  filtersOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {/* Filter Groups */}
            <div
              className={`${
                filtersOpen ? 'flex' : 'hidden'
              } lg:flex flex-col gap-y-6 lg:gap-y-12 border-b lg:border-b-0 border-[#E5E5E5] pb-6`}
            >
              {/* I'm shopping for */}
              <div>
                <h3 className="text-[12px] leading-[16px] font-bold text-[#0D0E0E] mb-3">
                  I&apos;m shopping for
                </h3>
                <div className="grid grid-cols-2 gap-[4px] max-w-[172px]">
                  {GENDER_FILTERS.map((gender) => {
                    const active = selectedGender === gender;
                    return (
                      <button
                        key={gender}
                        type="button"
                        onClick={() => setSelectedGender(gender)}
                        className={`h-[24px] min-w-[84px] px-4 rounded-[2px] bg-[#F7F7F7] text-[12px] leading-[16px] cursor-pointer transition-colors ${
                          active
                            ? 'font-bold text-[#0D0E0E] border-b border-black'
                            : 'font-normal text-[#737373] hover:text-[#0D0E0E]'
                        }`}
                      >
                        {gender}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sort by colour — 3-col grid with overlapping group swatches */}
              <div>
                <h3 className="text-[12px] leading-[16px] font-bold text-[#0D0E0E] mb-3">
                  Sort by colour
                </h3>
                <div className="grid grid-cols-3 gap-[6px]">
                  {COLOR_FILTERS.map((col) => {
                    const active = selectedColors.includes(col.name);
                    return (
                      <button
                        key={col.name}
                        type="button"
                        onClick={() => toggleColor(col.name)}
                        className={`h-[24px] rounded-[2px] px-2.5 text-[12px] leading-[16px] bg-[#F7F7F7] flex items-center justify-start gap-1.5 cursor-pointer transition-colors ${
                          active
                            ? 'font-bold text-[#0D0E0E] border-b border-black'
                            : 'font-normal text-[#0D0E0E] hover:bg-[#EFEFEF]'
                        }`}
                      >
                        <span className="truncate">{col.name}</span>
                        <ColourDots dots={col.dots} />
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Sort by size — 4-col grid */}
              <div>
                <h3 className="text-[12px] leading-[16px] font-bold text-[#0D0E0E] mb-2">
                  Sort by size
                </h3>
                <p className="text-[12px] leading-[16px] text-[#737373] mb-2">Tops</p>
                <div className="grid grid-cols-4 gap-[6px]">
                  {SIZE_FILTERS.map((s) => {
                    const active = selectedSizes.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSize(s)}
                        className={`h-[24px] rounded-[2px] px-2 text-[12px] leading-[16px] uppercase bg-[#F7F7F7] cursor-pointer transition-colors ${
                          active
                            ? 'font-bold text-[#0D0E0E] border-b border-black'
                            : 'font-normal text-[#0D0E0E] hover:bg-[#EFEFEF]'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Welcome to Prestige */}
            <div className="hidden lg:flex pt-2 items-center gap-3 text-[12px] leading-[16px] bg-white">
              <div className="h-[36px] w-[36px] rounded-[6px] bg-[#141414] text-white flex items-center justify-center font-wordmark font-extrabold italic text-[17px] shrink-0">
                G
              </div>
              <div className="leading-[1.35]">
                <p className="text-[12px] font-bold text-[#0D0E0E]">Welcome to Prestige</p>
                <p className="text-[11px] text-[#575757]">
                  <Link to="/login" className="underline underline-offset-2 text-[#0D0E0E]">
                    Login
                  </Link>{' '}
                  or{' '}
                  <Link to="/login" className="underline underline-offset-2 text-[#0D0E0E]">
                    sign up
                  </Link>{' '}
                  now to start earning points.
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Right Results Column */}
        <div className="w-full lg:px-[16px] min-w-0">
          {/* Toolbar Row */}
          <div className="mb-3 px-4 lg:px-0 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
            <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-6">
              <h1 className="text-[12px] leading-[16px] font-normal text-[#0D0E0E]">
                {query.trim() ? (
                  <>
                    Search results for{' '}
                    <span className="font-bold">&apos;{query.trim()}&apos;</span>
                  </>
                ) : (
                  <span className="font-bold">All Menswear</span>
                )}
              </h1>

              <div className="flex items-center justify-between lg:justify-start gap-6">
                <div className="flex items-center gap-6">
                  {/* 3-mode grid density toggle (desktop) */}
                  <div className="hidden lg:flex items-center gap-[6px]">
                    {GRID_MODES.map((mode) => {
                      const active = gridCols === mode.cols;
                      return (
                        <button
                          key={mode.cols}
                          type="button"
                          onClick={() => setGridCols(mode.cols)}
                          className="p-0.5 cursor-pointer"
                          aria-label={`${mode.cols} columns`}
                        >
                          <div
                            className="grid gap-[1px] h-[11px] w-[11px]"
                            style={{
                              gridTemplateColumns: `repeat(${mode.grid}, minmax(0, 1fr))`,
                            }}
                          >
                            {Array.from({ length: mode.count }).map((_, i) => (
                              <span
                                key={i}
                                className={`block rounded-[0.5px] transition-colors ${
                                  active ? 'bg-[#333333]' : 'bg-[#AAAAAA]'
                                }`}
                              />
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Model toggle switch */}
                  <button
                    type="button"
                    onClick={() => setShowModel((v) => !v)}
                    className="inline-flex items-center gap-2 text-[12px] leading-[16px] text-[#0D0E0E] cursor-pointer"
                  >
                    <span className={showModel ? 'font-normal text-[#0D0E0E]' : 'text-[#737373]'}>
                      Model
                    </span>
                    <span className="h-[10px] w-[20px] border border-black p-px flex">
                      <span
                        className={`h-full w-1/2 bg-black transition-transform ${
                          showModel ? 'translate-x-0' : 'translate-x-full'
                        }`}
                      />
                    </span>
                  </button>
                </div>

                {/* Mobile result count inline with icons */}
                <span className="lg:hidden text-[12px] leading-[16px] text-[#737373] tabular-nums">
                  {results.length} {results.length === 1 ? 'result' : 'results'}
                </span>
              </div>
            </div>

            {/* Desktop result count far right */}
            <span className="hidden lg:block text-[12px] leading-[16px] text-[#737373] tabular-nums">
              {results.length} {results.length === 1 ? 'result' : 'results'}
            </span>
          </div>

          {loading ? (
            <div className="px-4 lg:px-0 py-2">
              <ProductGridSkeleton
                count={8}
                cols={
                  gridCols === 2
                    ? 'grid-cols-2 lg:grid-cols-2'
                    : gridCols === 3
                    ? 'grid-cols-2 lg:grid-cols-3'
                    : 'grid-cols-2 lg:grid-cols-4'
                }
              />
            </div>
          ) : results.length === 0 ? (
            <div className="py-24 px-6 text-center">
              <p className="text-[12px] font-medium text-[#0D0E0E]">
                No results found for &ldquo;{query}&rdquo;.
              </p>
              <button
                type="button"
                onClick={() => {
                  handleQueryChange('');
                  setSelectedColors([]);
                  setSelectedSizes([]);
                }}
                className="mt-5 h-[36px] bg-black px-7 text-[12px] font-normal uppercase tracking-[0.1em] text-white border border-black cursor-pointer"
              >
                Reset Search
              </button>
            </div>
          ) : (
            <>
              <div
                className={`grid gap-x-px gap-y-[35px] w-full ${
                  gridCols === 2
                    ? 'grid-cols-2 lg:grid-cols-2'
                    : gridCols === 3
                    ? 'grid-cols-2 lg:grid-cols-3'
                    : 'grid-cols-2 lg:grid-cols-4'
                } bg-white`}
              >
                {shownProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    currency={currency}
                    showModel={showModel}
                    variant="search"
                    isWishlisted={wishlistIds.includes(product.id)}
                    onToggleWishlist={onToggleWishlist}
                    onQuickView={onQuickView}
                    onQuickAdd={onQuickAdd}
                  />
                ))}
              </div>

              {/* Shimmer placeholder row while loading more */}
              {loadingMore && (
                <div className="px-4 lg:px-0 mt-[35px]">
                  <ProductGridSkeleton
                    count={4}
                    cols={
                      gridCols === 2
                        ? 'grid-cols-2 lg:grid-cols-2'
                        : gridCols === 3
                        ? 'grid-cols-2 lg:grid-cols-3'
                        : 'grid-cols-2 lg:grid-cols-4'
                    }
                  />
                </div>
              )}

              {/* Bottom Pagination */}
              <div className="px-4 lg:px-0 mt-6 mb-6">
                {visibleCount < results.length && (
                  <button
                    type="button"
                    onClick={handleLoadMore}
                    disabled={loadingMore}
                    className="w-full h-[36px] bg-black text-white border border-black uppercase text-[12px] font-normal tracking-[0.1em] px-6 py-2 hover:bg-[#1a1a1a] disabled:opacity-75 cursor-pointer disabled:cursor-wait transition-colors flex items-center justify-center gap-2"
                  >
                    {loadingMore ? (
                      <>
                        <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                        <span>LOADING...</span>
                      </>
                    ) : (
                      'LOAD MORE'
                    )}
                  </button>
                )}
                <p className="text-center text-[12px] leading-[16px] mt-4 mb-2 text-[#737373] tabular-nums">
                  <span className="font-medium text-[#0D0E0E]">{shownProducts.length}</span>{' '}
                  out of{' '}
                  <span className="font-medium text-[#0D0E0E]">{results.length}</span>{' '}
                  products
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
