import { BENTO_SPLIT, BENTO_TILES } from '../data/products';

export default function BentoShowcase() {
  return (
    <section id="bento" className="w-full bg-white">
      {/* 50/50 Dual Split Brand Gateway Banner — Exact Represent Root Layout */}
      <div className="bento-grid grid grid-cols-1 lg:grid-cols-2 gap-[1px] bg-white">
        {BENTO_SPLIT.map((panel) => (
          <div
            key={panel.title}
            className="bento-card group relative h-[62svh] lg:h-[82svh] min-h-[440px] overflow-hidden bg-[#0D0E0E] flex items-center"
          >
            <img
              src={panel.image}
              alt={panel.title}
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover object-top rep-img brightness-[0.76]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/20 to-transparent" />

            <div className="relative z-10 px-7 sm:px-12 xl:px-[72px] text-white space-y-3">
              <p className="text-[14px] lg:text-[15px] font-light uppercase tracking-[0.06em] text-white/90">
                {panel.eyebrow}
              </p>
              <h2 className="text-[24px] lg:text-[32px] font-medium uppercase tracking-[0.02em] leading-tight">
                {panel.title}
              </h2>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <a href={panel.href} className="btn-glass">
                  {panel.primaryCta}
                </a>
                <a href={panel.href} className="btn-glass">
                  {panel.secondaryCta}
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 2x2 Full-Bleed Category Bento Tiles — Exact Represent Mainline Layout */}
      <div className="bento-grid grid grid-cols-2 lg:grid-cols-4 gap-[1px] bg-white pt-[1px]">
        {BENTO_TILES.map((tile) => (
          <a
            key={tile.label}
            href={tile.href}
            className="bento-card group relative aspect-[3/4] overflow-hidden bg-[#F7F7F7]"
          >
            <img
              src={tile.image}
              alt={tile.label}
              loading="lazy"
              className="h-full w-full object-cover object-top rep-img"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent group-hover:from-black/75 transition-colors duration-300" />
            <span className="absolute bottom-3.5 left-3.5 text-[13px] lg:text-[15px] font-medium uppercase tracking-[0.05em] text-white transition-transform duration-300 group-hover:translate-x-0.5">
              {tile.label}
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
