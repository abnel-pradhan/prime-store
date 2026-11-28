import { CheckCircle2, RefreshCw, ShieldCheck, Truck } from 'lucide-react';
import { useState } from 'react';

interface DeliveryEstimate {
  pincode: string;
  etaText: string;
  codAvailable: boolean;
}

function getEstimatedWindow(pincode: string): string {
  // Metro prefixes (Delhi, Mumbai, Bengaluru, Kolkata, Hyderabad, Chennai)
  const metroPrefixes = ['11', '40', '56', '70', '50', '60'];
  const isMetro = metroPrefixes.some((p) => pincode.startsWith(p));

  const now = new Date();
  const minDays = isMetro ? 3 : 5;
  const maxDays = isMetro ? 5 : 7;

  const start = new Date(now);
  start.setDate(now.getDate() + minDays);

  const end = new Date(now);
  end.setDate(now.getDate() + maxDays);

  const fmt = (d: Date) =>
    d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  return `${fmt(start)} – ${fmt(end)}`;
}

export function PincodeChecker() {
  const [pincode, setPincode] = useState('');
  const [error, setError] = useState('');
  const [result, setResult] = useState<DeliveryEstimate | null>(null);

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = pincode.trim();

    if (!/^[1-9][0-9]{5}$/.test(cleaned)) {
      setError('Enter a valid 6-digit Indian pincode.');
      setResult(null);
      return;
    }

    setError('');
    setResult({
      pincode: cleaned,
      etaText: getEstimatedWindow(cleaned),
      codAvailable: true,
    });
  };

  return (
    <div className="space-y-3 border-t border-black/10 pt-4">
      <form onSubmit={handleCheck} className="space-y-2">
        <label className="block text-xs font-semibold uppercase tracking-wider text-black/60">
          Check Delivery &amp; COD
        </label>
        <div className="flex gap-2">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(e) => {
              setPincode(e.target.value.replace(/\D/g, ''));
              setError('');
            }}
            placeholder="Enter 6-digit pincode"
            className="flex-1 rounded-lg border border-black/15 bg-white px-3.5 py-2 text-sm text-[#0B090A] outline-none focus:border-[#0B090A]"
          />
          <button
            type="submit"
            className="rounded-lg bg-[#0B090A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#BA181B]"
          >
            Check
          </button>
        </div>
      </form>

      {error && <p className="text-xs font-medium text-[#BA181B]">{error}</p>}

      {result && (
        <div className="rounded-xl border border-emerald-600/20 bg-emerald-600/5 p-3 text-xs text-[#0B090A]">
          <div className="flex items-center gap-2 font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>
              Delivery to {result.pincode} by {result.etaText}
            </span>
          </div>
          <p className="mt-1 pl-6 text-black/65">
            {result.codAvailable
              ? 'Cash on Delivery available • Free shipping on prepaid UPI orders'
              : 'Prepaid UPI / Card only for this pincode'}
          </p>
        </div>
      )}

      {/* Compact Trust Badges */}
      <div className="grid grid-cols-3 gap-2 pt-1 text-center text-[11px] font-medium text-black/70">
        <div className="flex flex-col items-center gap-1 rounded-lg border border-black/10 bg-white px-2 py-2.5">
          <Truck className="h-4 w-4 text-[#BA181B]" />
          <span>Pan-India Ship</span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-lg border border-black/10 bg-white px-2 py-2.5">
          <RefreshCw className="h-4 w-4 text-[#BA181B]" />
          <span>7-Day Exchange</span>
        </div>
        <div className="flex flex-col items-center gap-1 rounded-lg border border-black/10 bg-white px-2 py-2.5">
          <ShieldCheck className="h-4 w-4 text-[#BA181B]" />
          <span>220+ GSM Cotton</span>
        </div>
      </div>
    </div>
  );
}