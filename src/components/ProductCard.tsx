import { AnimatePresence, motion } from 'framer-motion';
import { Check, Heart, Share2, ShoppingBag, Star } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import type { Product } from '../types/store';

interface ProductCardProps {
  product: Product;
  isCenter?: boolean;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({
  product,
  isCenter = true,
  isWishlisted,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
}: ProductCardProps) {
  const { user, commissionRate } = useAuth();
  const [isHovered, setIsHovered] = useState(false);
  const [heartPop, setHeartPop] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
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

  const allSizesZero =
    product.sizeStock != null &&
    (['M', 'L', 'XL'] as const).every(
      (s) => Number(product.sizeStock?.[s] ?? 0) <= 0
    );
  const isOutOfStock = product.inStock === false || allSizesZero;

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    const willSave = !isWishlisted;
    onToggleWishlist(product.id);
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

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isOutOfStock) return;
    onAddToCart(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 900);
  };

  return (
    <div
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={`group relative flex h-full flex-col justify-between rounded-2xl border border-[#D3D3D3] bg-[#FFFFFF] p-2.5 transition-shadow duration-300 sm:rounded-3xl sm:p-5 ${
        isCenter ? 'shadow-card-side hover:shadow-card-center' : 'shadow-card-side hover:shadow-card-center'
      }`}
    >
      {/* Top Row: Crimson-tinted Pill Badge (or SOLD OUT) + Share + Heart Wishlist */}
      <div className="flex items-center justify-between gap-1">
        {isOutOfStock ? (
          <span className="inline-flex shrink-0 items-center rounded-full bg-[#0B090A] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white sm:px-3 sm:py-1 sm:text-xs">
            SOLD OUT
          </span>
        ) : (
          <span className="inline-flex shrink-0 items-center rounded-full bg-[#F5F3F4] px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#A4161A] sm:px-3 sm:py-1 sm:text-xs">
            {product.badge}
          </span>
        )}

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <motion.button
            type="button"
            onClick={handleShare}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            aria-label={`Share ${product.name}`}
            className="flex h-6 w-6 items-center justify-center rounded-full text-[#6B6B6B] transition-colors hover:bg-[#F5F3F4] hover:text-[#0B090A] sm:h-8 sm:w-8"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600 sm:h-5 sm:w-5" />
            ) : (
              <Share2 className="h-3.5 w-3.5 sm:h-5 sm:w-5" />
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
              isWishlisted
                ? `Remove ${product.name} from wishlist`
                : `Add ${product.name} to wishlist`
            }
            className="relative flex h-6 w-6 items-center justify-center rounded-full text-[#6B6B6B] transition-colors hover:bg-[#F5F3F4] hover:text-[#BA181B] sm:h-8 sm:w-8"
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
              className={`h-3.5 w-3.5 transition-colors sm:h-5 sm:w-5 ${
                isWishlisted ? 'fill-[#BA181B] text-[#BA181B]' : ''
              }`}
            />
          </motion.button>
        </div>
      </div>

      {/* Image Area: Back view by default, crossfade + zoom to Front View on hover */}
      <div
        onClick={() => onQuickView(product)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onQuickView(product);
          }
        }}
        aria-label={`Quick view ${product.name}`}
        className={`relative my-2 flex aspect-square w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl transition-opacity sm:my-4 ${
          isOutOfStock ? 'opacity-70' : ''
        }`}
      >
        {/* Default / Back View */}
        <img
          src={product.image}
          alt={`${product.name} back view`}
          className={`h-full w-full object-contain drop-shadow-[0_18px_22px_rgba(11,9,10,0.16)] transition-all duration-300 ease-out ${
            isHovered ? 'scale-104 opacity-0' : 'scale-100 opacity-100'
          }`}
        />

        {/* Front View revealed on hover */}
        <img
          src={product.frontImage || product.image}
          alt={`${product.name} front view`}
          onError={(e) => {
            const target = e.currentTarget;
            if (target.dataset.fallbackApplied) return;
            target.dataset.fallbackApplied = 'true';
            target.src = product.image;
          }}
          className={`absolute inset-0 h-full w-full object-contain drop-shadow-[0_18px_22px_rgba(11,9,10,0.18)] transition-all duration-300 ease-out ${
            isHovered ? 'scale-[1.04] opacity-100' : 'scale-100 opacity-0'
          }`}
        />

        {/* Subtle "Front View" badge on hover */}
        <AnimatePresence>
          {isHovered && (
            <motion.span
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-none absolute bottom-2 right-2 rounded-full bg-[#0B090A]/80 px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white backdrop-blur-sm"
            >
              Front View
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Info Area */}
      <div
        onClick={() => onQuickView(product)}
        className="cursor-pointer space-y-1 sm:space-y-1.5"
      >
        <h3 className="font-display min-h-[2rem] text-xs font-bold leading-snug tracking-[-0.03em] text-[#0B090A] line-clamp-2 transition-colors hover:text-[#BA181B] sm:min-h-0 sm:text-lg">
          {product.name}
        </h3>

        <p className="hidden text-sm leading-relaxed text-[#6B6B6B] sm:line-clamp-2 sm:block">
          {product.subtitle}
        </p>

        <div className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-[#161A1D] sm:gap-1.5 sm:pt-1 sm:text-xs">
          <Star className="h-3 w-3 fill-[#E5383B] text-[#E5383B] sm:h-3.5 sm:w-3.5" />
          <span>{product.rating}</span>
          <span className="font-normal text-[#B1A7A6]">• 220 GSM</span>
        </div>
      </div>

      {/* Bottom Row: Price + Add to Cart Pill */}
      <div className="mt-2.5 flex flex-col gap-2 border-t border-[#F5F3F4] pt-2.5 sm:mt-4 sm:flex-row sm:items-center sm:justify-between sm:pt-4">
        <div className="flex items-baseline gap-1.5 sm:gap-2">
          <span className="font-display text-sm font-bold tracking-[-0.03em] text-[#0B090A] sm:text-xl">
            ₹{product.price}
          </span>
          {product.originalPrice && (
            <span className="text-[10px] text-[#B1A7A6] line-through sm:text-xs">
              ₹{product.originalPrice}
            </span>
          )}
        </div>

        <motion.button
          type="button"
          disabled={isOutOfStock}
          whileHover={isOutOfStock ? undefined : { scale: 1.02 }}
          whileTap={isOutOfStock ? undefined : { scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 450, damping: 25 }}
          onClick={handleAddToCart}
          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition-colors duration-200 sm:w-auto sm:gap-2 sm:px-5 sm:py-2.5 sm:text-sm ${
            isOutOfStock
              ? 'cursor-not-allowed bg-[#D3D3D3] text-[#6B6B6B]'
              : addedToCart
                ? 'bg-emerald-600 text-white'
                : 'bg-[#161A1D] text-white hover:bg-[#BA181B]'
          }`}
        >
          <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          {isOutOfStock ? 'Sold Out' : addedToCart ? 'Added ✓' : 'Add to Cart'}
        </motion.button>
      </div>
    </div>
  );
}
