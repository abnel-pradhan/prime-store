import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Heart,
  LogOut,
  MapPin,
  Package,
  Percent,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductsContext';
import { supabase } from '../lib/supabaseClient';
import type { Product, TeeSize } from '../types/store';
import { ADMIN_EMAIL } from './AdminPanel';

interface ProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, size: TeeSize, quantity?: number) => void;
  onOpenAffiliate: () => void;
  onOpenAdmin?: () => void;
}

type Tab = 'profile' | 'wishlist' | 'orders';
type AuthMode = 'signin' | 'signup' | 'forgot' | 'reset';

interface OrderItem {
  productId?: string;
  name: string;
  size: string;
  quantity: number;
  price: number;
}

interface DetailedOrder {
  id: string;
  order_code?: string;
  created_at: string;
  order_status?: string;
  status?: string;
  payment_status?: string;
  payment_method?: string;
  total_amount?: number;
  total?: number;
  shipping_address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  courier_name?: string | null;
  awb_tracking_id?: string | null;
  tracking_number?: string | null;
  items?: OrderItem[];
}

const TRACK_STEPS = [
  { key: 'placed', label: 'Placed' },
  { key: 'packed', label: 'Packed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
] as const;

function getStepIndex(status?: string): number {
  const normalized = (status || 'placed').toLowerCase();
  if (normalized === 'confirmed' || normalized === 'placed') return 0;
  const idx = TRACK_STEPS.findIndex((s) => s.key === normalized);
  return idx === -1 ? 0 : idx;
}

function getProductImage(products: Product[], item?: OrderItem): string | null {
  if (!item) return null;
  const match = products.find(
    (p) => p.id === item.productId || p.name === item.name
  );
  return match?.image ?? null;
}

export function ProfileDrawer({
  isOpen,
  onClose,
  onAddToCart,
  onOpenAffiliate: _onOpenAffiliate,
  onOpenAdmin,
}: ProfileDrawerProps) {
  const {
    user,
    wishlist,
    pastOrders,
    affiliateTier,
    commissionRate,
    partnerStatus,
    toggleWishlist,
    signOut,
  } = useAuth();
  const { products } = useProducts();
  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [selectedOrder, setSelectedOrder] = useState<DetailedOrder | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>('signin');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authMessage, setAuthMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Listen for PASSWORD_RECOVERY event and switch to reset mode
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setAuthMode('reset');
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  if (!isOpen) return null;

  const wishlistedProducts = products.filter((p) => wishlist.includes(p.id));
  const orders = (pastOrders || []) as unknown as DetailedOrder[];

  const clearAuth = () => {
    setAuthError('');
    setAuthMessage('');
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearAuth();
    setSubmitting(true);

    try {
      if (authMode === 'signup') {
        if (!/^[6-9]\d{9}$/.test(phone.trim())) {
          setAuthError('Please enter a valid 10-digit Indian mobile number.');
          setSubmitting(false);
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              full_name: fullName.trim(),
              phone: phone.trim(),
            },
          },
        });
        if (error) throw error;

        // Supabase returns an empty identities array when the email is already registered
        if (
          data.user &&
          data.user.identities &&
          data.user.identities.length === 0
        ) {
          setAuthError(
            'An account with this email already exists. Please sign in instead.'
          );
          return;
        }

        setAuthMessage(
          'Verification link sent! Please check your email and verify your account before signing in.'
        );
      } else if (authMode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
      } else if (authMode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo: window.location.origin }
        );
        if (error) throw error;
        setAuthMessage(
          'Password reset link sent! Check your inbox and click the link to reset your password.'
        );
      } else if (authMode === 'reset') {
        if (newPassword.length < 6) {
          setAuthError('Password must be at least 6 characters.');
          setSubmitting(false);
          return;
        }
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
        setAuthMessage('Password updated successfully! You are now signed in.');
        setNewPassword('');
        setTimeout(() => {
          setAuthMode('signin');
          clearAuth();
        }, 2000);
      }
    } catch (err: unknown) {
      setAuthError(
        err instanceof Error ? err.message : 'Authentication failed.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Determine header label
  const headerLabel = () => {
    if (user && authMode !== 'reset') return 'Your Account';
    if (authMode === 'signup') return 'Create Account';
    if (authMode === 'forgot') return 'Reset Password';
    if (authMode === 'reset') return 'Set New Password';
    return 'Sign In';
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm">
      <div className="flex h-full w-full max-w-md flex-col bg-[#F5F3F4] text-[#0B090A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-5">
          <h2 className="font-serif text-2xl tracking-tight">
            {headerLabel()}
          </h2>
          <button
            type="button"
            onClick={() => {
              setSelectedOrder(null);
              onClose();
            }}
            aria-label="Close account drawer"
            className="rounded-full p-2 transition hover:bg-black/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body: show auth forms when user is not signed in, OR when in reset mode */}
        {(!user || authMode === 'reset') ? (
          <form
            onSubmit={handleAuthSubmit}
            className="flex flex-1 flex-col gap-4 overflow-y-auto p-6"
          >
            {authMode !== 'reset' && (
              <p className="text-sm text-black/65">
                Sign in with your NewarPrime / Prime Store account to sync your
                wishlist and track past orders.
              </p>
            )}

            {/* SIGNUP extra fields */}
            {authMode === 'signup' && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-black/60">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your Name"
                    className="w-full rounded-lg border border-black/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-black/60">
                    Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit Mobile Number"
                    className="w-full rounded-lg border border-black/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                  />
                </div>
              </>
            )}

            {/* RESET MODE — only new password */}
            {authMode === 'reset' ? (
              <div>
                <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-black/60">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full rounded-lg border border-black/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                />
              </div>
            ) : (
              <>
                {/* Email — shown for signin / signup / forgot */}
                <div>
                  <label className="mb-1 block text-xs font-medium uppercase tracking-wider text-black/60">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-black/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                  />
                </div>

                {/* Password — only for signin / signup */}
                {(authMode === 'signin' || authMode === 'signup') && (
                  <div>
                    <div className="mb-1 flex items-center justify-between">
                      <label className="text-xs font-medium uppercase tracking-wider text-black/60">
                        Password
                      </label>
                      {authMode === 'signin' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('forgot');
                            clearAuth();
                          }}
                          className="text-[11px] font-medium text-[#BA181B] hover:underline underline-offset-2"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full rounded-lg border border-black/15 bg-white px-4 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                    />
                  </div>
                )}
              </>
            )}

            {authError && (
              <p className="rounded-lg bg-[#BA181B]/10 px-3 py-2 text-xs font-medium text-[#BA181B]">
                {authError}
              </p>
            )}
            {authMessage && (
              <p className="rounded-lg bg-emerald-600/10 px-3 py-2 text-xs font-medium text-emerald-700">
                {authMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-2 w-full rounded-full bg-[#0B090A] py-3 text-sm font-semibold text-white transition hover:bg-[#BA181B] disabled:opacity-50"
            >
              {submitting
                ? 'Please wait...'
                : authMode === 'signup'
                  ? 'Create Account'
                  : authMode === 'forgot'
                    ? 'Send Reset Link'
                    : authMode === 'reset'
                      ? 'Update Password'
                      : 'Sign In'}
            </button>

            {/* Toggle links */}
            {authMode === 'signin' && (
              <button
                type="button"
                onClick={() => { setAuthMode('signup'); clearAuth(); }}
                className="mt-2 text-center text-xs font-medium text-black/70 underline-offset-4 hover:underline"
              >
                Don&apos;t have an account? Create one
              </button>
            )}
            {authMode === 'signup' && (
              <button
                type="button"
                onClick={() => { setAuthMode('signin'); clearAuth(); }}
                className="mt-2 text-center text-xs font-medium text-black/70 underline-offset-4 hover:underline"
              >
                Already have an account? Sign in
              </button>
            )}
            {(authMode === 'forgot') && (
              <button
                type="button"
                onClick={() => { setAuthMode('signin'); clearAuth(); }}
                className="mt-2 text-center text-xs font-medium text-black/70 underline-offset-4 hover:underline"
              >
                ← Back to Sign In
              </button>
            )}
          </form>
        ) : (
          <>
            {/* Navigation Tabs */}
            <div className="grid grid-cols-3 border-b border-black/10 text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('profile');
                  setSelectedOrder(null);
                }}
                className={`flex items-center justify-center gap-1.5 py-3.5 transition ${
                  activeTab === 'profile'
                    ? 'border-b-2 border-[#BA181B] text-[#0B090A]'
                    : 'text-black/50 hover:text-black'
                }`}
              >
                <User className="h-3.5 w-3.5" /> Profile
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('wishlist');
                  setSelectedOrder(null);
                }}
                className={`flex items-center justify-center gap-1.5 py-3.5 transition ${
                  activeTab === 'wishlist'
                    ? 'border-b-2 border-[#BA181B] text-[#0B090A]'
                    : 'text-black/50 hover:text-black'
                }`}
              >
                <Heart className="h-3.5 w-3.5" /> Wishlist ({wishlist.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('orders');
                  setSelectedOrder(null);
                }}
                className={`flex items-center justify-center gap-1.5 py-3.5 transition ${
                  activeTab === 'orders'
                    ? 'border-b-2 border-[#BA181B] text-[#0B090A]'
                    : 'text-black/50 hover:text-black'
                }`}
              >
                <Package className="h-3.5 w-3.5" /> Orders ({orders.length})
              </button>
            </div>

            {/* Tab Content */}
            <div className="flex-1 overflow-y-auto p-6">
              {activeTab === 'profile' && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-black/10 bg-white p-4">
                    <p className="text-xs uppercase tracking-wider text-black/50">
                      Signed in as
                    </p>
                    <p className="mt-1 text-base font-semibold">
                      {user.user_metadata?.full_name || 'Prime Store Member'}
                    </p>
                    <p className="text-sm text-black/65">{user.email}</p>
                    {user.user_metadata?.phone && (
                      <p className="mt-0.5 text-xs text-black/55">
                        +91 {user.user_metadata.phone}
                      </p>
                    )}
                    {commissionRate > 0 ? (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#BA181B]/25 bg-[#BA181B]/10 px-3 py-1 text-[11px] font-semibold text-[#BA181B]">
                        <span>
                          {affiliateTier} • {commissionRate}% Store Commission
                        </span>
                      </div>
                    ) : partnerStatus === 'pending' ? (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-black/15 bg-black/5 px-3 py-1 text-[11px] font-semibold text-black/65">
                        <span>Verification Pending • 0% Commission</span>
                      </div>
                    ) : (
                      <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-black/10 bg-black/[0.03] px-3 py-1 text-[11px] font-medium text-black/60">
                        <span>Trial Expired • 0% Commission</span>
                      </div>
                    )}
                  </div>

                  {/* Affiliate promo card — dynamic by approved NewarPrime tier */}
                  {!(
                    partnerStatus === 'approved' &&
                    affiliateTier === 'Pro Partner'
                  ) && (
                    <a
                      href={
                        partnerStatus === 'approved' &&
                        affiliateTier === 'Starter Partner'
                          ? 'https://newarprime.in/register?plan=pro'
                          : 'https://newarprime.in/#pricing'
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full items-center gap-3 rounded-xl border border-[#BA181B]/20 bg-[#BA181B]/5 p-4 text-left transition hover:border-[#BA181B]/40 hover:bg-[#BA181B]/10"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#BA181B]/15">
                        <Percent className="h-4 w-4 text-[#BA181B]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#BA181B]">
                          {partnerStatus === 'approved' &&
                          affiliateTier === 'Starter Partner'
                            ? 'Upgrade to Pro'
                            : 'Upgrade Account'}
                        </p>
                        <p className="truncate text-sm font-semibold text-[#0B090A]">
                          {partnerStatus === 'approved' &&
                          affiliateTier === 'Starter Partner'
                            ? 'Get up to 6% Store Commission'
                            : 'Unlock 3% to 6% Commission'}
                        </p>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#BA181B]" />
                    </a>
                  )}

                  {/* Admin Panel Button — strictly for abnelpradhan7@gmail.com */}
                  {user.email === ADMIN_EMAIL && onOpenAdmin && (
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#0B090A] bg-[#0B090A] py-3 text-sm font-semibold text-white transition hover:bg-[#BA181B] hover:border-[#BA181B]"
                    >
                      <ShieldCheck className="h-4 w-4" /> Open Admin Panel
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={signOut}
                    className="flex w-full items-center justify-center gap-2 rounded-full border border-black/15 bg-white py-3 text-sm font-semibold text-[#BA181B] transition hover:bg-[#BA181B] hover:text-white"
                  >
                    <LogOut className="h-4 w-4" /> Sign Out
                  </button>
                </div>
              )}

              {activeTab === 'wishlist' && (
                <div className="space-y-4">
                  {wishlistedProducts.length === 0 ? (
                    <p className="py-12 text-center text-sm text-black/55">
                      Your wishlist is empty. Tap the heart icon on any drop to
                      save it here.
                    </p>
                  ) : (
                    wishlistedProducts.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-4 rounded-xl border border-black/10 bg-white p-3"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-16 w-16 rounded-lg bg-[#0B090A] object-contain p-1.5"
                        />
                        <div className="flex-1">
                          <h4 className="text-sm font-semibold">{item.name}</h4>
                          <p className="text-xs font-medium text-black/65">
                            ₹{item.price}
                          </p>
                          <div className="mt-2 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => onAddToCart(item, 'L', 1)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#0B090A] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#BA181B]"
                            >
                              <ShoppingBag className="h-3 w-3" /> Move to Cart
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleWishlist(item.id)}
                              className="text-[11px] font-medium text-black/50 hover:text-[#BA181B]"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === 'orders' && (
                <>
                  {selectedOrder ? (
                    /* Flipkart-Style Order Detail View */
                    <div className="space-y-4">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(null)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-black/65 transition hover:text-[#0B090A]"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" /> Back to Orders
                      </button>

                      {/* Header & 4-Step Live Tracker */}
                      <div className="rounded-xl border border-black/10 bg-white p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-[#0B090A]">
                              {selectedOrder.order_code ||
                                `Order #${selectedOrder.id.slice(0, 8).toUpperCase()}`}
                            </p>
                            <p className="mt-0.5 text-[11px] text-black/50">
                              Placed on{' '}
                              {new Date(
                                selectedOrder.created_at
                              ).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </p>
                          </div>
                          <span className="rounded-full bg-emerald-600/10 px-2.5 py-0.5 text-[11px] font-semibold capitalize text-emerald-700">
                            {selectedOrder.payment_status || 'Paid'}
                          </span>
                        </div>

                        <div className="mt-5 grid grid-cols-4 gap-1">
                          {TRACK_STEPS.map((step, idx) => {
                            const activeStep = getStepIndex(
                              selectedOrder.status || selectedOrder.order_status
                            );
                            const isCompleted = idx <= activeStep;
                            return (
                              <div
                                key={step.key}
                                className="flex flex-col items-center"
                              >
                                <div
                                  className={`flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${
                                    isCompleted
                                      ? 'bg-[#BA181B] text-white'
                                      : 'bg-black/10 text-black/40'
                                  }`}
                                >
                                  {isCompleted ? (
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                  ) : (
                                    idx + 1
                                  )}
                                </div>
                                <span
                                  className={`mt-1 text-[10px] font-semibold ${
                                    isCompleted
                                      ? 'text-[#0B090A]'
                                      : 'text-black/40'
                                  }`}
                                >
                                  {step.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Ordered Items with Images */}
                      <div className="rounded-xl border border-black/10 bg-white p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-black/50">
                          Items Ordered
                        </p>
                        <div className="mt-3 space-y-3">
                          {(selectedOrder.items || []).map((item, idx) => {
                            const img = getProductImage(products, item);
                            return (
                              <div
                                key={`${item.name}-${idx}`}
                                className="flex items-center gap-3"
                              >
                                {img ? (
                                  <img
                                    src={img}
                                    alt={item.name}
                                    className="h-14 w-14 shrink-0 rounded-lg bg-[#0B090A] object-contain p-1"
                                  />
                                ) : (
                                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-black/5">
                                    <Package className="h-5 w-5 text-black/40" />
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-sm font-semibold">
                                    {item.name}
                                  </p>
                                  <p className="text-xs text-black/55">
                                    Size {item.size} × {item.quantity}
                                  </p>
                                </div>
                                <span className="text-sm font-semibold">
                                  ₹{item.price * item.quantity}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        <div className="mt-3 flex justify-between border-t border-black/10 pt-3 text-sm font-bold">
                          <span>Total Paid</span>
                          <span>
                            ₹
                            {selectedOrder.total_amount ??
                              selectedOrder.total ??
                              0}
                          </span>
                        </div>
                      </div>

                      {/* Delivery Address & Courier */}
                      <div className="space-y-3 rounded-xl border border-black/10 bg-white p-4 text-xs">
                        {selectedOrder.shipping_address && (
                          <div>
                            <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-black/50">
                              <MapPin className="h-3.5 w-3.5 text-[#BA181B]" />
                              Delivery Address
                            </p>
                            <p className="mt-1 leading-relaxed text-[#0B090A]">
                              {selectedOrder.shipping_address}
                              {selectedOrder.city
                                ? `, ${selectedOrder.city}`
                                : ''}
                              {selectedOrder.state
                                ? `, ${selectedOrder.state}`
                                : ''}
                              {selectedOrder.pincode
                                ? ` - ${selectedOrder.pincode}`
                                : ''}
                            </p>
                          </div>
                        )}

                        <div className="border-t border-black/10 pt-3">
                          <p className="flex items-center gap-1.5 font-semibold uppercase tracking-wider text-black/50">
                            <Truck className="h-3.5 w-3.5 text-[#BA181B]" />
                            Shipment Status
                          </p>
                          {(() => {
                            const trackingId =
                              selectedOrder.tracking_number ||
                              selectedOrder.awb_tracking_id;
                            return trackingId ? (
                              <div className="mt-2 space-y-2">
                                <p className="text-[#0B090A]">
                                  {selectedOrder.courier_name || 'Courier'} • Tracking / AWB:{' '}
                                  <span className="font-mono font-semibold">
                                    {trackingId}
                                  </span>
                                </p>
                                <a
                                  href={`https://ekartlogistics.com/shipmenttrack/${trackingId}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-black/15 py-2 font-semibold text-[#0B090A] hover:bg-black/5"
                                >
                                  Track Live on Ekart{' '}
                                  <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              </div>
                            ) : (
                              <p className="mt-1 text-black/60">
                                Your order is being packed. Live courier details
                                will appear here once dispatched.
                              </p>
                            );
                          })()}
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Orders List View with Product Thumbnails */
                    <div className="space-y-3">
                      {orders.length === 0 ? (
                        <p className="py-12 text-center text-sm text-black/55">
                          No past orders found for this account yet.
                        </p>
                      ) : (
                        orders.map((order) => {
                          const firstItem = order.items?.[0];
                          const extraCount = (order.items?.length ?? 1) - 1;
                          const thumb = getProductImage(products, firstItem);
                          const statusLabel =
                            order.status || order.order_status || 'Placed';

                          return (
                            <button
                              key={order.id}
                              type="button"
                              onClick={() => setSelectedOrder(order)}
                              className="flex w-full items-center gap-3.5 rounded-xl border border-black/10 bg-white p-3.5 text-left transition hover:border-black/30"
                            >
                              {thumb ? (
                                <img
                                  src={thumb}
                                  alt={firstItem?.name || 'Order item'}
                                  className="h-16 w-16 shrink-0 rounded-lg bg-[#0B090A] object-contain p-1.5"
                                />
                              ) : (
                                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-black/5">
                                  <Package className="h-6 w-6 text-black/40" />
                                </div>
                              )}

                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="rounded-full bg-[#BA181B]/10 px-2 py-0.5 text-[10px] font-semibold capitalize text-[#BA181B]">
                                    {statusLabel}
                                  </span>
                                  <span className="text-[11px] text-black/45">
                                    {new Date(
                                      order.created_at
                                    ).toLocaleDateString('en-IN', {
                                      day: 'numeric',
                                      month: 'short',
                                    })}
                                  </span>
                                </div>

                                <p className="mt-1 truncate text-sm font-semibold text-[#0B090A]">
                                  {firstItem?.name ||
                                    order.order_code ||
                                    `Order #${order.id.slice(0, 8).toUpperCase()}`}
                                  {extraCount > 0 && (
                                    <span className="font-normal text-black/55">
                                      {' '}
                                      +{extraCount} more
                                    </span>
                                  )}
                                </p>

                                <div className="mt-1 flex items-center justify-between text-xs text-black/60">
                                  <span>
                                    {order.order_code ||
                                      `#${order.id.slice(0, 8).toUpperCase()}`}
                                  </span>
                                  <span className="font-bold text-[#0B090A]">
                                    ₹{order.total_amount ?? order.total ?? 0}
                                  </span>
                                </div>
                              </div>

                              <ChevronRight className="h-4 w-4 shrink-0 text-black/35" />
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
