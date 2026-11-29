const MARQUEE_ITEMS = [
  'LIMITED STREETWEAR DROPS',
  'BUILT FOR EVERYDAY WEAR',
  'OVERSIZED FIT',
  'FAST PAN-INDIA DELIVERY',
  'PRIME STORE',
];

function MarqueeTrack() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="flex shrink-0 items-center">
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          <span className="whitespace-nowrap px-6 text-sm font-bold tracking-[0.18em] text-white">
            {item}
          </span>
          <span className="text-lg font-black text-[#BA181B]">•</span>
        </span>
      ))}
    </div>
  );
}

export function BrandMarquee() {
  return (
    <div className="marquee-wrapper relative select-none overflow-hidden bg-[#0B090A] py-4">
      {/* Left fade */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-[#0B090A] to-transparent" />
      {/* Right fade */}
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-[#0B090A] to-transparent" />

      <div className="animate-prime-marquee">
        <MarqueeTrack />
        <MarqueeTrack />
      </div>
    </div>
  );
}
