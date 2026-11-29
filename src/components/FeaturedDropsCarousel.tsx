import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { PRODUCTS } from '../data/products';
import type { Product, ProductCategory } from '../types/store';
import { ProductCard } from './ProductCard';

interface FeaturedDropsCarouselProps {
  onQuickView: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

type FilterOption = 'All' | ProductCategory;
const FILTER_OPTIONS: FilterOption[] = ['All', 'Streetwear', 'Anime', 'Minimal'];

export function FeaturedDropsCarousel({
  onQuickView,
  onQuickAdd,
}: FeaturedDropsCarouselProps) {
  const { wishlist, toggleWishlist } = useAuth();

  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');
  const [activeIndex, setActiveIndex] = useState<number>(1);
  const [direction, setDirection] = useState<number>(1);
  const [viewportWidth, setViewportWidth] = useState<number>(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1280
  );

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener('resize', handleResize, { passive: true });
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const filteredProducts = useMemo(
    () =>
      activeFilter === 'All'
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === activeFilter),
    [activeFilter]
  );

  // Reset carousel index when filter changes (clamp to valid range)
  useEffect(() => {
    setActiveIndex((prev) =>
      filteredProducts.length === 0 ? 0 : Math.min(prev, filteredProducts.length - 1)
    );
  }, [filteredProducts]);

  const total = filteredProducts.length;
  const isDesktop = viewportWidth >= 1024;
  const sideOffset = viewportWidth >= 1280 ? 390 : 325;

  const handleNext = () => {
    if (total === 0) return;
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % total);
  };

  const handlePrev = () => {
    if (total === 0) return;
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const handleSelectDot = (index: number) => {
    if (index === activeIndex) return;
    setDirection(index > activeIndex ? 1 : -1);
    setActiveIndex(index);
  };

  const handleFilterChange = (filter: FilterOption) => {
    setActiveFilter(filter);
    setDirection(1);
    setActiveIndex(0);
  };

  const getRelativePosition = (index: number): -1 | 0 | 1 => {
    const diff = (index - activeIndex + total) % total;
    if (diff === 0) return 0;
    if (diff === 1) return 1;
    return -1;
  };

  const activeProduct = filteredProducts[activeIndex];

  return (
    <section id="drops" className="relative bg-[#F5F3F4] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Editorial Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A4161A]">
            OUR COLLECTION
          </p>
          <h2 className="font-display mt-2.5 text-3xl font-bold tracking-[-0.03em] text-[#0B090A] sm:text-5xl">
            Featured Drops
          </h2>
          <p className="mt-3 text-sm text-[#6B6B6B] sm:text-base">
            Heavyweight 220 GSM 100% combed cotton silhouettes with crack-proof
            HD DTF prints.
          </p>
        </motion.div>

        {/* Category Filter Pills */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="mt-8 flex items-center justify-center gap-2.5 flex-wrap"
        >
          {FILTER_OPTIONS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <motion.button
                key={filter}
                type="button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                onClick={() => handleFilterChange(filter)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wide border transition-colors duration-200 ${
                  isActive
                    ? 'bg-[#0B090A] text-white border-[#0B090A]'
                    : 'bg-white text-[#6B6B6B] border-[#D3D3D3] hover:border-[#BA181B] hover:text-[#BA181B]'
                }`}
              >
                {filter}
              </motion.button>
            );
          })}
        </motion.div>

        {/* Center-Focused Carousel Stage */}
        {total === 0 ? (
          <div className="mt-14 flex flex-col items-center justify-center gap-3 py-16 text-center">
            <p className="text-sm font-medium text-[#6B6B6B]">
              No drops in this category yet — check back soon!
            </p>
          </div>
        ) : (
          <div className="relative mt-12 sm:mt-14">
            {/* Left Arrow Button */}
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous featured drop"
              className="absolute left-0 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#D3D3D3] bg-[#FFFFFF] text-[#161A1D] shadow-lg transition-all hover:scale-105 hover:border-[#BA181B] hover:text-[#BA181B] sm:left-2 lg:h-12 lg:w-12"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            {/* Right Arrow Button */}
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next featured drop"
              className="absolute right-0 top-1/2 z-30 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#D3D3D3] bg-[#FFFFFF] text-[#161A1D] shadow-lg transition-all hover:scale-105 hover:border-[#BA181B] hover:text-[#BA181B] sm:right-2 lg:h-12 lg:w-12"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {isDesktop ? (
              /* Desktop 3-Slot Center-Focused Carousel */
              <div className="relative mx-auto flex h-[535px] w-full items-center justify-center overflow-visible">
                {filteredProducts.map((product, index) => {
                  const pos = getRelativePosition(index);
                  const isCenter = pos === 0;

                  return (
                    <motion.div
                      key={product.id}
                      animate={{
                        x: pos * sideOffset,
                        scale: isCenter ? 1.05 : 0.95,
                        opacity: isCenter ? 1 : 0.88,
                        zIndex: isCenter ? 20 : 10,
                      }}
                      transition={{
                        type: 'spring',
                        stiffness: 240,
                        damping: 26,
                      }}
                      onClick={() => {
                        if (!isCenter) {
                          handleSelectDot(index);
                        }
                      }}
                      className={`absolute w-[315px] xl:w-[355px] ${
                        isCenter ? '' : 'cursor-pointer'
                      }`}
                    >
                      <ProductCard
                        product={product}
                        isCenter={isCenter}
                        isWishlisted={wishlist.includes(product.id)}
                        onToggleWishlist={(id) => { void toggleWishlist(id); }}
                        onQuickView={(prod) => {
                          if (isCenter) {
                            onQuickView(prod);
                          } else {
                            handleSelectDot(index);
                          }
                        }}
                        onAddToCart={(prod) => onQuickAdd(prod)}
                      />
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              /* Mobile / Tablet Single-Card Smooth Slide Carousel */
              <div className="relative mx-auto flex w-full max-w-[360px] items-center justify-center overflow-hidden px-3 py-6">
                <AnimatePresence mode="wait" initial={false}>
                  {activeProduct && (
                    <motion.div
                      key={activeProduct.id}
                      initial={{ opacity: 0, x: direction * 70, scale: 0.96 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: direction * -70, scale: 0.96 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="w-full"
                    >
                      <ProductCard
                        product={activeProduct}
                        isCenter
                        isWishlisted={wishlist.includes(activeProduct.id)}
                        onToggleWishlist={(id) => { void toggleWishlist(id); }}
                        onQuickView={onQuickView}
                        onAddToCart={onQuickAdd}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Bottom Pagination Dots */}
            <div className="mt-6 flex items-center justify-center gap-2.5 lg:mt-10">
              {filteredProducts.map((product, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={product.id}
                    type="button"
                    aria-label={`View ${product.name}`}
                    onClick={() => handleSelectDot(index)}
                    className={`h-2.5 rounded-full transition-all duration-300 ${
                      isActive
                        ? 'w-7 bg-[#BA181B]'
                        : 'w-2.5 bg-[#D3D3D3] hover:bg-[#B1A7A6]'
                    }`}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
