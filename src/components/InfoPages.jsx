import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';

const STORES = [
  {
    city: 'London',
    address: '112 Wardour Street, Soho, London W1F 0TZ',
    hours: 'Mon–Sat 10:00–19:00 · Sun 12:00–18:00',
    image:
      'https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?fm=jpg&q=80&w=1200&auto=format&fit=crop',
  },
  {
    city: 'Manchester',
    address: '18 New Cathedral Street, Manchester M1 1AD',
    hours: 'Mon–Sat 10:00–19:00 · Sun 11:00–17:00',
    image:
      'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?fm=jpg&q=80&w=1200&auto=format&fit=crop',
  },
  {
    city: 'Mumbai',
    address: 'Kala Ghoda Precinct, Fort, Mumbai 400001',
    hours: 'Daily 11:00–21:00',
    image:
      'https://images.unsplash.com/photo-1663343683182-70885ae0a792?fm=jpg&q=80&w=1200&auto=format&fit=crop',
  },
];

export function RetailPage() {
  return (
    <div className="min-h-screen bg-white text-[#0D0E0E] pt-[56px] lg:pt-[46px]">
      <div className="border-b border-[#EAE9E9] px-4 lg:px-6 py-10 lg:py-14 space-y-2">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#737373]">
          Flagship Spaces
        </p>
        <h1 className="text-[24px] lg:text-[32px] font-semibold tracking-[-0.02em]">
          Garments Retail
        </h1>
        <p className="text-[12.5px] text-[#575757] max-w-xl">
          Experience architectural menswear, heavyweight jersey, and private styling inside our flagship stores.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-[1px] bg-white pb-16">
        {STORES.map((store) => (
          <div key={store.city} className="group bg-white flex flex-col">
            <div className="aspect-[4/3] overflow-hidden bg-[#F7F7F7]">
              <img
                src={store.image}
                alt={store.city}
                className="h-full w-full object-cover rep-img"
              />
            </div>
            <div className="p-5 space-y-1.5 border-b border-[#EAE9E9]">
              <h2 className="text-[15px] font-semibold flex items-center gap-1.5">
                <MapPin size={13} strokeWidth={1.6} />
                {store.city}
              </h2>
              <p className="text-[12px] text-[#575757]">{store.address}</p>
              <p className="text-[11px] text-[#737373]">{store.hours}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const TIERS = [
  { name: 'Member', points: '0 — 999 PTS', perks: 'Early access reminders · Order tracking' },
  { name: 'Silver', points: '1,000 — 2,999 PTS', perks: '24h early drop access · Free standard shipping' },
  { name: 'Gold', points: '3,000 — 5,999 PTS', perks: 'Vault private invites · Free express shipping' },
  { name: 'Platinum', points: '6,000+ PTS', perks: 'Dedicated stylist · Complimentary alterations' },
];

export function PrestigePage() {
  return (
    <div className="min-h-screen bg-white text-[#0D0E0E] pt-[56px] lg:pt-[46px]">
      <div className="border-b border-[#EAE9E9] px-4 lg:px-6 py-12 lg:py-16 space-y-4">
        <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#737373]">
          Loyalty Program
        </p>
        <h1 className="text-[26px] lg:text-[36px] font-semibold tracking-[-0.02em]">
          Garments Prestige
        </h1>
        <p className="text-[13px] text-[#575757] max-w-xl leading-relaxed">
          Earn points with every order to unlock early access to seasonal drops, private Vault archives, and complimentary global express shipping.
        </p>
        <div className="pt-2">
          <Link
            to="/collections/all"
            className="btn-primary-rep inline-flex items-center gap-2 h-[44px] px-7 text-[11.5px] uppercase"
          >
            <span>Start Shopping</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[1px] bg-[#EAE9E9] border-b border-[#EAE9E9]">
        {TIERS.map((tier) => (
          <div key={tier.name} className="bg-white p-6 lg:p-8 space-y-3">
            <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-[#737373] tabular-nums">
              {tier.points}
            </p>
            <h2 className="text-[18px] font-semibold">{tier.name}</h2>
            <p className="text-[12px] text-[#575757] leading-relaxed">{tier.perks}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
