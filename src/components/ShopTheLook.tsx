import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import { PRODUCTS } from '../data/products';
import type { Product } from '../types/store';

interface ShopTheLookProps {
  onQuickView: (product: Product) => void;
}

export function ShopTheLook({ onQuickView }: ShopTheLookProps) {
  const lookProducts = PRODUCTS.slice(0, Math.min(5, PRODUCTS.length));
  const [activeIdx, setActiveIdx] = useState(Math.floor(lookProducts.length / 2));

  if (lookProducts.length === 0) return null;

  const handlePanEnd = (_event: unknown, info: { offset: { x: number } }) => {
    if (info.offset.x < -40) {
      setActiveIdx((prev) => Math.min(lookProducts.length - 1, prev + 1));
    } else if (info.offset.x > 40) {
      setActiveIdx((prev) => Math.max(0, prev - 1));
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
            Hover, swipe, or tap any drop to explore the full details and add to cart.
          </p>
        </motion.div>

        {/* Horizontal card strip with swipe support */}
        <motion.div
          onPanEnd={handlePanEnd}
          className="relative flex h-[380px] touch-pan-y items-center justify-center gap-4 sm:h-[460px] sm:gap-6"
        >
          {lookProducts.map((product, idx) => {
            const isActive = idx === activeIdx;
            const diff = idx - activeIdx;
            const absOff = Math.abs(diff);

            if (absOff > 2) return null;

            const scale = isActive ? 1.08 : absOff === 1 ? 0.92 : 0.82;
            const opacity = isActive ? 1 : absOff === 1 ? 0.65 : 0.4;
            const zIndex = isActive ? 20 : absOff === 1 ? 10 : 5;
            const xOffset = diff * 220;

            return (
              <motion.div
                key={product.id}
                animate={{ scale, opacity, x: xOffset, zIndex }}
                transition={{ type: 'spring', stiffness: 280, damping: 26 }}
                className="absolute flex cursor-pointer flex-col items-center"
                onClick={() => setActiveIdx(idx)}
                onMouseEnter={() => setActiveIdx(idx)}
                style={{ zIndex }}
              >
                {/* Lookbook Card */}
                <div
                  className={`relative w-[200px] overflow-hidden rounded-2xl border bg-[#0B090A] transition-shadow duration-300 sm:w-[240px] ${
                    isActive
                      ? 'border-[#BA181B]/30 shadow-[0_28px_64px_-16px_rgba(11,9,10,0.28)]'
                      : 'border-[#D3D3D3] shadow-card-side'
                  }`}
                >
                  <motion.img
                    src={product.image}
                    alt={product.name}
                    className="h-[280px] w-full object-contain p-4 sm:h-[340px]"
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
                      <span className="shrink-0 font-bold text-[#BA181B]">₹{product.price}</span>
                      <span className="shrink-0">→</span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Dot indicators */}
        <div className="mt-8 flex items-center justify-center gap-2">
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
