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
  const { products, refreshProducts } = useProducts();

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

  // Payment & submission
  const [paymentMethod, setPaymentMethod] = useState<'RAZORPAY'>('RAZORPAY');
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [recoveryNotice, setRecoveryNotice] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string>('');

  const shippingFee = 0;
  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const mrpTotal = items.reduce((sum, item) => {
    const prod = products.find((p) => p.id === item.productId);
    const unitMrp = prod?.originalPrice ?? item.price;
    return sum + unitMrp * item.quantity;
  }, 0);
  const discountTotal = Math.max(mrpTotal - subtotal, 0);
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
    setRecoveryNotice(null);
    setPaymentError('');
    setIsAreaOpen(false);
    setIsPaymentOpen(false);
    onClose();
  };

  const persistAddressIfNeeded = async () => {
    if (!saveAddress) return;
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
  };

  const completeClientOrderState = async (
    orderCode: string,
    isRecovery = false
  ) => {
    const fullFormattedAddress = `${landmark.trim()}, ${area.trim()}, ${city.trim()}, ${stateName.trim()} - ${pincode.trim()}`;

    await refreshProducts();
    if (user) {
      await refreshOrders();
    }

    const newOrder = {
      id: orderCode,
      createdAt: new Date().toISOString(),
      status: isRecovery ? 'Processing' : 'Paid',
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
    if (isRecovery) {
      setRecoveryNotice(
        'Payment received! If your network dropped, your order will auto-confirm within 1–2 minutes. Check Profile → Orders.'
      );
    } else {
      setConfirmedOrderId(orderCode);
    }
    setSubmitting(false);
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    if (!window.Razorpay) {
      setPaymentError(
        'Payment gateway failed to load. Check your internet connection.'
      );
      return;
    }

    setSubmitting(true);
    setPaymentError('');

    try {
      await persistAddressIfNeeded();

      let referralId: string | null = null;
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
            referralId = parsed.refId;
          }
        }
      } catch {
        referralId = null;
      }

      const createRes = await fetch('/api/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            size: i.size,
            quantity: i.quantity,
          })),
          shippingDetails: {
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            address: `${landmark.trim()}, ${area.trim()}`,
            city: city.trim(),
            state: stateName.trim(),
            pincode: pincode.trim(),
            referralCode,
          },
          userId: user?.id ?? null,
          referralId,
        }),
      });

      const createData = (await createRes.json()) as {
        razorpayOrderId?: string;
        orderCode?: string;
        amount?: number;
        keyId?: string;
        error?: string;
      };

      if (!createRes.ok || !createData.razorpayOrderId || !createData.keyId) {
        throw new Error(
          createData.error || 'Could not initialize secure checkout.'
        );
      }

      const options = {
        key: createData.keyId,
        amount: createData.amount,
        currency: 'INR',
        order_id: createData.razorpayOrderId,
        name: 'Prime Store',
        description: `Order for ${totalQty} item(s)`,
        image: `${window.location.origin}/logo.png`,
        prefill: {
          name: fullName.trim(),
          email: email.trim(),
          contact: phone.trim(),
        },
        notes: {
          order_code: createData.orderCode || '',
          pincode: pincode.trim(),
          referral_code: referralCode || 'none',
        },
        theme: {
          color: '#0a0a0a',
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch('/api/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            if (verifyRes.status === 400) {
              const errBody = (await verifyRes.json()) as { error?: string };
              setPaymentError(
                errBody.error || 'Payment verification failed. Contact support.'
              );
              setSubmitting(false);
              return;
            }

            if (!verifyRes.ok) {
              await completeClientOrderState(
                createData.orderCode || response.razorpay_order_id,
                true
              );
              return;
            }

            const verifyData = (await verifyRes.json()) as {
              verified?: boolean;
              orderCode?: string;
            };
            await completeClientOrderState(
              verifyData.orderCode || createData.orderCode || 'PS-ORDER',
              false
            );
          } catch {
            // Network drop during verify-payment -> calm recovery notice (webhook auto-confirms)
            await completeClientOrderState(
              createData.orderCode || response.razorpay_order_id,
              true
            );
          }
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
        setPaymentError('Payment failed or was cancelled. Please try again.');
      });
      rzp.open();
    } catch (err) {
      setPaymentError(
        err instanceof Error ? err.message : 'Unable to start payment.'
      );
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-[#F5F3F4] text-[#0B090A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <h2 className="font-serif text-2xl tracking-tight">
            {confirmedOrderId
              ? 'Order Confirmed'
              : recoveryNotice
                ? 'Payment Received'
                : 'Checkout'}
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
        {recoveryNotice ? (
          <div className="flex flex-col items-center justify-center gap-4 p-8 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-600/10 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold">Payment Received</h3>
              <p className="mt-2 text-sm leading-relaxed text-black/70">
                {recoveryNotice}
              </p>
            </div>
            <div className="mt-2 flex w-full gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-full bg-[#0B090A] py-3 text-sm font-semibold text-white transition hover:bg-[#BA181B]"
              >
                Done
              </button>
            </div>
          </div>
        ) : confirmedOrderId ? (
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
                      UPI, Cards &amp; NetBanking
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
                        UPI, Cards &amp; NetBanking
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

            {/* Professional Price Breakdown */}
            <div className="space-y-2 rounded-xl border border-black/10 bg-white p-4 text-sm">
              <div className="flex justify-between text-black/65">
                <span>
                  Total MRP ({totalQty} {totalQty === 1 ? 'item' : 'items'})
                </span>
                <span>₹{mrpTotal}</span>
              </div>
              {discountTotal > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Prime Store Discount</span>
                  <span className="font-semibold">-₹{discountTotal}</span>
                </div>
              )}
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
              <div className="flex justify-between border-t border-black/10 pt-2.5 text-base font-bold text-[#0B090A]">
                <span>Total Payable</span>
                <span>₹{total}</span>
              </div>
              {discountTotal > 0 && (
                <div className="mt-1 rounded-lg bg-emerald-600/10 px-3 py-2 text-center text-xs font-semibold text-emerald-700">
                  You&apos;re saving ₹{discountTotal} on this order!
                </div>
              )}
            </div>

            {paymentError && (
              <p className="rounded-xl bg-[#BA181B]/10 px-3.5 py-2.5 text-xs font-medium text-[#BA181B]">
                {paymentError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0B090A] py-3.5 text-sm font-semibold text-white transition hover:bg-[#BA181B] disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              {submitting ? 'Processing...' : `Pay ₹${total} Securely`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}