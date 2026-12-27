import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Play, Pause, Plus } from 'lucide-react';
import { HERO_SCENES, formatPrice } from '../data/products';

function getPrefersReducedMotion() {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export default function HeroSection({
  featuredProducts = [],
  currency,
  onQuickView,
  onQuickAdd,
}) {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(
    getPrefersReducedMotion
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(() => !getPrefersReducedMotion());

  const heroRef = useRef(null);
  const imageRefs = useRef([]);
  const tweenRef = useRef(null);
  const timerRef = useRef(null);
  const isPlayingRef = useRef(isPlaying);
  const remainingRef = useRef(HERO_SCENES[0]?.duration || 6000);
  const startedAtRef = useRef(0);
  const prevIndexRef = useRef(0);

  const totalScenes = HERO_SCENES.length;
  const activeScene = HERO_SCENES[activeIndex];

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) setIsPlaying(false);
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  // Initial staggered entrance
  useEffect(() => {
    if (prefersReducedMotion || !heroRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-fade', {
        y: 18,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        ease: 'power2.out',
        delay: 0.08,
        clearProps: 'transform,opacity',
      });
    }, heroRef);
    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // Create Ken Burns tween per slide (keeps outgoing slide coasting during fade)
  useEffect(() => {
    if (!totalScenes || prefersReducedMotion) return;
    const el = imageRefs.current[activeIndex];
    if (!el) return;

    gsap.killTweensOf(el);
    const durationSec = ((activeScene?.duration || 6000) + 1000) / 1000;
    const tween = gsap.fromTo(
      el,
      { scale: 1.01 },
      {
        scale: 1.075,
        duration: durationSec,
        ease: 'none',
        paused: !isPlayingRef.current,
      }
    );
    tweenRef.current = tween;
  }, [activeIndex, activeScene?.duration, totalScenes, prefersReducedMotion]);

  // Pause / resume active tween smoothly without snapping scale
  useEffect(() => {
    isPlayingRef.current = isPlaying;
    if (!tweenRef.current) return;
    if (isPlaying && !prefersReducedMotion) {
      tweenRef.current.play();
    } else {
      tweenRef.current.pause();
    }
  }, [isPlaying, prefersReducedMotion]);

  // Kill all image tweens on unmount
  useEffect(() => {
    const nodes = imageRefs.current;
    return () => {
      tweenRef.current?.kill();
      nodes.forEach((node) => node && gsap.killTweensOf(node));
    };
  }, []);

  // Auto-advance timer synced to pause/resume remaining time
  useEffect(() => {
    if (totalScenes <= 1) return;
    const durationMs = activeScene?.duration || 6000;

    if (prevIndexRef.current !== activeIndex) {
      remainingRef.current = durationMs;
      prevIndexRef.current = activeIndex;
    }

    if (!isPlaying) return;

    startedAtRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      remainingRef.current = durationMs;
      setActiveIndex((i) => (i + 1) % totalScenes);
    }, Math.max(remainingRef.current, 0));

    return () => {
      clearTimeout(timerRef.current);
      const elapsed = Date.now() - startedAtRef.current;
      remainingRef.current = Math.max(remainingRef.current - elapsed, 0);
    };
  }, [isPlaying, activeIndex, totalScenes, activeScene?.duration]);

  if (!activeScene) return null;

  const gridColsClass =
    featuredProducts.length === 1
      ? 'sm:grid-cols-1 sm:max-w-sm sm:mx-auto'
      : featuredProducts.length === 2
      ? 'sm:grid-cols-2 sm:max-w-2xl sm:mx-auto'
      : 'sm:grid-cols-3';

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative h-[100svh] min-h-[620px] w-full overflow-hidden bg-[#0D0E0E] text-white flex flex-col justify-end"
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
              loading={idx === 0 ? 'eager' : 'lazy'}
              fetchPriority={idx === 0 ? 'high' : 'auto'}
              style={{ objectPosition: scene.objectPosition || '50% 20%' }}
              className="h-full w-full object-cover brightness-[0.94]"
            />
          </div>
        ))}

        {/* Directional Vignette — preserves fabric highlights in the middle */}
        <div
          className="absolute inset-0 z-20 pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(13,14,14,0.88) 0%, rgba(13,14,14,0.42) 32%, rgba(13,14,14,0.04) 64%, rgba(13,14,14,0.38) 100%)',
          }}
        />
      </div>

      {/* Bottom-Centered Editorial Hero Overlay */}
      <div className="relative z-30 w-full px-5 lg:px-8 pb-6 sm:pb-8 lg:pb-10 flex flex-col items-center text-center gap-5 sm:gap-6">
        <div
          key={activeScene.id}
          className={`hero-fade space-y-2 max-w-3xl ${
            prefersReducedMotion
              ? ''
              : 'animate-[heroTextIn_0.65s_cubic-bezier(0.22,1,0.36,1)_both]'
          }`}
        >
          <p className="text-[10px] sm:text-[11px] font-medium uppercase tracking-[0.26em] text-white/80">
            {activeScene.eyebrow}
          </p>
          <h1 className="text-[28px] sm:text-[40px] lg:text-[52px] font-semibold uppercase tracking-[-0.02em] leading-[1.02] text-white">
            {activeScene.title}
          </h1>
        </div>

        {/* Side-by-Side Frosted Glass CTAs */}
        <div className="hero-fade flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          {activeScene.primaryCta && (
            <a href={activeScene.primaryCta.href} className="btn-glass">
              {activeScene.primaryCta.label}
            </a>
          )}
          {activeScene.secondaryCta && (
            <a href={activeScene.secondaryCta.href} className="btn-glass">
              {activeScene.secondaryCta.label}
            </a>
          )}
        </div>

        {/* Minimal Sharp Controls + Fixed-Width Progress Bars */}
        {totalScenes > 1 && (
          <div className="hero-fade flex items-center gap-3 pt-0.5">
            <button
              type="button"
              onClick={() => setIsPlaying((v) => !v)}
              className="flex h-6 w-6 items-center justify-center border border-white/25 bg-black/35 backdrop-blur-md text-white hover:bg-white hover:text-[#0D0E0E] transition-colors cursor-pointer"
              aria-label={isPlaying ? 'Pause campaign reel' : 'Play campaign reel'}
            >
              {isPlaying ? <Pause size={10} /> : <Play size={10} />}
            </button>

            <div className="flex items-center gap-1.5">
              {HERO_SCENES.map((scene, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    aria-current={isActive ? 'true' : undefined}
                    aria-label={`View film chapter ${idx + 1}: ${scene.title}`}
                    className="group py-2 cursor-pointer"
                  >
                    <span className="block h-[2px] w-8 overflow-hidden bg-white/30 group-hover:bg-white/45 transition-colors">
                      <span
                        key={`${scene.id}-${isActive ? 'active' : 'idle'}`}
                        className="block h-full w-full bg-white origin-left"
                        style={
                          isActive
                            ? prefersReducedMotion
                              ? { transform: 'scaleX(1)' }
                              : {
                                  animation: `heroProgress ${
                                    scene.duration || 6000
                                  }ms linear forwards`,
                                  animationPlayState: isPlaying
                                    ? 'running'
                                    : 'paused',
                                }
                            : {
                                transform:
                                  idx < activeIndex ? 'scaleX(1)' : 'scaleX(0)',
                                opacity: idx < activeIndex ? 0.5 : 0,
                              }
                        }
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Featured Products Strip — Snap-Scroll on Mobile, Hairline Grid on Desktop */}
        {featuredProducts.length > 0 && (
          <div className="hero-fade w-full max-w-[1440px] pt-1">
            <div
              className={`flex overflow-x-auto snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:grid sm:overflow-visible border border-white/15 bg-black/45 backdrop-blur-md divide-x divide-white/15 ${gridColsClass}`}
            >
              {featuredProducts.map((product) => {
                const colorName = product.colors?.[0]?.name;
                const priceLabel = formatPrice(product.priceUSD, currency);
                const meta = [colorName, priceLabel].filter(Boolean).join(' · ');
                const defaultSize = product.sizes?.[1] || product.sizes?.[0];

                return (
                  <div
                    key={product.id}
                    className="group flex min-w-[78vw] sm:min-w-0 snap-start items-center gap-3 p-2.5 hover:bg-black/60 transition-colors text-left"
                  >
                    <button
                      type="button"
                      onClick={() => onQuickView?.(product)}
                      className="h-14 w-11 sm:h-16 sm:w-12 shrink-0 overflow-hidden bg-zinc-900 cursor-pointer"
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
                        onClick={() => onQuickView?.(product)}
                        className="block w-full truncate text-left text-[11px] font-medium tracking-[0.02em] text-white hover:underline cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <p className="text-[11px] text-white/65 truncate mt-0.5">
                        {meta}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onQuickAdd?.(product, defaultSize)}
                      className="flex h-8 w-8 shrink-0 items-center justify-center border border-transparent text-white/85 hover:border-white hover:bg-white hover:text-[#0D0E0E] transition-colors cursor-pointer"
                      aria-label={`Quick add ${product.name}`}
                    >
                      <Plus size={14} strokeWidth={1.6} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}