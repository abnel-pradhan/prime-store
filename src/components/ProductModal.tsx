import { AnimatePresence, motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  Heart,
  Layers,
  Minus,
  Plus,
  Ruler,
  Share2,
  ShoppingBag,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { SIZE_GUIDE } from '../data/products';
import type { Product, TeeSize } from '../types/store';

const ALL_SIZES: TeeSize[] = ['M', 'L', 'XL'];

function getSizeStockCount(product: Product, size: TeeSize): number {
  if (product.sizeStock) {
    return Number(product.sizeStock[size] ?? 0);
  }
  return product.sizes.includes(size) ? 10 : 0;
}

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
  const { user, commissionRate, wishlist, toggleWishlist } = useAuth();
  const [selectedSize, setSelectedSize] = useState<TeeSize>('L');
  const [quantity, setQuantity] = useState<number>(1);
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);
  const [heartPop, setHeartPop] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!product) return;
    const firstAvailable =
      ALL_SIZES.find((s) => getSizeStockCount(product, s) > 0) ?? 'L';
    setSelectedSize(
      getSizeStockCount(product, 'L') > 0 ? 'L' : firstAvailable
    );
    setQuantity(1);
    setAddedToCart(false);
    setActiveImageIdx(0);
  }, [product]);

  const isWishlisted = product ? wishlist.includes(product.id) : false;
  const selectedSizeStock = product
    ? getSizeStockCount(product, selectedSize)
    : 0;
  const anySizeInStock = product
    ? ALL_SIZES.some((s) => getSizeStockCount(product, s) > 0)
    : false;
  const isOutOfStock =
    !product || product.inStock === false || !anySizeInStock;

  const handleShare = async () => {
    if (!product) return;
    const shareUrl =
      user && commissionRate > 0
        ? `${window.location.origin}/?product=${product.id}&ref=${user.id}`
        : `${window.location.origin}/?product=${product.id}`;

    const toastMsg =
      user && commissionRate > 0
        ? `Affiliate link copied! Earn ₹${Math.round(
            (product.price * commissionRate) / 100
          )} (${commissionRate}%) on delivery`
        : 'Product link copied!';

    try {
      if (navigator.share) {
        await navigator.share({
          title: product.name,
          text: `Check out ${product.name} on Prime Store`,
          url: shareUrl,
        });
        return;
      }
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
      window.dispatchEvent(
        new CustomEvent('prime-wishlist-toast', { detail: toastMsg })
      );
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleWishlist = () => {
    if (!product) return;
    const willSave = !isWishlisted;
    void toggleWishlist(product.id);
    if (willSave) {
      setHeartPop(true);
      setTimeout(() => setHeartPop(false), 550);
    }
    window.dispatchEvent(
      new CustomEvent('prime-wishlist-toast', {
        detail: willSave ? 'Saved to Wishlist ♥' : 'Removed from Wishlist',
      })
    );
  };

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  const gallery = product
    ? product.gallery?.length
      ? product.gallery
      : [product.image, product.frontImage].filter(Boolean)
    : [];

  const activeImage = gallery[activeImageIdx] ?? product?.image ?? '';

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
            <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
              {commissionRate > 0 && (
                <motion.button
                  type="button"
                  onClick={handleShare}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  className="hidden items-center gap-1.5 rounded-full border border-[#BA181B]/25 bg-[#BA181B]/10 px-3 py-1.5 text-[11px] font-semibold text-[#BA181B] transition hover:bg-[#BA181B]/15 sm:inline-flex"
                >
                  <Share2 className="h-3 w-3" />
                  Share & Earn ₹{Math.round((product.price * commissionRate) / 100)} ({commissionRate}%)
                </motion.button>
              )}

              <motion.button
                type="button"
                onClick={handleShare}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.94 }}
                aria-label={`Share ${product.name}`}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D3D3D3] bg-[#F5F3F4] text-[#6B6B6B] transition-colors hover:border-[#0B090A] hover:text-[#0B090A]"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Share2 className="h-4 w-4" />
                )}
              </motion.button>

              <motion.button
                type="button"
                onClick={handleWishlist}
                animate={
                  heartPop ? { scale: [1, 1.4, 0.9, 1.1, 1] } : { scale: 1 }
                }
                transition={
                  heartPop
                    ? { duration: 0.45, ease: 'easeOut' }
                    : { type: 'spring', stiffness: 450, damping: 25 }
                }
                aria-label={
                  isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'
                }
                className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#D3D3D3] bg-[#F5F3F4] text-[#6B6B6B] transition-colors hover:border-[#BA181B] hover:text-[#BA181B]"
              >
                <AnimatePresence>
                  {heartPop && (
                    <motion.span
                      initial={{ scale: 0.5, opacity: 0.85 }}
                      animate={{ scale: 1.9, opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.45, ease: 'easeOut' }}
                      className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#BA181B]"
                    />
                  )}
                </AnimatePresence>
                <Heart
                  className={`h-4 w-4 transition-colors ${
                    isWishlisted ? 'fill-[#BA181B] text-[#BA181B]' : ''
                  }`}
                />
              </motion.button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close product details"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D3D3D3] bg-[#F5F3F4] text-[#6B6B6B] transition-colors hover:border-[#BA181B] hover:text-[#BA181B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left Multi-Image Gallery Stage */}
              <div className="relative flex flex-col items-center justify-between border-b border-[#D3D3D3] bg-[#FFFFFF] p-6 sm:p-8 md:col-span-5 md:border-b-0 md:border-r">
                <span className="mb-3 rounded-full bg-[#F5F3F4] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#A4161A]">
                  {product.badge}
                </span>

                <div className="relative flex h-64 w-full items-center justify-center sm:h-80">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeImage}
                      src={activeImage}
                      alt={`${product.name} view ${activeImageIdx + 1}`}
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      whileHover={{ scale: 1.05 }}
                      transition={{ duration: 0.25, ease: 'easeOut' }}
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (target.dataset.fallbackApplied) return;
                        target.dataset.fallbackApplied = 'true';
                        target.src = product.image;
                      }}
                      className="relative z-10 max-h-64 w-auto rounded-xl object-contain drop-shadow-[0_24px_30px_rgba(11,9,10,0.2)] sm:max-h-80"
                    />
                  </AnimatePresence>
                </div>

                {/* Clickable Thumbnails */}
                {gallery.length > 1 && (
                  <div className="mt-4 flex items-center justify-center gap-2.5">
                    {gallery.map((imgSrc, idx) => {
                      const isActive = idx === activeImageIdx;
                      const label =
                        idx === 0
                          ? 'Back'
                          : idx === 1
                            ? 'Front'
                            : idx === 2
                              ? 'Model'
                              : `Angle ${idx + 1}`;
                      return (
                        <motion.button
                          key={`${imgSrc}-${idx}`}
                          type="button"
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.95 }}
                          transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                          onClick={() => setActiveImageIdx(idx)}
                          aria-label={`View ${label}`}
                          className={`group relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-xl border bg-[#F5F3F4] p-1 transition-all ${
                            isActive
                              ? 'border-[#BA181B] ring-2 ring-[#BA181B]/25'
                              : 'border-[#D3D3D3] opacity-75 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={imgSrc}
                            alt={`${product.name} ${label}`}
                            onError={(e) => {
                              const target = e.currentTarget;
                              if (target.dataset.fallbackApplied) return;
                              target.dataset.fallbackApplied = 'true';
                              target.src = product.image;
                            }}
                            className="h-full w-full rounded-lg object-contain"
                          />
                        </motion.button>
                      );
                    })}
                  </div>
                )}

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
                      {ALL_SIZES.map((size) => {
                        const stock = getSizeStockCount(product, size);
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
                            className={`flex flex-col items-center justify-center rounded-2xl border py-2.5 transition-all ${
                              sizeDisabled
                                ? 'cursor-not-allowed border-[#D3D3D3]/60 bg-[#F5F3F4] text-[#B1A7A6] line-through opacity-50'
                                : isSelected
                                  ? 'border-[#161A1D] bg-[#161A1D] text-white shadow-sm'
                                  : 'border-[#D3D3D3] bg-[#FFFFFF] text-[#0B090A] hover:border-[#BA181B]'
                            }`}
                          >
                            <span className="font-display text-sm font-bold">
                              {size}
                            </span>
                            <span
                              className={`text-[11px] ${
                                sizeDisabled
                                  ? 'text-[#B1A7A6]'
                                  : isSelected
                                    ? 'text-white/80'
                                    : 'text-[#6B6B6B]'
                              }`}
                            >
                              {sizeDisabled ? 'Sold Out' : `Chest ${SIZE_GUIDE[size].chest}`}
                            </span>
                          </motion.button>
                        );
                      })}
                    </div>

                    {!isOutOfStock && selectedSizeStock > 0 && selectedSizeStock <= 3 && (
                      <p className="mt-2 text-xs font-semibold text-[#BA181B]">
                        Only {selectedSizeStock} left in {selectedSize}
                      </p>
                    )}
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
                    disabled={isOutOfStock}
                    whileHover={isOutOfStock ? undefined : { scale: 1.02 }}
                    whileTap={isOutOfStock ? undefined : { scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                    onClick={() => {
                      if (isOutOfStock) return;
                      onAddToCart(product, selectedSize, quantity);
                      setAddedToCart(true);
                      setTimeout(() => {
                        setAddedToCart(false);
                        onClose();
                      }, 900);
                    }}
                    className={`inline-flex flex-1 items-center justify-center gap-2 rounded-full px-6 py-3.5 text-sm font-semibold shadow-sm transition-colors ${
                      isOutOfStock
                        ? 'cursor-not-allowed bg-[#D3D3D3] text-[#6B6B6B]'
                        : addedToCart
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#161A1D] text-white hover:bg-[#BA181B]'
                    }`}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {isOutOfStock
                      ? 'Out of Stock'
                      : addedToCart
                        ? 'Added ✓'
                        : `Add to Cart — ₹${product.price * quantity}`}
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
