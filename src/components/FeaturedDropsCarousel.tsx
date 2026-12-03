import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductsContext';
import type { Product, ProductCategory } from '../types/store';
import { ProductCard } from './ProductCard';

interface FeaturedDropsCarouselProps {
  onQuickView: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

type FilterOption = 'All' | ProductCategory;
const FILTER_OPTIONS: FilterOption[] = ['All', 'Streetwear', 'Anime', 'Minimal', 'Faith'];

export function FeaturedDropsCarousel({
  onQuickView,
  onQuickAdd,
}: FeaturedDropsCarouselProps) {
  const { wishlist, toggleWishlist } = useAuth();
  const { products, loading } = useProducts();
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All');

  const filteredProducts = useMemo(
    () =>
      activeFilter === 'All'
        ? products
        : products.filter((p) => p.category === activeFilter),
    [activeFilter, products]
  );

  return (
    <section id="drops" className="relative bg-[#F5F3F4] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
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
            HD DTF prints. Hover any tee to preview the front print.
          </p>
        </motion.div>

        {/* Category Filter Pills */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.35, delay: 0.1 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-2.5"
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
                onClick={() => setActiveFilter(filter)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold tracking-wide transition-colors duration-200 ${
                  isActive
                    ? 'border-[#0B090A] bg-[#0B090A] text-white'
                    : 'border-[#D3D3D3] bg-white text-[#6B6B6B] hover:border-[#BA181B] hover:text-[#BA181B]'
                }`}
              >
                {filter}
              </motion.button>
            );
          })}
        </motion.div>

        {/* Responsive All-Products Grid */}
        {loading && products.length === 0 ? (
          <div className="mt-10 grid grid-cols-2 gap-2.5 sm:mt-14 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-[280px] animate-pulse rounded-2xl border border-[#D3D3D3] bg-white p-2.5 sm:h-[420px] sm:rounded-3xl sm:p-5"
              >
                <div className="h-4 w-16 rounded-full bg-black/10 sm:h-5 sm:w-20" />
                <div className="my-3 aspect-square w-full rounded-xl bg-black/5 sm:my-4" />
                <div className="h-4 w-3/4 rounded-full bg-black/10 sm:h-5" />
                <div className="mt-2 h-3 w-1/2 rounded-full bg-black/10 sm:mt-3 sm:h-4" />
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="mt-14 flex flex-col items-center justify-center gap-3 py-16 text-center">
            <p className="text-sm font-medium text-[#6B6B6B]">
              No drops in this category yet — check back soon!
            </p>
          </div>
        ) : (
          <div className="mt-10 grid grid-cols-2 gap-2.5 sm:mt-14 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.25) }}
              >
                <ProductCard
                  product={product}
                  isCenter
                  isWishlisted={wishlist.includes(product.id)}
                  onToggleWishlist={(id) => {
                    void toggleWishlist(id);
                  }}
                  onQuickView={onQuickView}
                  onAddToCart={onQuickAdd}
                />
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
