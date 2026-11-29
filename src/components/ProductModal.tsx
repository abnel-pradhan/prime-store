import { AnimatePresence, motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { CheckCircle2, Layers, Minus, Plus, Ruler, ShoppingBag, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { SIZE_GUIDE } from '../data/products';
import type { Product, TeeSize } from '../types/store';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: TeeSize, quantity: number) => void;
}

const staggerContainer: Variants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.05,
    },
  },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

export function ProductModal({
  product,
  onClose,
  onAddToCart,
}: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<TeeSize>('L');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    if (!product) return;
    setSelectedSize('L');
    setQuantity(1);
    setAddedToCart(false);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B090A]/65 p-4 backdrop-blur-md"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#D3D3D3] bg-[#FFFFFF] shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#D3D3D3] bg-[#F5F3F4] text-[#6B6B6B] transition-colors hover:border-[#BA181B] hover:text-[#BA181B]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left Clean White Image Stage */}
              <div className="relative flex flex-col items-center justify-center border-b border-[#D3D3D3] bg-[#FFFFFF] p-8 md:col-span-5 md:border-b-0 md:border-r">
                <span className="mb-3 rounded-full bg-[#F5F3F4] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#A4161A]">
                  {product.badge}
                </span>

                <motion.div
                  className="relative group"
                  initial={{ scale: 0.92, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                >
                  <motion.img
                    src={product.image}
                    alt={product.name}
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                    className="relative z-10 h-64 w-auto object-contain drop-shadow-[0_24px_30px_rgba(11,9,10,0.2)] sm:h-80"
                  />
                </motion.div>

                <p className="mt-4 text-center text-xs text-[#6B6B6B]">
                  {product.stockNote}
                </p>
              </div>

              {/* Right Details & Size Selector */}
              <motion.div
                className="flex flex-col justify-between bg-[#F5F3F4] p-6 sm:p-8 md:col-span-7"
                variants={staggerContainer}
                initial="hidden"
                animate="show"
              >
                <div>
                  <motion.p variants={fadeUp} className="text-xs font-medium text-[#6B6B6B]">
                    Drop {product.slideNumber} • {product.colorway}
                  </motion.p>
                  <motion.h2 variants={fadeUp} className="font-display mt-1.5 text-2xl font-bold tracking-[-0.03em] text-[#0B090A] sm:text-3xl">
                    {product.name}
                  </motion.h2>

                  <motion.div variants={fadeUp} className="mt-4 flex items-baseline gap-3">
                    <span className="font-display text-3xl font-bold tracking-[-0.03em] text-[#0B090A]">
                      ₹{product.price}
                    </span>
                    {product.originalPrice && (
                      <span className="text-sm text-[#B1A7A6] line-through">
                        ₹{product.originalPrice}
                      </span>
                    )}
                    <span className="rounded-full border border-[#D3D3D3] bg-[#FFFFFF] px-3 py-0.5 text-xs font-medium text-[#161A1D]">
                      Prepaid Exclusive
                    </span>
                  </motion.div>

                  <motion.p variants={fadeUp} className="mt-4 text-sm leading-relaxed text-[#6B6B6B]">
                    {product.description}
                  </motion.p>

                  {/* Size Selector */}
                  <motion.div variants={fadeUp} className="mt-6">
                    <div className="mb-2.5 flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#0B090A]">
                        Select Size
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-[#6B6B6B]">
                        <Ruler className="h-3.5 w-3.5 text-[#BA181B]" />
                        Chest {SIZE_GUIDE[selectedSize].chest} • Length{' '}
                        {SIZE_GUIDE[selectedSize].length}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                      {product.sizes.map((size) => {
                        const isSelected = selectedSize === size;
                        return (
                          <motion.button
                            key={size}
                            type="button"
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.95 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                            onClick={() => setSelectedSize(size)}
                            className={`flex flex-col items-center justify-center rounded-2xl border py-2.5 transition-all ${
                              isSelected
                                ? 'border-[#161A1D] bg-[#161A1D] text-white shadow-sm'
                                : 'border-[#D3D3D3] bg-[#FFFFFF] text-[#0B090A] hover:border-[#BA181B]'
                            }`}
                          >
                            <span className="font-display text-sm font-bold">
                              {size}
                            </span>
                            <span
                              className={`text-[11px] ${
                                isSelected ? 'text-white/80' : 'text-[#6B6B6B]'
                              }`}
                            >
                              Chest {SIZE_GUIDE[size].chest}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>
                  </motion.div>

                  {/* Fabric Specifications */}
                  <motion.div variants={fadeUp} className="mt-6 rounded-2xl border border-[#D3D3D3] bg-[#FFFFFF] p-4">
                    <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-[#0B090A]">
                      <Layers className="h-4 w-4 text-[#BA181B]" />
                      Fabric & Print Specs
                    </div>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {product.specs.map((spec) => (
                        <div key={spec.label} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#BA181B]" />
                          <div>
                            <p className="text-[11px] text-[#6B6B6B]">
                              {spec.label}
                            </p>
                            <p className="text-xs font-medium text-[#0B090A]">
                              {spec.value}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </div>

                {/* Quantity & Add to Cart */}
                <motion.div variants={fadeUp} className="mt-6 flex flex-col gap-3 border-t border-[#D3D3D3] pt-5 sm:flex-row sm:items-center">
                  <div className="inline-flex items-center justify-between rounded-full border border-[#D3D3D3] bg-[#FFFFFF] px-4 py-2 sm:w-36">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="rounded-full p-1 text-[#6B6B6B] transition-colors hover:bg-[#F5F3F4] hover:text-[#0B090A]"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="text-sm font-bold text-[#0B090A]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                      className="rounded-full p-1 text-[#6B6B6B] transition-colors hover:bg-[#F5F3F4] hover:text-[#0B090A]"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                    onClick={() => {
                      onAddToCart(product, selectedSize, quantity);
                      setAddedToCart(true);
                      setTimeout(() => {
                        setAddedToCart(false);
                        onClose();
                      }, 900);
                    }}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold shadow-sm transition-colors ${
                      addedToCart
                        ? 'bg-emerald-600 text-white'
                        : 'bg-[#161A1D] text-white hover:bg-[#BA181B]'
                    }`}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {addedToCart ? 'Added ✓' : `Add to Cart — ₹${product.price * quantity}`}
                  </motion.button>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
