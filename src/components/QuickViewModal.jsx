import { useEffect, useState } from 'react';
import { X, Bookmark } from 'lucide-react';
import { formatPrice } from '../data/products';

export default function QuickViewModal({
  product,
  currency,
  isWishlisted,
  onToggleWishlist,
  onClose,
  onAddToCart,
}) {
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedColor(0);
      setSelectedSize(product.sizes[1] || product.sizes[0]);
    }
  }, [product]);

  if (!product) return null;
  const activeColor = product.colors[selectedColor] || product.colors[0];

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />

      <div className="relative z-10 grid w-full max-w-4xl max-h-[92vh] overflow-y-auto grid-cols-1 md:grid-cols-12 bg-white border border-[#EAE9E9]">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center bg-white text-[#0D0E0E] hover:opacity-60 cursor-pointer"
          aria-label="Close"
        >
          <X size={17} strokeWidth={1.4} />
        </button>

        <div className="md:col-span-6 bg-[#F7F7F7] aspect-[3/4] md:aspect-auto md:min-h-[520px]">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover object-top"
          />
        </div>

        <div className="md:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            <div className="space-y-1.5 border-b border-[#EAE9E9] pb-4">
              <div className="flex items-center justify-between text-[11px] font-medium text-[#737373]">
                <span>{product.sku}</span>
                <span>{product.category}</span>
              </div>
              <h2 className="text-[18px] font-medium text-[#0D0E0E]">{product.name}</h2>
              <div className="flex items-center gap-2 text-[14px] font-medium">
                {product.compareAtUSD && (
                  <span className="text-[#0000008a] line-through">
                    {formatPrice(product.compareAtUSD, currency)}
                  </span>
                )}
                <span className={product.badgeType === 'sale' ? 'text-[#AE0200]' : 'text-[#0D0E0E]'}>
                  {formatPrice(product.priceUSD, currency)}
                </span>
              </div>
            </div>

            <p className="text-[12.5px] leading-relaxed text-[#575757]">
              {product.description}
            </p>

            {/* Colors */}
            <div className="space-y-2">
              <p className="text-[11px] font-medium text-[#737373]">
                Colour: <span className="text-[#0D0E0E]">{activeColor.name}</span>
              </p>
              <div className="flex items-center gap-2">
                {product.colors.map((c, idx) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(idx)}
                    className={`h-[18px] w-[18px] rounded-full border cursor-pointer ${
                      idx === selectedColor
                        ? 'border-[#737373] ring-1 ring-[#737373] ring-offset-2'
                        : 'border-[#D9D9D9]'
                    }`}
                    style={{ backgroundColor: c.hex }}
                    aria-label={c.name}
                  />
                ))}
              </div>
            </div>

            {/* Sizes */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-[11px] font-medium">
                <span className="text-[#737373]">Select Size</span>
                <span className="text-[#575757]">{product.fit}</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`py-2 text-[11px] font-medium uppercase border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'bg-[#0D0E0E] text-white border-[#0D0E0E]'
                        : 'bg-white text-[#0D0E0E] border-[#D9D9D9] hover:border-[#0D0E0E]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            <ul className="space-y-1 border-t border-[#EAE9E9] pt-4 text-[11.5px] text-[#575757]">
              {product.details.map((line) => (
                <li key={line}>— {line}</li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onAddToCart(product, selectedSize, activeColor.name);
                onClose();
              }}
              className="flex-1 bg-[#0D0E0E] py-3.5 text-[12px] font-medium uppercase tracking-[0.06em] text-white hover:bg-[#262626] transition-colors cursor-pointer"
            >
              Add to Bag — {formatPrice(product.priceUSD, currency)}
            </button>
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              className="flex h-[46px] w-[46px] items-center justify-center border border-[#D9D9D9] text-[#0D0E0E] hover:border-[#0D0E0E] cursor-pointer"
              aria-label="Bookmark item"
            >
              <Bookmark
                size={16}
                strokeWidth={1.4}
                fill={isWishlisted ? '#0D0E0E' : 'none'}
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
