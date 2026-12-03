import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useProducts } from '../context/ProductsContext';
import type { Product, TeeSize } from '../types/store';

interface HeroProps {
  onAddToCart: (product: Product, size: TeeSize, quantity?: number) => void;
  onQuickViewProduct: (product: Product) => void;
}

const ALL_SIZES: TeeSize[] = ['M', 'L', 'XL'];

function getSizeStockCount(product: Product, size: TeeSize): number {
  if (product.sizeStock) {
    return Number(product.sizeStock[size] ?? 0);
  }
  return product.sizes.includes(size) ? 10 : 0;
}

export function Hero({ onAddToCart, onQuickViewProduct }: HeroProps) {
  const { products, loading } = useProducts();
  const trendingDrops = products
    .filter((p) => p.isTrending)
    .sort((a, b) => {
      const orderA = a.heroOrder && a.heroOrder > 0 ? a.heroOrder : 99;
      const orderB = b.heroOrder && b.heroOrder > 0 ? b.heroOrder : 99;
      return orderA - orderB;
    })
    .slice(0, 5);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [selectedSize, setSelectedSize] = useState<TeeSize>('L');
  const [addedToCart, setAddedToCart] = useState(false);

  const safeIndex = activeIndex >= trendingDrops.length ? 0 : activeIndex;
  const activeProduct = trendingDrops[safeIndex];
  const totalSlides = trendingDrops.length;

  useEffect(() => {
    if (!activeProduct) return;
    if (getSizeStockCount(activeProduct, selectedSize) <= 0) {
      const firstAvailable = ALL_SIZES.find(
        (s) => getSizeStockCount(activeProduct, s) > 0
      );
      if (firstAvailable) setSelectedSize(firstAvailable);
    }
  }, [activeProduct, selectedSize]);

  const selectedSizeStock = activeProduct
    ? getSizeStockCount(activeProduct, selectedSize)
    : 0;
  const anySizeInStock = activeProduct
    ? ALL_SIZES.some((s) => getSizeStockCount(activeProduct, s) > 0)
    : false;
  const isOutOfStock =
    !activeProduct || activeProduct.inStock === false || !anySizeInStock;

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev]);

  if (loading && totalSlides === 0) {
    return (
      <section
        id="top"
        className="relative flex h-screen min-h-[650px] w-full items-center justify-center overflow-hidden bg-[#0B090A]"
      >
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-6 px-5 sm:px-8">
          <div className="h-10 w-64 animate-pulse rounded-full bg-white/10" />
          <div className="h-64 w-64 animate-pulse rounded-3xl bg-white/10 sm:h-80 sm:w-80" />
          <div className="h-10 w-44 animate-pulse rounded-full bg-white/10" />
        </div>
      </section>
    );
  }

  if (!activeProduct) {
    return (
      <section
        id="top"
        className="relative flex h-[70vh] min-h-[520px] w-full items-center justify-center overflow-hidden bg-[#0B090A] px-5 text-center text-white"
      >
        <div className="max-w-lg space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#BA181B]">
            PRIME STORE
          </p>
          <h1 className="font-display text-3xl font-bold sm:text-5xl">
            New Drops Coming Soon
          </h1>
          <p className="text-sm text-white/65">
            Our next heavyweight oversized drop is being prepped. Check back shortly.
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      id="top"
      className="relative h-screen min-h-[650px] w-full overflow-hidden bg-[#0B090A]"
    >
      {/* Dynamic Radial Gradient Layers with smooth 700ms crossfade */}
      {trendingDrops.map((drop, index) => (
        <div
          key={drop.id}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ease-in-out ${
            index === activeIndex ? 'opacity-100' : 'opacity-0'
          }`}
          style={{ background: drop.heroBg ?? drop.heroGradient }}
        />
      ))}

      {/* Subtle atmospheric vignette for contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-repeat opacity-[0.22] mix-blend-overlay"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          backgroundSize: '160px 160px',
        }}
      />
    

      {/* Main Hero Canvas */}
      <div className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-between px-5 pb-7 pt-20 sm:px-8 sm:pb-10 sm:pt-24">
        {/* Top Left Editorial Headline — kinetic mask-reveal */}
        <div className="relative z-20 max-w-xl overflow-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h1
              key={activeProduct.id}
              initial={{ y: '110%' }}
              animate={{ y: '0%' }}
              exit={{ y: '-110%' }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl lg:text-[54px]"
            >
              {activeProduct.name}
            </motion.h1>
          </AnimatePresence>
        </div>

        {/* Center Orbital Product Stage + Right Size Selector */}
        <div className="relative flex flex-1 items-center justify-center">
          <div className="relative flex w-full max-w-2xl flex-col items-center justify-center pr-8 sm:pr-0">
            {/* Glowing White SVG Elliptical Orbit Ring */}
            <div className="pointer-events-none absolute bottom-1 flex translate-y-8 items-center justify-center sm:bottom-2 sm:translate-y-10">
              <svg
                viewBox="0 0 640 190"
                className="w-[290px] select-none sm:w-[490px] lg:w-[600px]"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <filter
                    id="orbitDotGlow"
                    x="-120%"
                    y="-120%"
                    width="340%"
                    height="340%"
                  >
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <g transform="rotate(-3.5 320 95)">
                  <ellipse
                    cx="320"
                    cy="95"
                    rx="282"
                    ry="48"
                    stroke="rgba(255, 255, 255, 0.3)"
                    strokeWidth="1.25"
                  />
                  {/* Glowing white dot on the bottom curve */}
                  <circle
                    cx="320"
                    cy="143"
                    r="10"
                    fill="rgba(255, 255, 255, 0.25)"
                    filter="url(#orbitDotGlow)"
                  />
                  <circle
                    cx="320"
                    cy="143"
                    r="4.2"
                    fill="#FFFFFF"
                    filter="url(#orbitDotGlow)"
                  />
                </g>
              </svg>
            </div>

            {/* Realistic Soft Ground Shadow */}
            <motion.div
              aria-hidden="true"
              animate={{
                scaleX: [0.94, 1.04, 0.94],
                opacity: [0.55, 0.38, 0.55],
              }}
              transition={{
                duration: 4.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              className="pointer-events-none absolute bottom-6 h-6 w-44 rounded-full bg-black/65 blur-xl sm:bottom-8 sm:h-8 sm:w-64"
            />

            {/* Active T-Shirt Swoop Container */}
            <div className="relative z-10 flex h-[260px] w-full -translate-y-6 items-center justify-center sm:h-[360px] lg:h-[420px]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={activeProduct.id}
                  initial={{
                    x: 350,
                    y: 80,
                    scale: 0.4,
                    opacity: 0,
                    rotate: 15,
                  }}
                  animate={{
                    x: 0,
                    y: 0,
                    scale: 1,
                    opacity: 1,
                    rotate: 0,
                  }}
                  exit={{
                    x: -350,
                    y: 80,
                    scale: 0.4,
                    opacity: 0,
                    rotate: -15,
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 110,
                    damping: 18,
                  }}
                  className="absolute flex items-center justify-center"
                >
                  <button
                    type="button"
                    onClick={() => onQuickViewProduct(activeProduct)}
                    aria-label={`View details for ${activeProduct.name}`}
                    className="cursor-pointer select-none focus:outline-none"
                  >
                    <div className="animate-hero-float">
                      <img
                        src={activeProduct.image}
                        alt={activeProduct.name}
                        className="h-[240px] w-auto object-contain drop-shadow-[0_26px_42px_rgba(0,0,0,0.65)] sm:h-[320px] lg:h-[380px]"
                      />
                    </div>
                  </button>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right Side Circular Glass Size Selector (M, L, XL) */}
          <div
            role="group"
            aria-label="Select t-shirt size"
            className="absolute right-0 top-1/2 z-20 flex -translate-y-1/2 flex-col gap-3"
          >
            {ALL_SIZES.map((size) => {
              const stock = getSizeStockCount(activeProduct, size);
              const sizeDisabled = stock <= 0;
              const isSelected = selectedSize === size && !sizeDisabled;
              return (
                <motion.button
                  key={size}
                  type="button"
                  disabled={sizeDisabled}
                  whileHover={sizeDisabled ? undefined : { scale: 1.02 }}
                  whileTap={sizeDisabled ? undefined : { scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                  onClick={() => {
                    if (!sizeDisabled) setSelectedSize(size);
                  }}
                  aria-pressed={isSelected}
                  className={`flex h-10 w-10 items-center justify-center rounded-full text-xs font-semibold backdrop-blur-md transition-all duration-200 sm:h-12 sm:w-12 sm:text-sm ${
                    sizeDisabled
                      ? 'cursor-not-allowed bg-white/5 text-white/30 line-through ring-1 ring-white/10 opacity-40'
                      : isSelected
                        ? 'bg-white/20 text-white ring-2 ring-white shadow-[0_0_22px_rgba(255,255,255,0.28)]'
                        : 'bg-white/10 text-white/75 ring-1 ring-white/20 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  {size}
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Bottom Editorial Bar */}
        <div className="relative z-20 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-7">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeProduct.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28 }}
              >
                <div className="flex items-baseline gap-3">
                  <h2 className="font-display text-lg font-bold tracking-[-0.03em] text-white sm:text-xl">
                    {activeProduct.name}
                  </h2>
                  <span className="font-display text-lg font-bold tracking-[-0.03em] text-white sm:text-xl">
                    ₹{activeProduct.price}
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-white/75 sm:text-sm">
                  {activeProduct.shortSpec}
                </p>
                {!isOutOfStock && selectedSizeStock > 0 && selectedSizeStock <= 3 && (
                  <p className="mt-1 text-xs font-semibold text-[#E5383B]">
                    Only {selectedSizeStock} left in {selectedSize}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            <motion.button
              type="button"
              disabled={isOutOfStock}
              whileHover={isOutOfStock ? undefined : { scale: 1.02 }}
              whileTap={isOutOfStock ? undefined : { scale: 0.95 }}
              transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              onClick={() => {
                if (isOutOfStock) return;
                onAddToCart(activeProduct, selectedSize, 1);
                setAddedToCart(true);
                setTimeout(() => setAddedToCart(false), 900);
              }}
              className={`inline-flex w-fit items-center justify-center rounded-full px-6 py-3 text-sm font-semibold shadow-[0_10px_28px_-6px_rgba(0,0,0,0.45)] transition-colors ${
                isOutOfStock
                  ? 'cursor-not-allowed bg-white/25 text-white/60'
                  : addedToCart
                    ? 'bg-emerald-500 text-white'
                    : 'bg-white text-[#0B090A] hover:bg-white/95'
              }`}
            >
              {isOutOfStock
                ? 'Out of Stock'
                : addedToCart
                  ? 'Added ✓'
                  : `Add to Cart — ${selectedSize}`}
            </motion.button>
          </div>

          <div className="flex items-center justify-between gap-4 sm:justify-end">
            <span className="font-display text-sm font-semibold tracking-tight text-white/90">
              {String(safeIndex + 1).padStart(2, '0')}{' '}
              <span className="text-white/45">
                / {String(totalSlides).padStart(2, '0')}
              </span>
            </span>

            <div className="flex items-center gap-2.5">
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                onClick={handlePrev}
                aria-label="Previous drop"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-white/20"
              >
                <ArrowLeft className="h-4 w-4" />
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                onClick={handleNext}
                aria-label="Next drop"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 backdrop-blur-md transition-colors hover:bg-white/20"
              >
                <ArrowRight className="h-4 w-4" />
              </motion.button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}