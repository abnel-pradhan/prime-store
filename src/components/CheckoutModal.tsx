import {
  Check,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductsContext';
import { lookupIndianPincode } from '../lib/pincodeLookup';
import { supabase } from '../lib/supabaseClient';
import type { CartItem, OrderRecord } from '../types/store';

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, callback: (res: unknown) => void) => void;
    };
  }
}

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  subtotal: number;
  referralCode: string | null;
  onClose: () => void;
  onOrderConfirmed: (order: OrderRecord) => void;
  onTrackOrder: (orderId: string) => void;
}

interface SavedAddress {
  phone: string;
  pincode: string;
  area: string;
  landmark: string;
  city: string;
  stateName: string;
}

const SAVED_ADDRESS_KEY = 'prime_store_saved_address';

export function CheckoutModal({
  isOpen,
  items,
  subtotal,
  referralCode,
  onClose,
  onOrderConfirmed,
  onTrackOrder,
}: CheckoutModalProps) {
  const { user, refreshOrders } = useAuth();
  const { refreshProducts } = useProducts();

  // Customer info
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  // Separate address fields
  const [pincode, setPincode] = useState('');
  const [area, setArea] = useState('');
  const [areas, setAreas] = useState<string[]>([]);
  const [landmark, setLandmark] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [saveAddress, setSaveAddress] = useState(true);

  // Custom dropdown states
  const [isAreaOpen, setIsAreaOpen] = useState(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  // Pincode lookup status
  const [pinLoading, setPinLoading] = useState(false);
  const [pinError, setPinError] = useState('');

  // Payment & submission (Razorpay only; COD disabled for initial drops)
  const [paymentMethod, setPaymentMethod] = useState<'RAZORPAY'>('RAZORPAY');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  const shippingFee = 0;
  const total = subtotal + shippingFee;

  // Pre-fill contact info + saved address when modal opens
  useEffect(() => {
    if (!isOpen) return;

    if (user) {
      if (!fullName && user.user_metadata?.full_name) {
        setFullName(user.user_metadata.full_name);
      }
      if (!email && user.email) {
        setEmail(user.email);
      }
      if (!phone && user.user_metadata?.phone) {
        setPhone(user.user_metadata.phone);
      }
    }

    let saved: SavedAddress | null =
      (user?.user_metadata?.saved_address as SavedAddress | undefined) ?? null;

    if (!saved) {
      try {
        const raw = localStorage.getItem(SAVED_ADDRESS_KEY);
        if (raw) saved = JSON.parse(raw) as SavedAddress;
      } catch {
        saved = null;
      }
    }

    if (saved) {
      if (!phone && saved.phone) setPhone(saved.phone);
      if (!pincode && saved.pincode) setPincode(saved.pincode);
      if (!area && saved.area) setArea(saved.area);
      if (!landmark && saved.landmark) setLandmark(saved.landmark);
      if (!city && saved.city) setCity(saved.city);
      if (!stateName && saved.stateName) setStateName(saved.stateName);
    }
  }, [isOpen, user]);

  // Auto-fill Area, City, and State when 6-digit pincode is entered
  useEffect(() => {
    if (pincode.length !== 6) {
      setAreas([]);
      setPinError('');
      setIsAreaOpen(false);
      return;
    }

    let cancelled = false;
    setPinLoading(true);
    setPinError('');

    lookupIndianPincode(pincode)
      .then((res) => {
        if (cancelled) return;
        if (!res) {
          setPinError('Invalid pincode. Please check and try again.');
          setCity('');
          setStateName('');
          setAreas([]);
          setArea('');
        } else {
          setCity(res.city);
          setStateName(res.state);
          setAreas(res.areas);
          setArea((prev) =>
            prev && res.areas.includes(prev) ? prev : res.areas[0] || ''
          );
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPinError('Could not auto-fetch pincode. Enter details manually.');
        }
      })
      .finally(() => {
        if (!cancelled) setPinLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pincode]);

  if (!isOpen) return null;

  const handleClose = () => {
    setConfirmedOrderId(null);
    setIsAreaOpen(false);
    setIsPaymentOpen(false);
    onClose();
  };

  const finalizeOrder = async (paymentId: string) => {
    const orderId = `PS-${Date.now().toString().slice(-6)}`;
    const fullFormattedAddress = `${landmark.trim()}, ${area.trim()}, ${city.trim()}, ${stateName.trim()} - ${pincode.trim()}`;

    if (saveAddress) {
      const addressPayload: SavedAddress = {
        phone: phone.trim(),
        pincode: pincode.trim(),
        area: area.trim(),
        landmark: landmark.trim(),
        city: city.trim(),
        stateName: stateName.trim(),
      };

      try {
        localStorage.setItem(SAVED_ADDRESS_KEY, JSON.stringify(addressPayload));
      } catch {
        // Ignore storage errors
      }

      if (user) {
        await supabase.auth.updateUser({
          data: { saved_address: addressPayload },
        });
      }
    }

    try {
      // Check np_store_ref in localStorage for valid non-expired, non-self referral
      let referredBy: string | null = null;
      let commissionRate = 0;
      let commissionAmount = referralCode ? Math.round(total * 0.1) : 0;
      let commissionStatus: string | undefined;

      try {
        const rawStoreRef = localStorage.getItem('np_store_ref');
        if (rawStoreRef) {
          const parsed = JSON.parse(rawStoreRef) as {
            refId?: string;
            expiresAt?: number;
          };
          if (
            parsed?.refId &&
            typeof parsed.expiresAt === 'number' &&
            parsed.expiresAt > Date.now() &&
            parsed.refId !== user?.id
          ) {
            const { data: rpcRate, error: rpcErr } = await supabase.rpc(
              'get_referrer_commission_rate',
              { p_ref_id: parsed.refId }
            );
            const numericRate = Number(rpcRate ?? 0);
            if (!rpcErr && numericRate > 0) {
              referredBy = parsed.refId;
              commissionRate = numericRate;
              commissionAmount = Math.round((total * numericRate) / 100);
              commissionStatus = 'pending';
            }
          }
        }
      } catch (refErr) {
        console.error('Referral commission lookup failed:', refErr);
      }

      const orderPayload: Record<string, unknown> = {
        order_code: orderId,
        user_id: user?.id ?? null,
        customer_name: fullName.trim(),
        customer_phone: phone.trim(),
        shipping_address: `${landmark.trim()}, ${area.trim()}`,
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
        items: items.map((i) => ({
          productId: i.productId,
          name: i.name,
          size: i.size,
          quantity: i.quantity,
          price: i.price,
        })),
        total_amount: total,
        payment_method: paymentMethod,
        upi_utr: paymentId,
        payment_status: 'paid',
        order_status: 'placed',
        affiliate_ref_code: referralCode,
        commission_amount: commissionAmount,
        commission_credited: false,
      };

      if (referredBy && commissionRate > 0) {
        orderPayload.referred_by = referredBy;
        orderPayload.commission_rate = commissionRate;
        orderPayload.commission_status = commissionStatus;
      }

      const { error } = await supabase.from('store_orders').insert(orderPayload);

      if (error) {
        console.error('Supabase insert error:', error.message, '|', error.details, '|', error.hint);
      } else {
        for (const item of items) {
          try {
            await supabase.rpc('deduct_product_stock', {
              p_product_id: item.productId,
              p_size: item.size,
              p_qty: item.quantity,
            });
          } catch (rpcErr) {
            console.error('Stock deduction failed for', item.productId, rpcErr);
          }
        }
        await refreshProducts();
        if (user) {
          await refreshOrders();
        }
      }
    } catch (err) {
      console.error('Order save failed:', err);
    }

    const newOrder = {
      id: orderId,
      createdAt: new Date().toISOString(),
      status: 'Paid',
      items,
      subtotal,
      total,
      paymentMethod,
      referralCode,
      customer: {
        name: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        address: fullFormattedAddress,
      },
    } as unknown as OrderRecord;

    onOrderConfirmed(newOrder);
    setConfirmedOrderId(orderId);
    setSubmitting(false);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
    if (!razorpayKey) {
      alert('Razorpay Key ID is missing in .env (VITE_RAZORPAY_KEY_ID).');
      return;
    }

    if (!window.Razorpay) {
      alert('Razorpay SDK failed to load. Check your internet connection.');
      return;
    }

    setSubmitting(true);

    const options = {
      key: razorpayKey,
      amount: total * 100, // Razorpay expects amount in paise
      currency: 'INR',
      name: 'Prime Store',
      description: `Order for ${items.length} item(s)`,
      image: '/logo.png',
      prefill: {
        name: fullName.trim(),
        email: email.trim(),
        contact: phone.trim(),
      },
      notes: {
        pincode: pincode.trim(),
        referral_code: referralCode || 'none',
      },
      theme: {
        color: '#BA181B',
      },
      handler: async (response: { razorpay_payment_id: string }) => {
        await finalizeOrder(response.razorpay_payment_id);
      },
      modal: {
        ondismiss: () => {
          setSubmitting(false);
        },
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on('payment.failed', () => {
      setSubmitting(false);
      alert('Payment failed or was cancelled. Please try again.');
    });
    rzp.open();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-[#F5F3F4] text-[#0B090A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <h2 className="font-serif text-2xl tracking-tight">
            {confirmedOrderId ? 'Order Confirmed' : 'Checkout'}
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close checkout"
            className="rounded-full p-1.5 transition hover:bg-black/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {confirmedOrderId ? (
          <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Thank you, {fullName}!</h3>
              <p className="mt-1 text-sm text-black/65">
                Your order{' '}
                <span className="font-semibold text-[#0B090A]">
                  {confirmedOrderId}
                </span>{' '}
                has been placed and is being prepared.
              </p>
            </div>
            <div className="mt-2 flex w-full gap-3">
              <button
                type="button"
                onClick={() => {
                  const id = confirmedOrderId;
                  handleClose();
                  onTrackOrder(id);
                }}
                className="flex-1 rounded-full bg-[#0B090A] py-3 text-sm font-semibold text-white transition hover:bg-[#BA181B]"
              >
                Track Order
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-full border border-black/15 bg-white py-3 text-sm font-semibold text-[#0B090A] transition hover:bg-black/5"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handlePlaceOrder}
            className="flex-1 space-y-5 overflow-y-auto p-6"
          >
            {/* Contact Details */}
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-black/55">
                Contact Details
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name"
                  className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                />
                <input
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit Mobile Number"
                  className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                />
              </div>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email Address (for order updates)"
                className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
              />
            </div>

            {/* Shipping Address */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-black/55">
                  <MapPin className="h-3.5 w-3.5 text-[#BA181B]" />
                  Shipping Address
                </p>
                {pinLoading && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#BA181B]">
                    <Loader2 className="h-3 w-3 animate-spin" /> Fetching
                    area...
                  </span>
                )}
              </div>

              {/* Row 1: Pincode & Custom Area Dropdown */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-black/60">
                    Pincode
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    maxLength={6}
                    value={pincode}
                    onChange={(e) =>
                      setPincode(e.target.value.replace(/\D/g, ''))
                    }
                    placeholder="e.g. 737133"
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                  />
                </div>

                <div className="relative">
                  <label className="mb-1 block text-[11px] font-medium text-black/60">
                    Area / Locality
                  </label>
                  {areas.length > 0 ? (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAreaOpen((prev) => !prev);
                          setIsPaymentOpen(false);
                        }}
                        className="flex w-full items-center justify-between rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-left text-sm text-[#0B090A] transition hover:border-black/40 focus:border-[#0B090A]"
                      >
                        <span className="truncate">
                          {area || 'Select Area'}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-black/50 transition-transform ${
                            isAreaOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isAreaOpen && (
                        <div className="absolute left-0 right-0 top-full z-30 mt-1.5 max-h-48 overflow-y-auto rounded-xl border border-black/15 bg-white p-1.5 shadow-xl">
                          {areas.map((a) => {
                            const selected = a === area;
                            return (
                              <button
                                key={a}
                                type="button"
                                onClick={() => {
                                  setArea(a);
                                  setIsAreaOpen(false);
                                }}
                                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition ${
                                  selected
                                    ? 'bg-[#BA181B]/10 font-semibold text-[#BA181B]'
                                    : 'text-[#0B090A] hover:bg-black/5'
                                }`}
                              >
                                <span className="truncate">{a}</span>
                                {selected && <Check className="h-4 w-4" />}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </>
                  ) : (
                    <input
                      type="text"
                      required
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="Area / Post Office"
                      className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                    />
                  )}
                </div>
              </div>

              {pinError && (
                <p className="text-xs font-medium text-[#BA181B]">{pinError}</p>
              )}

              {/* Row 2: Landmark / House No. */}
              <div>
                <label className="mb-1 block text-[11px] font-medium text-black/60">
                  House No., Street &amp; Landmark
                </label>
                <input
                  type="text"
                  required
                  value={landmark}
                  onChange={(e) => setLandmark(e.target.value)}
                  placeholder="House / Flat No., Street, Near Landmark"
                  className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                />
              </div>

              {/* Row 3: City & State */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-black/60">
                    City / District
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-medium text-black/60">
                    State
                  </label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="State"
                    className="w-full rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                  />
                </div>
              </div>

              {/* Save Address Checkbox */}
              <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-medium text-black/75">
                <input
                  type="checkbox"
                  checked={saveAddress}
                  onChange={(e) => setSaveAddress(e.target.checked)}
                  className="h-4 w-4 accent-[#BA181B]"
                />
                Save this address for future orders
              </label>
            </div>

            {/* Custom Payment Method Dropdown */}
            <div className="relative space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-black/55">
                Select Payment Method
              </p>

              <button
                type="button"
                onClick={() => {
                  setIsPaymentOpen((prev) => !prev);
                  setIsAreaOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-xl border border-black/15 bg-white px-4 py-3 text-left transition hover:border-black/40"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#BA181B]/10 text-[#BA181B]">
                    <CreditCard className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold">
                      Razorpay (UPI, Cards, NetBanking)
                    </p>
                    <p className="text-[11px] text-emerald-700">
                      Instant confirmation • Free Shipping
                    </p>
                  </div>
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-black/50 transition-transform ${
                    isPaymentOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {isPaymentOpen && (
                <div className="absolute left-0 right-0 top-full z-30 mt-1.5 space-y-1 rounded-xl border border-black/15 bg-white p-1.5 shadow-xl">
                  {/* Option 1: Razorpay (Active) */}
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod('RAZORPAY');
                      setIsPaymentOpen(false);
                    }}
                    className="flex w-full items-center justify-between rounded-lg bg-[#BA181B]/5 px-3 py-2.5 text-left transition hover:bg-[#BA181B]/10"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#0B090A]">
                        Razorpay (UPI, Cards, NetBanking)
                      </p>
                      <p className="text-[11px] text-emerald-700">
                        GPay, PhonePe, Paytm &amp; Cards • Free Shipping
                      </p>
                    </div>
                    <Check className="h-4 w-4 text-[#BA181B]" />
                  </button>

                  {/* Option 2: COD (Disabled / Not Available) */}
                  <button
                    type="button"
                    disabled
                    className="flex w-full cursor-not-allowed items-center justify-between rounded-lg bg-black/[0.03] px-3 py-2.5 text-left opacity-60"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-black/60">
                          Cash on Delivery (COD)
                        </p>
                        <span className="rounded-full bg-black/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-black/60">
                          Not Available
                        </span>
                      </div>
                      <p className="text-[11px] text-black/50">
                        COD is currently unavailable for limited drop editions
                      </p>
                    </div>
                    <Lock className="h-3.5 w-3.5 shrink-0 text-black/40" />
                  </button>
                </div>
              )}
            </div>

            {/* Order Summary */}
            <div className="space-y-1.5 rounded-xl border border-black/10 bg-white p-4 text-sm">
              <div className="flex justify-between text-black/65">
                <span>Subtotal ({items.length} items)</span>
                <span>₹{subtotal}</span>
              </div>
              <div className="flex justify-between text-black/65">
                <span>Shipping</span>
                <span className="font-medium text-emerald-700">Free</span>
              </div>
              {referralCode && (
                <div className="flex justify-between text-xs text-emerald-700">
                  <span>Referral Applied</span>
                  <span className="font-semibold">{referralCode}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-black/10 pt-2 text-base font-bold">
                <span>Total</span>
                <span>₹{total}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0B090A] py-3.5 text-sm font-semibold text-white transition hover:bg-[#BA181B] disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting ? 'Processing...' : `Pay ₹${total} via Razorpay`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}