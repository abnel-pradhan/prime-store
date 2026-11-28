import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Package,
  Search,
  Truck,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';

interface TrackOrderModalProps {
  isOpen: boolean;
  initialOrderId?: string | null;
  onClose: () => void;
}

interface TrackedOrder {
  order_code: string;
  customer_name: string;
  city: string;
  state: string;
  pincode: string;
  total_amount: number;
  payment_status: string;
  order_status: string;
  courier_name: string | null;
  awb_tracking_id: string | null;
  created_at: string;
  items: Array<{
    name: string;
    size: string;
    quantity: number;
    price: number;
  }>;
}

const STEPS = [
  { key: 'placed', label: 'Placed' },
  { key: 'packed', label: 'Packed' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
] as const;

function getStepIndex(status: string): number {
  const normalized = (status || 'placed').toLowerCase();
  const idx = STEPS.findIndex((s) => s.key === normalized);
  return idx === -1 ? 0 : idx;
}

export function TrackOrderModal({
  isOpen,
  initialOrderId,
  onClose,
}: TrackOrderModalProps) {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [copied, setCopied] = useState(false);

  const fetchOrder = async (code: string) => {
    const cleaned = code.trim().toUpperCase();
    if (!cleaned) return;

    setLoading(true);
    setError('');
    setOrder(null);

    try {
      const { data, error: dbError } = await supabase
        .from('store_orders')
        .select(
          'order_code, customer_name, city, state, pincode, total_amount, payment_status, order_status, courier_name, awb_tracking_id, created_at, items'
        )
        .ilike('order_code', cleaned)
        .maybeSingle();

      if (dbError) {
        setError('Unable to fetch order right now. Please try again.');
      } else if (!data) {
        setError(`No order found with code "${cleaned}". Check your Order ID.`);
      } else {
        setOrder(data as TrackedOrder);
      }
    } catch {
      setError('Network error while checking order status.');
    } finally {
      setLoading(false);
    }
  };

  // Auto-search if opened directly from "Track Order" after checkout
  useEffect(() => {
    if (isOpen && initialOrderId) {
      setQuery(initialOrderId);
      fetchOrder(initialOrderId);
    }
  }, [isOpen, initialOrderId]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(query);
  };

  const handleCopyAwb = () => {
    if (!order?.awb_tracking_id) return;
    navigator.clipboard.writeText(order.awb_tracking_id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const activeStep = order ? getStepIndex(order.order_status) : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-[#F5F3F4] text-[#0B090A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-[#BA181B]" />
            <h2 className="font-serif text-2xl tracking-tight">Track Order</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close track order"
            className="rounded-full p-1.5 transition hover:bg-black/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* Search Form */}
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              required
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter Order ID (e.g. PS-139485)"
              className="flex-1 rounded-xl border border-black/15 bg-white px-4 py-2.5 text-sm uppercase outline-none focus:border-[#0B090A]"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B090A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#BA181B] disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Search className="h-4 w-4" />
              )}
              Track
            </button>
          </form>

          {error && (
            <p className="rounded-xl bg-[#BA181B]/10 px-4 py-3 text-xs font-medium text-[#BA181B]">
              {error}
            </p>
          )}

          {order && (
            <div className="space-y-4">
              {/* Order Summary Header */}
              <div className="rounded-xl border border-black/10 bg-white p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-black/50">
                      Order {order.order_code}
                    </p>
                    <p className="mt-0.5 text-xs text-black/60">
                      Placed on{' '}
                      {new Date(order.created_at).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                  <span className="rounded-full bg-emerald-600/10 px-3 py-1 text-xs font-semibold capitalize text-emerald-700">
                    {order.payment_status || 'Paid'}
                  </span>
                </div>

                {/* 4-Step Live Progress Bar */}
                <div className="mt-5 grid grid-cols-4 gap-2">
                  {STEPS.map((step, idx) => {
                    const isCompleted = idx <= activeStep;
                    return (
                      <div key={step.key} className="flex flex-col items-center">
                        <div
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold transition ${
                            isCompleted
                              ? 'bg-[#BA181B] text-white'
                              : 'bg-black/10 text-black/40'
                          }`}
                        >
                          {isCompleted ? (
                            <CheckCircle2 className="h-4 w-4" />
                          ) : (
                            idx + 1
                          )}
                        </div>
                        <span
                          className={`mt-1.5 text-[11px] font-semibold ${
                            isCompleted ? 'text-[#0B090A]' : 'text-black/40'
                          }`}
                        >
                          {step.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Courier & AWB Card */}
              <div className="rounded-xl border border-black/10 bg-white p-4 text-sm">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-black/55">
                  <Package className="h-3.5 w-3.5 text-[#BA181B]" />
                  Shipment Details
                </div>
                {order.awb_tracking_id ? (
                  <div className="mt-2.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-black/60">Courier</span>
                      <span className="font-semibold">
                        {order.courier_name || 'Assigned Courier'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-black/60">AWB Number</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold">
                          {order.awb_tracking_id}
                        </span>
                        <button
                          type="button"
                          onClick={handleCopyAwb}
                          className="rounded-md bg-black/5 p-1 text-black/60 hover:text-black"
                          title="Copy AWB"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    {copied && (
                      <p className="text-right text-[11px] font-medium text-emerald-700">
                        AWB copied!
                      </p>
                    )}
                    <a
                      href={`https://shiprocket.co/tracking/${order.awb_tracking_id}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg border border-black/15 py-2 text-xs font-semibold text-[#0B090A] transition hover:bg-black/5"
                    >
                      Track on Shiprocket <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-black/60">
                    Your order is being packed. Courier &amp; AWB tracking link
                    will appear here as soon as it dispatches to{' '}
                    <span className="font-semibold text-[#0B090A]">
                      {order.city}, {order.state} ({order.pincode})
                    </span>
                    .
                  </p>
                )}
              </div>

              {/* Items List */}
              <div className="rounded-xl border border-black/10 bg-white p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-black/55">
                  Items Ordered
                </p>
                <div className="mt-2.5 divide-y divide-black/10 text-sm">
                  {(order.items || []).map((item, i) => (
                    <div
                      key={`${item.name}-${i}`}
                      className="flex items-center justify-between py-2"
                    >
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-xs text-black/55">
                          Size {item.size} × {item.quantity}
                        </p>
                      </div>
                      <span className="font-semibold">
                        ₹{item.price * item.quantity}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-2 flex justify-between border-t border-black/10 pt-2.5 text-sm font-bold">
                  <span>Total Paid</span>
                  <span>₹{order.total_amount}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}