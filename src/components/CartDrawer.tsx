import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import type { CartItem, TeeSize } from '../types/store';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  subtotal: number;
  referralCode: string | null;
  onClose: () => void;
  onUpdateQuantity: (productId: string, size: TeeSize, delta: number) => void;
  onRemoveItem: (productId: string, size: TeeSize) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  subtotal,
  referralCode,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B090A]/45 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 330, damping: 32 }}
            aria-label="Shopping cart drawer"
            className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-[#D3D3D3] bg-[#F5F3F4] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#D3D3D3] bg-[#FFFFFF] px-5 py-4 sm:px-6">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F3F4] text-[#0B090A]">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold tracking-[-0.03em] text-[#0B090A]">
                    Your Bag
                  </h2>
                  <p className="text-xs text-[#6B6B6B]">
                    {totalUnits} {totalUnits === 1 ? 'item' : 'items'} selected
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart drawer"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#D3D3D3] bg-[#F5F3F4] text-[#6B6B6B] transition-colors hover:border-[#BA181B] hover:text-[#BA181B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {referralCode && (
              <div className="mx-5 mt-4 flex items-center justify-between rounded-xl border border-[#D3D3D3] bg-[#FFFFFF] px-3.5 py-2.5 sm:mx-6">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-[#BA181B]" />
                  <span className="text-xs font-medium text-[#6B6B6B]">
                    Referral Applied
                  </span>
                </div>
                <span className="rounded-full bg-[#BA181B] px-2.5 py-0.5 text-xs font-semibold text-white">
                  {referralCode}
                </span>
              </div>
            )}

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D3D3D3] bg-[#FFFFFF]">
                    <ShoppingBag className="h-7 w-7 text-[#6B6B6B]" />
                  </div>
                  <p className="font-display text-lg font-bold tracking-[-0.03em] text-[#0B090A]">
                    Your bag is empty
                  </p>
                  <p className="mt-1.5 max-w-xs text-sm text-[#6B6B6B]">
                    Explore our 220 GSM oversized drops and pick your fit.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 rounded-full bg-[#161A1D] px-6 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#BA181B]"
                  >
                    Browse Drops
                  </button>
                </div>
              ) : (
                <ul className="space-y-4">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.li
                        key={`${item.productId}-${item.size}`}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: 32 }}
                        transition={{ duration: 0.22 }}
                        className="flex gap-3.5 rounded-2xl border border-[#D3D3D3] bg-[#FFFFFF] p-3.5"
                      >
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#F5F3F4] p-1.5">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-full w-auto object-contain drop-shadow-[0_8px_12px_rgba(11,9,10,0.16)]"
                          />
                        </div>

                        <div className="flex flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-display text-sm font-bold leading-snug tracking-[-0.02em] text-[#0B090A]">
                                {item.name}
                              </h3>
                              <div className="mt-1 flex items-center gap-2">
                                <span className="rounded-full bg-[#F5F3F4] px-2 py-0.5 text-[11px] font-semibold text-[#161A1D]">
                                  Size {item.size}
                                </span>
                                <span className="text-[11px] text-[#6B6B6B]">
                                  220 GSM
                                </span>
                              </div>
                            </div>

                            <button
                              type="button"
                              aria-label={`Remove ${item.name} size ${item.size}`}
                              onClick={() => onRemoveItem(item.productId, item.size)}
                              className="rounded-lg p-1 text-[#6B6B6B] transition-colors hover:bg-[#F5F3F4] hover:text-[#BA181B]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>

                          <div className="mt-3 flex items-center justify-between">
                            <div className="inline-flex items-center gap-2 rounded-full border border-[#D3D3D3] bg-[#F5F3F4] px-2.5 py-1">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() =>
                                  onUpdateQuantity(item.productId, item.size, -1)
                                }
                                className="text-[#6B6B6B] transition-colors hover:text-[#0B090A]"
                              >
                                <Minus className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-[16px] text-center text-xs font-bold text-[#0B090A]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() =>
                                  onUpdateQuantity(item.productId, item.size, 1)
                                }
                                className="text-[#6B6B6B] transition-colors hover:text-[#0B090A]"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <span className="font-display text-sm font-bold tracking-[-0.02em] text-[#0B090A]">
                              ₹{item.price * item.quantity}
                            </span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#D3D3D3] bg-[#FFFFFF] p-5 sm:px-6">
                <div className="space-y-2 text-sm">
                  <div className="flex items-center justify-between text-[#6B6B6B]">
                    <span>Prepaid Shipping</span>
                    <span className="text-xs font-semibold text-emerald-700">
                      Free
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-medium text-[#0B090A]">Subtotal</span>
                    <span className="font-display text-xl font-bold tracking-[-0.03em] text-[#0B090A]">
                      ₹{subtotal}
                    </span>
                  </div>
                </div>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onCheckout}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#161A1D] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#BA181B]"
                >
                  Proceed to Prepaid Checkout
                  <ArrowRight className="h-4 w-4" />
                </motion.button>

                <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#6B6B6B]">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#BA181B]" />
                  UPI / Prepaid Only • No COD
                </p>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
