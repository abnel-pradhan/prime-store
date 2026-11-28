import { ArrowUpRight, ShieldCheck } from 'lucide-react';

interface FooterProps {
  onOpenTrackOrder: () => void;
}

export function Footer({ onOpenTrackOrder }: FooterProps) {
  return (
    <footer className="border-t border-[#D3D3D3] bg-[#F5F3F4]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="font-display text-base font-bold tracking-[-0.03em] text-[#0B090A]">
            Prime Store
          </p>
          <p className="mt-1 text-xs text-[#6B6B6B]">
            Official 220 GSM Combed Cotton Merch Store of NewarPrime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-[#6B6B6B]">
          <a href="#drops" className="transition-colors hover:text-[#BA181B]">
            Drops
          </a>
          <button
            type="button"
            onClick={onOpenTrackOrder}
            className="transition-colors hover:text-[#BA181B]"
          >
            Track Order
          </button>
          <a
            href="https://newarprime.in"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 transition-colors hover:text-[#BA181B]"
          >
            NewarPrime Affiliate
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#161A1D]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#BA181B]" />
            UPI / Prepaid Only
          </span>
        </div>
      </div>
    </footer>
  );
}
