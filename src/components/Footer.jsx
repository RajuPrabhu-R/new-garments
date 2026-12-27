import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { CURRENCIES } from '../data/products';

export default function Footer({ currency, onCurrencyChange }) {
  const [showSignup, setShowSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);

  const handleJoin = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setJoined(true);
    setEmail('');
  };

  return (
    <footer
      id="footer"
      className="bg-white text-[#0D0E0E] border-t border-[#EAE9E9] text-[12px] uppercase tracking-[0.03em]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-4 lg:px-8 pt-[52px] pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-10 pb-14">
          {/* Column 1 — Loyalty / Prestige Sign Up (Exact Represent Pattern) */}
          <div className="space-y-4 max-w-sm">
            <h3 className="text-[12px] font-medium uppercase tracking-[0.04em] text-[#0D0E0E]">
              PRESTIGE
            </h3>
            <p className="text-[12px] normal-case tracking-normal leading-relaxed text-[#575757]">
              Join Garments Prestige for early access to seasonal drops, private Vault releases,
              and complimentary express shipping on qualifying orders.
            </p>

            {joined ? (
              <p className="text-[11px] font-medium uppercase text-[#4E883E]">
                THANK YOU — YOU ARE REGISTERED.
              </p>
            ) : !showSignup ? (
              <button
                type="button"
                onClick={() => setShowSignup(true)}
                className="inline-flex items-center gap-2 text-[12px] font-medium uppercase text-[#0D0E0E] underline underline-offset-4 hover:opacity-65 transition-opacity cursor-pointer"
              >
                <ArrowRight size={13} strokeWidth={1.6} />
                <span>SIGN UP</span>
              </button>
            ) : (
              <form onSubmit={handleJoin} className="flex border border-[#D9D9D9]">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email address"
                  className="flex-1 px-3 py-2 text-[12px] normal-case outline-none"
                />
                <button
                  type="submit"
                  className="bg-[#0D0E0E] text-white px-4 text-[11px] font-medium uppercase cursor-pointer"
                >
                  JOIN
                </button>
              </form>
            )}
          </div>

          {/* Columns 2-5 — Client Services, Company, Social, Country & App */}
          <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div className="space-y-3">
              <h4 className="font-medium text-[#0D0E0E]">Shop</h4>
              <ul className="space-y-2 text-[#575757]">
                <li><Link to="/collection/sale" className="rep-link hover:text-[#0D0E0E] transition-colors">Vault Sale</Link></li>
                <li><Link to="/collection/247" className="rep-link hover:text-[#0D0E0E] transition-colors">247 Division</Link></li>
                <li><Link to="/collection/hoodies" className="rep-link hover:text-[#0D0E0E] transition-colors">Hoodies</Link></li>
                <li><Link to="/collection/jackets" className="rep-link hover:text-[#0D0E0E] transition-colors">Jackets</Link></li>
                <li><Link to="/search" className="rep-link hover:text-[#0D0E0E] transition-colors">Search All</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-[#0D0E0E]">Account</h4>
              <ul className="space-y-2 text-[#575757]">
                <li><Link to="/account" className="rep-link hover:text-[#0D0E0E] transition-colors">Dashboard</Link></li>
                <li><Link to="/login" className="rep-link hover:text-[#0D0E0E] transition-colors">Sign In</Link></li>
                <li><Link to="/prestige" className="rep-link hover:text-[#0D0E0E] transition-colors">Prestige</Link></li>
                <li><Link to="/wishlist" className="rep-link hover:text-[#0D0E0E] transition-colors">Wishlist</Link></li>
                <li><Link to="/cart" className="rep-link hover:text-[#0D0E0E] transition-colors">Shopping Bag</Link></li>
                <li><Link to="/admin" className="rep-link hover:text-[#0D0E0E] transition-colors">Admin Panel</Link></li>
              </ul>
            </div>

            <div className="space-y-3">
              <h4 className="font-medium text-[#0D0E0E]">Client Services</h4>
              <ul className="space-y-2 text-[#575757]">
                <li className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4E883E] animate-pulse" />
                  <Link to="/retail" className="rep-link hover:text-[#0D0E0E] transition-colors">Flagship Stores</Link>
                </li>
                <li><Link to="/collection/footwear" className="rep-link hover:text-[#0D0E0E] transition-colors">Footwear</Link></li>
                <li><Link to="/collection/denim" className="rep-link hover:text-[#0D0E0E] transition-colors">Denim</Link></li>
                <li><Link to="/collection/caps" className="rep-link hover:text-[#0D0E0E] transition-colors">Caps &amp; Acc</Link></li>
              </ul>
            </div>

            <div className="space-y-5">
              <div className="space-y-2">
                <h4 className="font-medium text-[#0D0E0E]">Country</h4>
                <select
                  value={currency}
                  onChange={(e) => onCurrencyChange(e.target.value)}
                  className="w-full border border-[#D9D9D9] bg-white px-2.5 py-2 text-[11px] font-medium uppercase text-[#0D0E0E] outline-none cursor-pointer"
                >
                  {Object.entries(CURRENCIES).map(([key, c]) => (
                    <option key={key} value={key}>
                      {c.label} {c.symbol} | EN
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium text-[#0D0E0E]">Download App</h4>
                <div className="flex items-center gap-4 text-[#575757]">
                  <a href="#top" className="underline underline-offset-4 hover:text-[#0D0E0E]">iOS</a>
                  <a href="#top" className="underline underline-offset-4 hover:text-[#0D0E0E]">Android</a>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Legal Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#EAE9E9] pt-6 text-[11px] normal-case tracking-normal text-[#575757]/80">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a href="#top" className="hover:text-[#0D0E0E]">Terms &amp; Conditions</a>
            <a href="#top" className="hover:text-[#0D0E0E]">Privacy Policy</a>
            <a href="#top" className="hover:text-[#0D0E0E]">Shipping &amp; Returns</a>
            <a href="#top" className="hover:text-[#0D0E0E]">Cookie Policy</a>
            <a href="#top" className="hover:text-[#0D0E0E]">Modern Slavery</a>
          </div>
          <span>© 2026 Garments Clothing Limited</span>
        </div>
      </div>
    </footer>
  );
}
