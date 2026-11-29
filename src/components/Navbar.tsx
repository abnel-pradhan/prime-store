import { AnimatePresence, motion } from 'framer-motion';
import { Menu, ShoppingBag, User, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenProfile: () => void;
  onOpenTrackOrder: () => void;
  onOpenAffiliate: () => void;
}

export function Navbar({
  cartCount,
  onOpenCart,
  onOpenProfile,
  onOpenTrackOrder,
  onOpenAffiliate,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const prevCartCount = useRef(cartCount);
  const [cartBounce, setCartBounce] = useState(false);

  useEffect(() => {
    const prev = prevCartCount.current;
    prevCartCount.current = cartCount;
    if (cartCount > prev) {
      setCartBounce(true);
      const t = setTimeout(() => setCartBounce(false), 500);
      return () => clearTimeout(t);
    }
  }, [cartCount]);

  useEffect(() => {
    const updateScrollState = () => {
      const dropsEl = document.getElementById('drops');
      if (dropsEl) {
        const rect = dropsEl.getBoundingClientRect();
        setPastHero(rect.top <= 84);
      } else {
        setPastHero(window.scrollY > window.innerHeight * 0.78);
      }
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  const handleNavClick = (sectionId: string) => {
    setMobileOpen(false);
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
        pastHero
          ? 'border-b border-[#D3D3D3] bg-[#F5F3F4]/90 text-[#0B090A] backdrop-blur-md'
          : 'border-b border-transparent bg-transparent text-white'
      }`}
    >
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8">
        {/* Clean Left Brand Logo */}
        <a
          href="#top"
          className={`flex items-center gap-2.5 transition-colors focus:outline-none ${
            pastHero ? 'text-[#0B090A]' : 'text-white'
          }`}
        >
          <img
            src="/logo.png"
            alt="Prime Store"
            className="h-8 w-8 rounded-md object-contain"
          />
          <span className="font-display text-base font-bold tracking-[-0.03em] sm:text-lg">
            Prime Store
          </span>
        </a>

        {/* Centered 3 Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-9 md:absolute md:left-1/2 md:flex md:-translate-x-1/2"
        >
          <button
            type="button"
            onClick={() => handleNavClick('drops')}
            className={`text-sm font-medium transition-colors ${
              pastHero
                ? 'text-[#6B6B6B] hover:text-[#0B090A]'
                : 'text-white/80 hover:text-white'
            }`}
          >
            Drops
          </button>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onOpenAffiliate();
            }}
            className={`text-sm font-medium transition-colors ${
              pastHero
                ? 'text-[#6B6B6B] hover:text-[#0B090A]'
                : 'text-white/80 hover:text-white'
            }`}
          >
            Affiliates
          </button>
          <button
            type="button"
            onClick={onOpenTrackOrder}
            className={`text-sm font-medium transition-colors ${
              pastHero
                ? 'text-[#6B6B6B] hover:text-[#0B090A]'
                : 'text-white/80 hover:text-white'
            }`}
          >
            Track Order
          </button>
        </nav>

        {/* Right Profile, Cart & Mobile Menu Toggle */}
        <div className="flex items-center gap-2.5">
          <motion.button
            type="button"
            onClick={onOpenProfile}
            aria-label="Account and Profile"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-all ${
              pastHero
                ? 'border border-[#D3D3D3] bg-white text-[#0B090A] hover:border-[#BA181B] hover:text-[#BA181B]'
                : 'bg-white/12 text-white backdrop-blur-md ring-1 ring-white/20 hover:bg-white/20'
            }`}
          >
            <User className="h-[18px] w-[18px]" />
          </motion.button>

          <motion.button
            type="button"
            onClick={onOpenCart}
            aria-label={`Open cart (${cartCount} items)`}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
            className={`relative inline-flex h-10 w-10 items-center justify-center rounded-full transition-all ${
              pastHero
                ? 'border border-[#D3D3D3] bg-white text-[#0B090A] hover:border-[#BA181B] hover:text-[#BA181B]'
                : 'bg-white/12 text-white backdrop-blur-md ring-1 ring-white/20 hover:bg-white/20'
            }`}
          >
            <ShoppingBag className="h-[18px] w-[18px]" />
            <AnimatePresence mode="popLayout" initial={false}>
              {cartCount > 0 && (
                <motion.span
                  key={cartCount}
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={
                    cartBounce
                      ? { scale: [1, 1.35, 1], opacity: 1 }
                      : { scale: 1, opacity: 1 }
                  }
                  exit={{ scale: 0.6, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                  className={`absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full px-1 text-[11px] font-bold shadow-sm ${
                    pastHero
                      ? 'bg-[#BA181B] text-white'
                      : 'bg-white text-[#0B090A]'
                  }`}
                >
                  {cartCount}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full transition-colors md:hidden ${
              pastHero
                ? 'border border-[#D3D3D3] bg-white text-[#0B090A] hover:border-[#0B090A]'
                : 'bg-white/12 text-white backdrop-blur-md ring-1 ring-white/20 hover:bg-white/20'
            }`}
          >
            {mobileOpen ? (
              <X className="h-[18px] w-[18px]" />
            ) : (
              <Menu className="h-[18px] w-[18px]" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className={`overflow-hidden border-t backdrop-blur-xl md:hidden ${
              pastHero
                ? 'border-[#D3D3D3] bg-[#F5F3F4]/95 text-[#0B090A]'
                : 'border-white/15 bg-[#0B090A]/85 text-white'
            }`}
          >
            <div className="flex flex-col gap-1 px-5 py-4">
              <button
                type="button"
                onClick={() => handleNavClick('drops')}
                className={`rounded-xl px-3 py-2.5 text-left text-sm font-medium ${
                  pastHero ? 'hover:bg-white' : 'hover:bg-white/10'
                }`}
              >
                Drops
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAffiliate();
                }}
                className={`rounded-xl px-3 py-2.5 text-left text-sm font-medium ${
                  pastHero ? 'hover:bg-white' : 'hover:bg-white/10'
                }`}
              >
                Affiliates
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenTrackOrder();
                }}
                className={`rounded-xl px-3 py-2.5 text-left text-sm font-medium ${
                  pastHero ? 'hover:bg-white' : 'hover:bg-white/10'
                }`}
              >
                Track Order
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
