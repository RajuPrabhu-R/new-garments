import { useState } from 'react';
import { Bookmark, Plus } from 'lucide-react';
import { formatPrice } from '../data/products';
import GarmentSVG from './GarmentSVG';

export default function ProductCard({
  product,
  currency = 'USD',
  isWishlisted = false,
  onToggleWishlist,
  onQuickView,
  onQuickAdd,
  showModel = true,
  variant = 'default',
}) {
  const [selectedColor, setSelectedColor] = useState(0);
  const [showSizes, setShowSizes] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [addedSize, setAddedSize] = useState('');

  const activeColor = product.colors?.[selectedColor] || product.colors?.[0];
  const isSearch = variant === 'search';
  const compareAt = product.compareAtUSD || (product.salePrice ? product.price : null);
  const activePrice = product.priceUSD || product.salePrice || product.price || 0;
  const discountPct =
    product.discount ||
    (compareAt && compareAt > activePrice
      ? Math.round(((compareAt - activePrice) / compareAt) * 100)
      : null);

  return (
    <article className="product-card group flex flex-col bg-white min-w-0">
      <div
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          setShowSizes(false);
        }}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#F2F2F2]"
      >
        <button
          type="button"
          onClick={() => onQuickView?.(product)}
          className="block h-full w-full cursor-pointer"
          aria-label={`View ${product.name}`}
        >
          <GarmentSVG
            product={product}
            color={activeColor}
            slideType={showModel ? (hovered && !product.image ? 'back' : 'front') : 'flatlay'}
            className="rep-img"
          />
        </button>

        {/* Top-left SALE / Badge */}
        {(discountPct || product.badge) && (
          <span
            className={`pointer-events-none absolute top-2.5 left-2.5 z-10 px-1.5 py-0.5 rounded-[2px] bg-white/85 backdrop-blur-[2px] text-[9.5px] font-semibold leading-none tracking-[0.05em] uppercase ${
              discountPct || product.badgeType === 'sale' ? 'text-[#C81E1E]' : 'text-[#4A4A4A]'
            }`}
          >
            {discountPct ? 'SALE' : product.badge}
          </span>
        )}

        {/* Top-right Bookmark */}
        <button
          type="button"
          onClick={() => onToggleWishlist?.(product.id || product.slug)}
          className="absolute top-2 right-2 z-10 flex h-[30px] w-[30px] items-center justify-center rounded-full bg-white/75 backdrop-blur-[2px] text-black hover:bg-white transition-colors cursor-pointer"
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
        >
          <Bookmark size={14} strokeWidth={1.4} fill={isWishlisted ? '#0A0A0A' : 'none'} />
        </button>

        {/* Bottom-left Discount % */}
        {discountPct && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 z-10 px-1.5 py-0.5 rounded-[2px] bg-white/85 backdrop-blur-[2px] text-[10px] font-semibold leading-none uppercase text-[#C81E1E]">
            {discountPct}% OFF
          </span>
        )}

        {/* Bottom-right Quick Add */}
        {addedSize ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-[#0A0A0A] text-white py-2 text-center text-[10px] font-semibold uppercase tracking-[0.08em]">
            Added Size {addedSize}
          </div>
        ) : !showSizes ? (
          <button
            type="button"
            onClick={() => setShowSizes(true)}
            className="absolute bottom-2 right-2 z-10 flex h-[28px] w-[28px] items-center justify-center rounded-full bg-white/80 backdrop-blur-[2px] text-black hover:bg-white transition-colors cursor-pointer"
            aria-label={`Quick add ${product.name}`}
          >
            <Plus size={14} strokeWidth={1.5} />
          </button>
        ) : (
          <div className="absolute inset-x-0 bottom-0 z-20 bg-white/97 border-t border-[#E5E5E5] px-2 py-2 flex items-center gap-1">
            {(product.sizes || ['S', 'M', 'L', 'XL']).map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => {
                  onQuickAdd?.(product, size, activeColor?.name);
                  setShowSizes(false);
                  setAddedSize(size);
                  window.setTimeout(() => setAddedSize(''), 1200);
                }}
                className="flex-1 py-1.5 text-[10px] font-medium uppercase text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white transition-colors cursor-pointer"
              >
                {size}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Metadata */}
      <div className="flex flex-col gap-1 pt-3 pb-4 px-2.5 lg:px-3.5 bg-white">
        <div className="flex items-start justify-between gap-2 text-[12px] leading-[16px]">
          <button
            type="button"
            onClick={() => onQuickView?.(product)}
            className="text-left font-medium text-[#0A0A0A] hover:underline underline-offset-2 truncate cursor-pointer"
          >
            {product.name}
          </button>
          <div className="flex items-center gap-1.5 shrink-0 whitespace-nowrap tabular-nums">
            {compareAt && (
              <s className="text-black/50 font-normal">{formatPrice(compareAt, currency)}</s>
            )}
            <span className={compareAt ? 'text-[#C81E1E] font-medium' : 'text-[#0A0A0A] font-medium'}>
              {formatPrice(activePrice, currency)}
            </span>
          </div>
        </div>

        <p className="text-[11.5px] font-medium text-[#6B6B6B] capitalize leading-tight">
          {activeColor?.name || 'Default'}
        </p>

        {product.colors?.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1 flex-wrap">
            {product.colors.map((swatch, idx) => (
              <button
                key={swatch.name}
                type="button"
                onClick={() => setSelectedColor(idx)}
                title={swatch.name}
                aria-label={`Select color ${swatch.name}`}
                className={`h-3 w-3 lg:h-[14px] lg:w-[14px] rounded-full border cursor-pointer transition-all ${
                  idx === selectedColor
                    ? 'border-[#d3d3d3] outline outline-1 outline-[#6B6B6B] outline-offset-2'
                    : 'border-black/20 hover:border-[#0A0A0A]'
                }`}
                style={{ backgroundColor: swatch.hex }}
              />
            ))}
            {product.colors.length > 1 && (
              <span className="ml-0.5 text-[11px] text-[#6B6B6B] whitespace-nowrap">
                +{product.colors.length} Colours
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
