import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ADMIN_EMAIL, AdminPanel } from './components/AdminPanel';
import { AffiliateModal } from './components/AffiliateModal';
import { BrandMarquee } from './components/BrandMarquee';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { FeaturedDropsCarousel } from './components/FeaturedDropsCarousel';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { PrimeStandard } from './components/PrimeStandard';
import { ProductModal } from './components/ProductModal';
import { ProfileDrawer } from './components/ProfileDrawer';
import { ShopTheLook } from './components/ShopTheLook';
import { TrackOrderModal } from './components/TrackOrderModal';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProductsProvider, useProducts } from './context/ProductsContext';
import { useReferral } from './hooks/useReferral';
import { supabase } from './lib/supabaseClient';
import type { CartItem, OrderRecord, Product, TeeSize } from './types/store';

const CART_STORAGE_KEY = 'prime_store_cart';
const ORDERS_STORAGE_KEY = 'prime_store_orders';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function AppContent() {
  const { user } = useAuth();
  const { products } = useProducts();
  const { referralCode, justCaptured } = useReferral();
  const deepLinkHandledRef = useRef(false);

  const [cart, setCart] = useState<CartItem[]>(() =>
    readStoredJson<CartItem[]>(CART_STORAGE_KEY, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStoredJson<OrderRecord[]>(ORDERS_STORAGE_KEY, [])
  );

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isTrackOpen, setIsTrackOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isAffiliateOpen, setIsAffiliateOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [pendingCheckout, setPendingCheckout] = useState(false);
  const [trackOrderId, setTrackOrderId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [wishlistToast, setWishlistToast] = useState<string | null>(null);

  // Capture ?ref=<uuid> into np_store_ref with 7-day expiry
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const rawRef = params.get('ref')?.trim();
      if (rawRef) {
        localStorage.setItem(
          'np_store_ref',
          JSON.stringify({
            refId: rawRef,
            expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
          })
        );
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Deep-link ?product=<id> -> auto-open ProductModal once products are loaded
  useEffect(() => {
    if (deepLinkHandledRef.current || products.length === 0) return;
    try {
      const params = new URLSearchParams(window.location.search);
      const productId = params.get('product')?.trim();
      if (productId) {
        const match = products.find((p) => p.id === productId);
        if (match) {
          setActiveProduct(match);
        }
      }
      deepLinkHandledRef.current = true;
    } catch {
      deepLinkHandledRef.current = true;
    }
  }, [products]);

  // Support opening Admin Panel via #admin hash when signed in as admin
  useEffect(() => {
    const checkAdminHash = () => {
      if (window.location.hash === '#admin' && user?.email === ADMIN_EMAIL) {
        setIsAdminOpen(true);
      }
    };
    checkAdminHash();
    window.addEventListener('hashchange', checkAdminHash);
    return () => window.removeEventListener('hashchange', checkAdminHash);
  }, [user]);

  // Listen for PASSWORD_RECOVERY event and auto-open profile drawer in reset mode
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setIsProfileOpen(true);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  // Auto-open Checkout right after the user signs in
  useEffect(() => {
    if (user && pendingCheckout) {
      setPendingCheckout(false);
      setIsProfileOpen(false);
      setIsCheckoutOpen(true);
    }
  }, [user, pendingCheckout]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    if (justCaptured && referralCode) {
      setToastMessage(`Referral ${referralCode} saved for checkout`);
    }
  }, [justCaptured, referralCode]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    let timer: number | undefined;
    const onWishlistToast = (e: Event) => {
      const msg = (e as CustomEvent<string>).detail;
      setWishlistToast(msg);
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => setWishlistToast(null), 1800);
    };
    window.addEventListener('prime-wishlist-toast', onWishlistToast);
    return () => {
      window.removeEventListener('prime-wishlist-toast', onWishlistToast);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const handleAddToCart = useCallback(
    (product: Product, size: TeeSize, quantity = 1) => {
      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.productId === product.id && item.size === size
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
          };
          return updated;
        }
        return [
          ...prev,
          {
            productId: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            size,
            quantity,
            colorway: product.colorway,
          },
        ];
      });
      setToastMessage(`Added ${product.name} (${size}) to bag`);
    },
    []
  );

  const handleUpdateQuantity = useCallback(
    (productId: string, size: TeeSize, delta: number) => {
      setCart((prev) =>
        prev
          .map((item) =>
            item.productId === productId && item.size === size
              ? { ...item, quantity: item.quantity + delta }
              : item
          )
          .filter((item) => item.quantity > 0)
      );
    },
    []
  );

  const handleRemoveItem = useCallback((productId: string, size: TeeSize) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.size === size)
      )
    );
  }, []);

  const handleStartCheckout = useCallback(() => {
    setIsCartOpen(false);

    if (!user) {
      setPendingCheckout(true);
      setIsProfileOpen(true);
      setToastMessage('Please sign in to complete your order');
      return;
    }

    setIsCheckoutOpen(true);
  }, [user]);

  const handleOrderConfirmed = useCallback((order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-[#F5F3F4] text-[#0B090A]">
      <Navbar
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenTrackOrder={() => {
          setTrackOrderId(null);
          setIsTrackOpen(true);
        }}
        onOpenAffiliate={() => setIsAffiliateOpen(true)}
      />

      <main>
        <Hero
          onAddToCart={handleAddToCart}
          onQuickViewProduct={(product) => setActiveProduct(product)}
        />

        <BrandMarquee />

        <ShopTheLook onQuickView={(product) => setActiveProduct(product)} />

        <FeaturedDropsCarousel
          onQuickView={(prod) => setActiveProduct(prod)}
          onQuickAdd={(prod) => {
            handleAddToCart(prod, 'L', 1);
            setIsCartOpen(true);
          }}
        />

        <PrimeStandard />
      </main>

      <Footer
        onOpenTrackOrder={() => {
          setTrackOrderId(null);
          setIsTrackOpen(true);
        }}
      />

      <ProductModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        subtotal={subtotal}
        referralCode={referralCode}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={handleStartCheckout}
      />

      {isProfileOpen && (
        <ProfileDrawer
          isOpen={isProfileOpen}
          onClose={() => {
            setIsProfileOpen(false);
            setPendingCheckout(false);
          }}
          onAddToCart={handleAddToCart}
          onOpenAffiliate={() => setIsAffiliateOpen(true)}
          onOpenAdmin={() => {
            setIsProfileOpen(false);
            setIsAdminOpen(true);
          }}
        />
      )}

      <CheckoutModal
        isOpen={isCheckoutOpen}
        items={cart}
        subtotal={subtotal}
        referralCode={referralCode}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderConfirmed={handleOrderConfirmed}
        onTrackOrder={(orderId) => {
          setTrackOrderId(orderId);
          setIsTrackOpen(true);
        }}
      />

      <TrackOrderModal
        isOpen={isTrackOpen}
        initialOrderId={trackOrderId}
        onClose={() => setIsTrackOpen(false)}
      />

      <AffiliateModal
        isOpen={isAffiliateOpen}
        onClose={() => setIsAffiliateOpen(false)}
      />

      <AdminPanel
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
      />

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            className="fixed bottom-44 left-5 right-5 z-50 flex items-center gap-2.5 rounded-full border border-[#D3D3D3] bg-[#FFFFFF]/95 px-4 py-2.5 text-xs font-semibold text-[#0B090A] shadow-lg backdrop-blur-md sm:bottom-auto sm:left-auto sm:right-8 sm:top-24 sm:max-w-sm"
          >
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#BA181B]" />
            <span className="truncate">{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {wishlistToast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 420, damping: 26 }}
            className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#0B090A]/92 px-5 py-2.5 text-xs font-semibold text-white shadow-xl backdrop-blur-md"
          >
            <span>{wishlistToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <ProductsProvider>
        <AppContent />
      </ProductsProvider>
    </AuthProvider>
  );
}

export default App;
