import { motion } from 'framer-motion';
import { ArrowUpRight, Link2, Percent, TrendingUp } from 'lucide-react';

export function AffiliateBanner() {
  return (
    <section id="affiliate" className="relative bg-[#F5F3F4] pb-20 pt-6 sm:pb-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl border border-[#D3D3D3] bg-[#FFFFFF] p-7 shadow-card-side sm:p-10 lg:p-14"
        >
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#BA181B] via-[#E5383B] to-[#660708]"
          />

          <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A4161A]">
                NewarPrime Creator Affiliate Program
              </p>

              <h2 className="font-display mt-3 text-2xl font-bold tracking-[-0.03em] text-[#0B090A] sm:text-4xl">
                Earn up to{' '}
                <span className="text-[#BA181B]">10% Commission</span> by
                promoting Prime Store drops
              </h2>

              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#6B6B6B] sm:text-base">
                Share your unique NewarPrime referral link and earn instant
                prepaid order payouts whenever your audience shops our 220 GSM
                oversized drops.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="flex items-center gap-2.5 rounded-xl border border-[#D3D3D3] bg-[#F5F3F4] px-3.5 py-2.5">
                  <Percent className="h-4 w-4 shrink-0 text-[#BA181B]" />
                  <span className="text-xs font-medium text-[#161A1D]">
                    Up to 10% Per Order
                  </span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-[#D3D3D3] bg-[#F5F3F4] px-3.5 py-2.5">
                  <Link2 className="h-4 w-4 shrink-0 text-[#BA181B]" />
                  <span className="text-xs font-medium text-[#161A1D]">
                    Automatic ?ref= Tracking
                  </span>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-[#D3D3D3] bg-[#F5F3F4] px-3.5 py-2.5">
                  <TrendingUp className="h-4 w-4 shrink-0 text-[#BA181B]" />
                  <span className="text-xs font-medium text-[#161A1D]">
                    Zero COD Returns
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-start gap-4 rounded-2xl border border-[#D3D3D3] bg-[#F5F3F4] p-6 lg:col-span-4 lg:items-stretch">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A4161A]">
                  Partner Portal
                </p>
                <p className="font-display mt-1 text-lg font-bold tracking-[-0.03em] text-[#0B090A]">
                  Join via NewarPrime
                </p>
                <p className="mt-1 text-xs text-[#6B6B6B]">
                  Claim your referral code and monitor live conversions.
                </p>
              </div>

              <motion.a
                href="https://newarprime.in"
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ scale: 1.02, y: -1 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#161A1D] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors duration-200 hover:bg-[#BA181B]"
              >
                Join Affiliate Program
                <ArrowUpRight className="h-4 w-4" />
              </motion.a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
