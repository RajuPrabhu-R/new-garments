import { useMemo, useState } from 'react';
import { ArrowRight, SlidersHorizontal } from 'lucide-react';
import ProductCard from './ProductCard';

export default function ProductRow({
  id,
  title,
  ctaLabel = 'Shop All',
  products,
  currency,
  wishlistIds,
  onToggleWishlist,
  onQuickView,
  onQuickAdd,
  showToolbar = false,
}) {
  const [cols, setCols] = useState(4);
  const [showModel, setShowModel] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState('featured');

  const sortedProducts = useMemo(() => {
    const list = [...products];
    if (sortBy === 'price-asc') list.sort((a, b) => a.priceUSD - b.priceUSD);
    if (sortBy === 'price-desc') list.sort((a, b) => b.priceUSD - a.priceUSD);
    return list;
  }, [products, sortBy]);

  const gridColsClass =
    cols === 2
      ? 'grid-cols-1 sm:grid-cols-2'
      : cols === 3
      ? 'grid-cols-2 lg:grid-cols-3'
      : 'grid-cols-2 lg:grid-cols-4';

  return (
    <section id={id} className="w-full bg-white">
      {/* Represent Collection Sub-Toolbar (matches uploaded screenshot) */}
      {showToolbar && (
        <div className="border-b border-[#EAE9E9] bg-white">
          <div className="flex h-[44px] items-center justify-between px-4 lg:px-6 text-[12px] font-medium text-[#0D0E0E]">
            <div className="flex items-center gap-4">
              {/* Grid Density Switcher Squares */}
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

              {/* Model Toggle Pill */}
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

            {/* Filter & Sort Trigger */}
            <button
              type="button"
              onClick={() => setFilterOpen((v) => !v)}
              className="flex items-center gap-1.5 text-[11.5px] font-medium hover:opacity-65 transition-opacity cursor-pointer"
            >
              <SlidersHorizontal size={12} strokeWidth={1.6} />
              <span>Filter &amp; Sort</span>
            </button>
          </div>

          {filterOpen && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE9E9] bg-[#F7F7F7] px-4 lg:px-6 py-3 text-[11px] font-medium">
              <span className="text-[#737373] uppercase tracking-[0.04em]">
                Sort Collection ({sortedProducts.length})
              </span>
              <div className="flex items-center gap-4">
                {[
                  { id: 'featured', label: 'Featured' },
                  { id: 'price-asc', label: 'Price: Low to High' },
                  { id: 'price-desc', label: 'Price: High to Low' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSortBy(opt.id)}
                    className={`cursor-pointer ${
                      sortBy === opt.id
                        ? 'text-[#0D0E0E] underline underline-offset-4'
                        : 'text-[#737373] hover:text-[#0D0E0E]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Subtle Section Header When Toolbar Is Hidden */}
      {!showToolbar && (
        <div className="flex items-center justify-between px-4 lg:px-6 pt-12 pb-4">
          <h2 className="text-[13px] lg:text-[14px] font-medium uppercase tracking-[0.04em] text-[#0D0E0E]">
            {title}
          </h2>
          <span className="text-[11px] font-medium text-[#737373]">
            {sortedProducts.length} Styles
          </span>
        </div>
      )}

      {/* Edge-to-Edge Hairline Product Grid — Exact Represent Style */}
      <div className={`product-grid grid ${gridColsClass} gap-x-[1px] gap-y-0 bg-white`}>
        {sortedProducts.map((product) => (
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

      {/* Centered Represent Arrow CTA Link Below Row */}
      <div className="flex justify-center py-8 border-b border-[#EAE9E9]">
        <button
          type="button"
          onClick={() => {
            if (sortedProducts[0]) onQuickView(sortedProducts[0]);
          }}
          className="inline-flex items-center gap-2 text-[12px] font-medium text-[#0D0E0E] underline underline-offset-4 hover:opacity-65 transition-opacity cursor-pointer"
        >
          <ArrowRight size={13} strokeWidth={1.6} />
          <span>{ctaLabel}</span>
        </button>
      </div>
    </section>
  );
}
