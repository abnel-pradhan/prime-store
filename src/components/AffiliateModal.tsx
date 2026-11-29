import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Link2, Percent, TrendingUp, X } from 'lucide-react';

interface AffiliateModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AffiliateModal({ isOpen, onClose }: AffiliateModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B090A]/60 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#D3D3D3] bg-white shadow-2xl"
          >
            {/* Top crimson accent bar */}
            <div className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#BA181B] via-[#E5383B] to-[#660708]" />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close affiliate modal"
              className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#D3D3D3] bg-[#F5F3F4] text-[#6B6B6B] transition-colors hover:border-[#BA181B] hover:text-[#BA181B]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="p-7 sm:p-10 pt-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A4161A]">
                NewarPrime Creator Affiliate Program
              </p>

              <h2 className="font-display mt-3 text-2xl font-bold tracking-[-0.02em] text-[#0B090A] sm:text-3xl">
                Earn up to{' '}
                <span className="text-[#BA181B]">10% Commission</span>
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6B6B6B]">
                Share your unique NewarPrime referral link and earn instant prepaid
                order payouts whenever your audience shops our 240 GSM oversized drops.
              </p>

              {/* Feature pills */}
              <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="flex items-center gap-2 rounded-xl border border-[#D3D3D3] bg-[#F5F3F4] px-3 py-2.5">
                  <Percent className="h-4 w-4 shrink-0 text-[#BA181B]" />
                  <span className="text-xs font-medium text-[#161A1D]">Up to 10% Per Order</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-[#D3D3D3] bg-[#F5F3F4] px-3 py-2.5">
                  <Link2 className="h-4 w-4 shrink-0 text-[#BA181B]" />
                  <span className="text-xs font-medium text-[#161A1D]">?ref= Auto Tracking</span>
                </div>
                <div className="flex items-center gap-2 rounded-xl border border-[#D3D3D3] bg-[#F5F3F4] px-3 py-2.5">
                  <TrendingUp className="h-4 w-4 shrink-0 text-[#BA181B]" />
                  <span className="text-xs font-medium text-[#161A1D]">Zero COD Returns</span>
                </div>
              </div>

              {/* CTA */}
              <div className="mt-6 rounded-2xl border border-[#D3D3D3] bg-[#F5F3F4] p-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A4161A]">
                  Partner Portal
                </p>
                <p className="font-display mt-1 text-base font-bold tracking-[-0.02em] text-[#0B090A]">
                  Join via NewarPrime
                </p>
                <p className="mt-1 text-xs text-[#6B6B6B]">
                  Claim your referral code and monitor live conversions on the NewarPrime dashboard.
                </p>
                <motion.a
                  href="https://newarprime.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.02, y: -1 }}
                  whileTap={{ scale: 0.98 }}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#161A1D] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#BA181B]"
                >
                  Join Affiliate Program
                  <ArrowUpRight className="h-4 w-4" />
                </motion.a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
