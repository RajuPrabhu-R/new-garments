import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import ProductCard from './ProductCard';
import { ProductGridSkeleton } from './SectionLoader';

export default function WishlistPage({
  products = PRODUCTS,
  currency,
  wishlistIds,
  onToggleWishlist,
  onQuickView,
  onQuickAdd,
}) {
  const [loading, setLoading] = useState(true);
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  useEffect(() => {
    const timer = window.setTimeout(() => setLoading(false), 320);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <main className="min-h-[calc(100svh-56px)] lg:min-h-[calc(100svh-46px)] bg-white text-[#0D0E0E] pt-[56px] lg:pt-[46px] border-b border-black">
      {/* Top Count Row — hidden on mobile, visible md+ matching Represent /pages/my-wishlist */}
      <div className="max-w-[1440px] mx-auto hidden md:flex flex-row items-center justify-between px-6 lg:px-8 pt-5">
        <span className="text-[12px] leading-[16px] uppercase text-[#737373] tabular-nums">
          {savedProducts.length} {savedProducts.length === 1 ? 'item' : 'items'}
        </span>
      </div>

      {/* Product Grid / Empty State */}
      <div className="max-w-[1440px] mx-auto">
      {loading ? (
        <div className="px-4 lg:px-6 py-6">
          <ProductGridSkeleton count={4} cols="grid-cols-2 lg:grid-cols-4" />
        </div>
      ) : (
      <div className="grid grid-cols-2 lg:grid-cols-4 2xl:grid-cols-5 gap-x-px gap-y-[35px] w-full pt-5 pb-[35px]">
        {savedProducts.length === 0 ? (
          <div className="col-span-2 lg:col-span-4 2xl:col-span-5 grid grid-cols-1 gap-4 justify-items-center text-center py-28 px-4">
            <h1 className="grid grid-cols-1 gap-2 justify-items-center text-[12px] leading-[16px] font-medium uppercase">
              <Bookmark size={22} strokeWidth={1.3} />
              <span>Wishlist</span>
            </h1>
            <p className="text-[12px] font-light tracking-[0.05em] leading-[18px] text-black">
              Currently there are no products in your wishlist.
            </p>
            <div className="pt-2">
              <Link
                to="/search"
                className="inline-flex h-[46px] items-center justify-center border border-[#0D0E0E] bg-white px-8 py-2.5 text-[12px] font-medium uppercase text-[#0D0E0E] hover:bg-[#0D0E0E] hover:text-white transition-colors duration-300"
              >
                Explore New Arrivals
              </Link>
            </div>
          </div>
        ) : (
          savedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              currency={currency}
              variant="search"
              isWishlisted
              onToggleWishlist={onToggleWishlist}
              onQuickView={onQuickView}
              onQuickAdd={onQuickAdd}
            />
          ))
        )}
      </div>
      )}
      </div>
    </main>
  );
}
