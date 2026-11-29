import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useState } from 'react';
import type { Product } from '../types/store';

interface ProductCardProps {
  product: Product;
  isCenter: boolean;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onQuickView: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({
  product,
  isCenter,
  isWishlisted,
  onToggleWishlist,
  onQuickView,
  onAddToCart,
}: ProductCardProps) {
  const [imageDot, setImageDot] = useState<number>(0);
  const [heartPop, setHeartPop] = useState(false);
  const [addedToCart, setAddedToCart] = useState(false);

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleWishlist(product.id);
    setHeartPop(true);
    setTimeout(() => setHeartPop(false), 400);
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 900);
  };

  return (
    <div
      className={`relative flex h-full flex-col rounded-2xl border border-[#D3D3D3] bg-[#FFFFFF] p-6 transition-shadow duration-300 ${
        isCenter ? 'shadow-card-center' : 'shadow-card-side hover:shadow-card-center'
      }`}
    >
      {/* Top Row: Crimson-tinted Pill Badge + Heart Wishlist */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-full bg-[#F5F3F4] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#A4161A]">
          {product.badge}
        </span>

        <motion.button
          type="button"
          onClick={handleWishlist}
          animate={heartPop ? { scale: [1, 1.4, 1] } : { scale: 1 }}
          transition={
            heartPop
              ? { type: 'spring', stiffness: 500, damping: 18, duration: 0.4 }
              : { type: 'spring', stiffness: 450, damping: 25 }
          }
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className="flex h-8 w-8 items-center justify-center rounded-full text-[#6B6B6B] transition-colors hover:bg-[#F5F3F4] hover:text-[#BA181B]"
        >
          <Heart
            className={`h-4 w-4 transition-all ${
              isWishlisted ? 'scale-110 fill-[#BA181B] text-[#BA181B]' : ''
            }`}
          />
        </motion.button>
      </div>

      {/* Image Area: Generous clean whitespace, soft drop shadow, pagination dots */}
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
        className="group relative my-4 flex flex-1 cursor-pointer flex-col items-center justify-center py-3"
      >
        <motion.img
          src={product.image}
          alt={product.name}
          whileHover={{ scale: 1.05 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className={`h-52 w-auto object-contain drop-shadow-[0_18px_22px_rgba(11,9,10,0.16)] sm:h-56 ${
            imageDot === 1
              ? 'scale-105'
              : imageDot === 2
                ? 'scale-95'
                : ''
          }`}
        />

        {/* Small Image Pagination Dots */}
        <div
          className="mt-4 flex items-center gap-1.5"
          onClick={(e) => e.stopPropagation()}
        >
          {[0, 1, 2].map((dot) => {
            const active = imageDot === dot;
            return (
              <button
                key={dot}
                type="button"
                aria-label={`Preview angle ${dot + 1} for ${product.name}`}
                onClick={() => setImageDot(dot)}
                className={`h-1.5 rounded-full transition-all ${
                  active
                    ? 'w-4 bg-[#BA181B]'
                    : 'w-1.5 bg-[#D3D3D3] hover:bg-[#B1A7A6]'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Info Area */}
      <div
        onClick={() => onQuickView(product)}
        className="cursor-pointer space-y-1.5"
      >
        <h3 className="font-display text-lg font-bold tracking-[-0.03em] text-[#0B090A] transition-colors hover:text-[#BA181B]">
          {product.name}
        </h3>

        <p className="line-clamp-2 text-sm leading-relaxed text-[#6B6B6B]">
          {product.subtitle}
        </p>

        <div className="flex items-center gap-1.5 pt-1 text-xs font-semibold text-[#161A1D]">
          <Star className="h-3.5 w-3.5 fill-[#E5383B] text-[#E5383B]" />
          <span>{product.rating}</span>
          <span className="font-normal text-[#B1A7A6]">• 220 GSM</span>
        </div>
      </div>

      {/* Bottom Row: Bold Price + Center Pill or Side Compact Cart Icon Button */}
      <div className="mt-5 flex items-center justify-between border-t border-[#F5F3F4] pt-4">
        <div className="flex items-baseline gap-2">
          <span className="font-display text-2xl font-bold tracking-[-0.03em] text-[#0B090A]">
            ₹{product.price}
          </span>
          {product.originalPrice && (
            <span className="text-xs text-[#B1A7A6] line-through">
              ₹{product.originalPrice}
            </span>
          )}
        </div>

        {isCenter ? (
          <motion.button
            type="button"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
            onClick={handleAddToCart}
            className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold transition-colors duration-200 ${
              addedToCart
                ? 'bg-emerald-600 text-white'
                : 'bg-[#161A1D] text-white hover:bg-[#BA181B]'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            {addedToCart ? 'Added ✓' : 'Add to Cart'}
          </motion.button>
        ) : (
          <motion.button
            type="button"
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
            onClick={handleAddToCart}
            aria-label={`Add ${product.name} to cart`}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-200 ${
              addedToCart
                ? 'bg-emerald-600 text-white'
                : 'bg-[#161A1D] text-white hover:bg-[#BA181B]'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
          </motion.button>
        )}
      </div>
    </div>
  );
}
