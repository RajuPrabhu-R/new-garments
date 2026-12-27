import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Play, Pause, Plus } from 'lucide-react';
import { HERO_SCENES, formatPrice } from '../data/products';

export default function HeroSection({
  featuredProducts,
  currency,
  onQuickView,
  onQuickAdd,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const heroRef = useRef(null);
  const imageRefs = useRef([]);

  const activeScene = HERO_SCENES[activeIndex];

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-fade', {
        y: 18,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power2.out',
        delay: 0.1,
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const el = imageRefs.current[activeIndex];
    if (!el) return;
    gsap.killTweensOf(el);
    if (!isPlaying) return;
    gsap.fromTo(
      el,
      { scale: 1.01 },
      { scale: 1.08, duration: 6.2, ease: 'none' }
    );
  }, [activeIndex, isPlaying]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setActiveIndex((i) => (i + 1) % HERO_SCENES.length);
    }, activeScene.duration);
    return () => clearInterval(timer);
  }, [isPlaying, activeIndex, activeScene.duration]);

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-[#0D0E0E] text-white flex flex-col justify-end"
    >
      {/* Full-Bleed Campaign Film Reel */}
      <div className="absolute inset-0">
        {HERO_SCENES.map((scene, idx) => (
          <div
            key={scene.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              idx === activeIndex ? 'opacity-100 z-10' : 'opacity-0 z-0'
            }`}
          >
            <img
              ref={(el) => (imageRefs.current[idx] = el)}
              src={scene.image}
              alt={scene.title}
              className="h-full w-full object-cover object-center brightness-[0.72]"
            />
          </div>
        ))}
        <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/70 via-black/15 to-black/35" />
      </div>

      {/* Bottom-Centered Represent Hero Overlay */}
      <div className="relative z-30 w-full px-5 lg:px-6 pb-8 lg:pb-10 flex flex-col items-center text-center gap-6">
        <div className="hero-fade space-y-2 lg:space-y-3 max-w-2xl">
          <p className="text-[13px] lg:text-[15px] font-medium uppercase tracking-[0.1em] text-white/90">
            {activeScene.eyebrow}
          </p>
          <h1 className="text-[20px] sm:text-[24px] lg:text-[28px] font-semibold uppercase tracking-[0.04em] leading-tight text-white">
            {activeScene.title}
          </h1>
        </div>

        {/* Side-by-Side Frosted Glass CTAs — Exact Represent Style */}
        <div className="hero-fade flex flex-wrap items-center justify-center gap-4 lg:gap-5">
          <a href={activeScene.primaryCta.href} className="btn-glass">
            {activeScene.primaryCta.label}
          </a>
          <a href={activeScene.secondaryCta.href} className="btn-glass">
            {activeScene.secondaryCta.label}
          </a>
        </div>

        {/* Subtle Film Controls + Chapter Dots */}
        <div className="hero-fade flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => setIsPlaying((v) => !v)}
            className="flex h-6 w-6 items-center justify-center rounded-full border border-white/30 bg-black/30 backdrop-blur-md text-white hover:bg-white hover:text-[#0D0E0E] transition-colors cursor-pointer"
            aria-label={isPlaying ? 'Pause film' : 'Play film'}
          >
            {isPlaying ? <Pause size={10} /> : <Play size={10} />}
          </button>
          <div className="flex items-center gap-1.5">
            {HERO_SCENES.map((scene, idx) => (
              <button
                key={scene.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`h-[2px] transition-all cursor-pointer ${
                  idx === activeIndex ? 'w-7 bg-white' : 'w-3 bg-white/40 hover:bg-white/70'
                }`}
                aria-label={`View film chapter ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        {/* Compact Featured Products Strip Inside Hero */}
        <div className="hero-fade w-full max-w-[1440px] pt-2">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-[1px] bg-white/15">
            {featuredProducts.map((product) => (
              <div
                key={product.id}
                className="group flex items-center gap-3 bg-black/35 backdrop-blur-xl p-2 hover:bg-black/55 transition-colors text-left"
              >
                <button
                  type="button"
                  onClick={() => onQuickView(product)}
                  className="h-16 w-12 shrink-0 overflow-hidden bg-[#F7F7F7] cursor-pointer"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover object-top rep-img"
                  />
                </button>
                <div className="flex-1 min-w-0">
                  <button
                    type="button"
                    onClick={() => onQuickView(product)}
                    className="block truncate text-[11px] font-medium text-white hover:underline cursor-pointer"
                  >
                    {product.name}
                  </button>
                  <p className="text-[11px] text-white/65 truncate">
                    {product.colors[0]?.name} · {formatPrice(product.priceUSD, currency)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onQuickAdd(product, product.sizes[1] || product.sizes[0])}
                  className="flex h-8 w-8 shrink-0 items-center justify-center text-white/85 hover:bg-white hover:text-[#0D0E0E] transition-colors cursor-pointer"
                  aria-label={`Quick add ${product.name}`}
                >
                  <Plus size={14} strokeWidth={1.6} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
