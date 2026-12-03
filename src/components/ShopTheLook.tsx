import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useProducts } from '../context/ProductsContext';
import type { Product } from '../types/store';

interface ShopTheLookProps {
  onQuickView: (product: Product) => void;
}

export function ShopTheLook({ onQuickView }: ShopTheLookProps) {
  const { products, loading } = useProducts();
  const lookProducts = products
    .filter((p) => p.showInLookbook === true)
    .sort((a, b) => (a.lookbookOrder ?? 99) - (b.lookbookOrder ?? 99))
    .slice(0, 10);
  const [activeIdx, setActiveIdx] = useState(0);
  const hoverTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (lookProducts.length > 0) {
      setActiveIdx((prev) =>
        prev >= lookProducts.length ? Math.floor(lookProducts.length / 2) : prev
      );
    }
  }, [lookProducts.length]);

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current !== null) {
        window.clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  if (loading && lookProducts.length === 0) {
    return (
      <section className="relative overflow-hidden bg-[#F5F3F4] py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-md space-y-3 text-center">
            <div className="mx-auto h-4 w-24 animate-pulse rounded-full bg-black/10" />
            <div className="mx-auto h-9 w-64 animate-pulse rounded-full bg-black/10" />
          </div>
          <div className="flex h-[320px] items-center justify-center gap-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-72 w-48 animate-pulse rounded-2xl bg-black/10"
              />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (lookProducts.length === 0) return null;

  const handlePanEnd = (_event: unknown, info: { offset: { x: number } }) => {
    if (info.offset.x < -40) {
      setActiveIdx((prev) => Math.min(lookProducts.length - 1, prev + 1));
    } else if (info.offset.x > 40) {
      setActiveIdx((prev) => Math.max(0, prev - 1));
    }
  };

  const handleMouseEnter = (idx: number) => {
    if (hoverTimeoutRef.current !== null) {
      window.clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = window.setTimeout(() => {
      setActiveIdx(idx);
    }, 140);
  };

  const handleMouseLeave = () => {
    if (hoverTimeoutRef.current !== null) {
      window.clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  };

  return (
    <section className="relative overflow-hidden bg-[#F5F3F4] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="mx-auto mb-12 max-w-2xl text-center sm:mb-16"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A4161A]">
            LOOKBOOK
          </p>
          <h2 className="font-display mt-2.5 text-3xl font-bold tracking-[-0.02em] text-[#0B090A] sm:text-5xl">
            Shop The Look
          </h2>
          <p className="mt-3 text-sm text-[#6B6B6B] sm:text-base">
            Hover, swipe, or tap any look to explore the full details and add to cart.
          </p>
        </motion.div>

        {/* Horizontal card strip with swipe support & arrow controls */}
        <div className="relative">
          {lookProducts.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActiveIdx((prev) => Math.max(0, prev - 1))}
                disabled={activeIdx === 0}
                aria-label="Previous look"
                className="absolute left-0 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D3D3D3] bg-white/90 text-[#0B090A] shadow-md backdrop-blur-sm transition hover:border-[#BA181B] hover:text-[#BA181B] disabled:opacity-30 sm:left-2"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveIdx((prev) =>
                    Math.min(lookProducts.length - 1, prev + 1)
                  )
                }
                disabled={activeIdx === lookProducts.length - 1}
                aria-label="Next look"
                className="absolute right-0 top-1/2 z-30 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#D3D3D3] bg-white/90 text-[#0B090A] shadow-md backdrop-blur-sm transition hover:border-[#BA181B] hover:text-[#BA181B] disabled:opacity-30 sm:right-2"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <motion.div
            onPanEnd={handlePanEnd}
            className="relative flex h-[380px] touch-pan-y items-center justify-center gap-4 sm:h-[460px] sm:gap-6"
          >
          {lookProducts.map((product, idx) => {
            const isActive = idx === activeIdx;
            const diff = idx - activeIdx;
            const absOff = Math.abs(diff);

            if (absOff > 2) return null;

            const scale = isActive ? 1.08 : 0.88;
            const opacity = isActive ? 1 : 0.55;
            const zIndex = isActive ? 20 : absOff === 1 ? 10 : 5;
            const xOffset = diff * 220;

            return (
              <motion.div
                key={product.id}
                animate={{ scale, opacity, x: xOffset, zIndex }}
                transition={{ type: 'spring', stiffness: 150, damping: 24, mass: 1 }}
                className="absolute flex cursor-pointer flex-col items-center"
                onClick={() => setActiveIdx(idx)}
                onMouseEnter={() => handleMouseEnter(idx)}
                onMouseLeave={handleMouseLeave}
                style={{ zIndex }}
              >
                {/* Transparent Lookbook Cutout Container */}
                <div className="relative w-[200px] bg-transparent sm:w-[240px]">
                  <motion.img
                    src={product.modelImage || product.image}
                    alt={`${product.name} lookbook`}
                    onError={(e) => {
                      const target = e.currentTarget;
                      if (target.dataset.fallbackApplied) return;
                      target.dataset.fallbackApplied = 'true';
                      target.src = product.image;
                    }}
                    className={`h-[280px] w-full object-contain transition-all duration-300 sm:h-[340px] ${
                      isActive ? 'drop-shadow-xl' : ''
                    }`}
                    whileHover={isActive ? { scale: 1.04 } : undefined}
                    transition={{ duration: 0.3 }}
                  />
                </div>

                {/* Floating hotspot pill — only on active */}
                <AnimatePresence>
                  {isActive && (
                    <motion.button
                      type="button"
                      initial={{ opacity: 0, y: 8, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.9 }}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.95 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onQuickView(product);
                      }}
                      className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#0B090A] px-4 py-2 text-xs font-semibold text-white shadow-lg transition-colors hover:bg-[#BA181B]"
                    >
                      <span className="max-w-[130px] truncate">{product.name}</span>
                      <span className="shrink-0 font-bold text-[#BA181B]">• ₹{product.price}</span>
                      <span className="shrink-0">→</span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
          </motion.div>
        </div>

        {/* Dot indicators */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2 px-4">
          {lookProducts.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              aria-label={`View ${p.name}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === activeIdx ? 'w-7 bg-[#BA181B]' : 'w-2 bg-[#D3D3D3] hover:bg-[#B1A7A6]'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
