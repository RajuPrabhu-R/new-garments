import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Search, User, ShoppingBag, Zap, X , GridLinesHorizontal } from 'lucide-react';
import { CURRENCIES } from '../data/products';

export default function Navbar({
  cartCount,
  wishlistCount,
  activeLine,
  onSelectLine,
  currency,
  onCurrencyChange,
  onOpenCart,
  onOpenSearch,
  forceSolid = false,
  hideSearchIcon = false,
  onGoHome,
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isSolid = forceSolid || scrolled;

  const barClass = isSolid
    ? 'bg-transparent text-black border-b border-transparent'
    : 'bg-transparent text-white border-b border-transparent';

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${barClass}`}>
      <div className="mx-auto max-w-[1440px] grid h-[66px] lg:h-[56px] w-full grid-cols-[1fr_auto_1fr] items-center px-4 lg:px-8">
        {/* Left Navigation — Exact Represent Structure */}
        <div className="flex items-center gap-5">
          <div className="flex lg:hidden items-center gap-4">
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="flex items-center justify-center"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={18} strokeWidth={1.5} /> : <GridLinesHorizontal size={18} strokeWidth={1.5} />}
            </button>
            {!hideSearchIcon && (
              <button
                type="button"
                onClick={onOpenSearch}
                className="flex items-center justify-center"
                aria-label="Search"
              >
                <Search size={16} strokeWidth={1.5} />
              </button>
            )}
          </div>

          <div className="hidden lg:flex items-center gap-5">
            <button
              type="button"
              onClick={() => onSelectLine('Garments')}
              className={`relative h-[46px] text-[12px] font-medium whitespace-nowrap cursor-pointer transition-opacity ${
                activeLine === 'Garments' ? 'opacity-100' : 'opacity-70 hover:opacity-100'
              }`}
            >
              {activeLine === 'Garments' ? 'GARMENTS' : 'GARMENTS'}
              {activeLine === 'Garments' && isSolid && (
                <span className="absolute bottom-0 left-0 right-0 h-[1px] bg-current" />
              )}
            </button>
            <button
              type="button"
              onClick={() => onSelectLine('247')}
              className={`relative h-[46px] inline-flex items-center gap-1 text-[12px] font-medium whitespace-nowrap cursor-pointer transition-opacity ${
                activeLine === '247' ? 'opacity-100' : 'opacity-70 hover:opacity-100'
              }`}
            >
              <span>247</span>
              <Zap size={12} strokeWidth={1.8} />
              {activeLine === '247' && isSolid && (
                <span className="absolute bottom-0 left-0 right-0 h-[1px] bg-current" />
              )}
            </button>
          </div>
        </div>

        {/* Center Condensed Bold Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            if (onGoHome) {
              e.preventDefault();
              onGoHome();
            }
          }}
          className="font-wordmark text-[21px] lg:text-[23px] font-bold tracking-[0.14em] uppercase leading-none select-none"
        >
          GARMENTS
        </a>

        {/* Right Links & Utility Icons */}
        <div className="flex items-center justify-end gap-4 lg:gap-5">
          <div className="hidden xl:flex items-center gap-5 text-[12px] font-medium whitespace-nowrap">
            <Link to="/retail" className="rep-link opacity-85 hover:opacity-100 transition-opacity">
              Retail
            </Link>
            <Link to="/collections/vault" className="rep-link opacity-85 hover:opacity-100 transition-opacity">
              The Vault
            </Link>
            <Link to="/prestige" className="rep-link opacity-85 hover:opacity-100 transition-opacity">
              Prestige
            </Link>
            <label htmlFor="nav-currency" className="sr-only">
              Region and currency
            </label>
            <select
              id="nav-currency"
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value)}
              className="bg-transparent text-[12px] font-medium outline-none cursor-pointer opacity-85 hover:opacity-100"
            >
              {Object.entries(CURRENCIES).map(([key, c]) => (
                <option key={key} value={key} className="bg-white text-[#0D0E0E]">
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3.5 lg:gap-4">
            <Link
              to="/wishlist"
              className="relative flex items-center justify-center opacity-90 hover:opacity-100 transition-opacity"
              aria-label={`Saved items (${wishlistCount})`}
            >
              <Bookmark
                size={16}
                strokeWidth={1.5}
                fill={wishlistCount > 0 ? 'currentColor' : 'none'}
              />
            </Link>

            {!hideSearchIcon && (
              <button
                type="button"
                onClick={onOpenSearch}
                className="hidden lg:flex items-center justify-center opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
                aria-label="Search"
              >
                <Search size={16} strokeWidth={1.5} />
              </button>
            )}

            <Link
              to="/login"
              className="flex items-center justify-center opacity-90 hover:opacity-100 transition-opacity"
              aria-label="Account"
            >
              <User size={16} strokeWidth={1.5} />
            </Link>

            <button
              type="button"
              onClick={onOpenCart}
              className="relative flex items-center justify-center opacity-90 hover:opacity-100 transition-opacity cursor-pointer"
              aria-label={`Shopping bag (${cartCount})`}
            >
              <ShoppingBag size={16} strokeWidth={1.5} />
              {cartCount > 0 && (
                <span
                  className={`absolute -top-1.5 -right-2 flex h-3.5 min-w-3.5 items-center justify-center rounded-full px-1 text-[9px] font-semibold leading-none tabular-nums ${
                    isSolid ? 'bg-[#0D0E0E] text-white' : 'bg-white text-[#0D0E0E]'
                  }`}
                >
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white text-[#0D0E0E] border-t border-[#EAE9E9] px-5 py-5 space-y-4">
          <div className="flex flex-col space-y-3 text-[13px] font-medium">
            <a href="#row-1" onClick={() => setMobileOpen(false)}>Outerwear &amp; Tailoring</a>
            <a href="#row-2" onClick={() => setMobileOpen(false)}>247 Heavyweight</a>
            <a href="#bento" onClick={() => setMobileOpen(false)}>The Vault &amp; Edit</a>
            <a href="#row-3" onClick={() => setMobileOpen(false)}>Bottoms &amp; Essentials</a>
          </div>
          <div className="flex items-center justify-between border-t border-[#EAE9E9] pt-4 text-[12px]">
            <span className="text-[#737373]">Country / Currency</span>
            <select
              value={currency}
              onChange={(e) => onCurrencyChange(e.target.value)}
              className="bg-transparent font-medium outline-none"
            >
              {Object.entries(CURRENCIES).map(([key, c]) => (
                <option key={key} value={key}>{c.label}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </header>
  );
}
