import { ShieldCheck, X } from 'lucide-react';
import { useState } from 'react';

export type PolicyTab = 'shipping' | 'returns' | 'privacy' | 'terms';

interface PolicyModalProps {
  isOpen: boolean;
  initialTab?: PolicyTab;
  onClose: () => void;
}

const POLICIES: Record<
  PolicyTab,
  { title: string; points: string[] }
> = {
  shipping: {
    title: 'Shipping Policy',
    points: [
      'Orders are processed and dispatched within 24–48 business hours from our fulfillment center.',
      'Standard delivery across India takes 4–7 business days depending on your pincode.',
      'Tracking details (AWB link) are shared via email/WhatsApp as soon as your order ships.',
    ],
  },
  returns: {
    title: '7-Day Return & Exchange',
    points: [
      'We offer a 7-day size exchange or return on unworn, unwashed tees with original tags intact.',
      'In case of a damaged, defective, or wrong item, share an unboxing video within 48 hours of delivery for a free replacement.',
      'Approved refunds are processed to your original payment method within 5–7 business days.',
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    points: [
      'We only collect the details needed to fulfill your order (name, email, phone, and shipping address).',
      'Payment transactions are handled securely by encrypted payment gateways; we never store your card or UPI PIN.',
      'We never sell or rent your personal data to third parties.',
    ],
  },
  terms: {
    title: 'Terms of Service',
    points: [
      'All prices are listed in INR (₹) and include applicable taxes unless stated otherwise at checkout.',
      'Limited drop quantities are allocated on a first-come, first-served basis.',
      'Prime Store reserves the right to cancel suspected fraudulent or unverified COD orders.',
    ],
  },
};

export function PolicyModal({
  isOpen,
  initialTab = 'shipping',
  onClose,
}: PolicyModalProps) {
  const [tab, setTab] = useState<PolicyTab>(initialTab);

  if (!isOpen) return null;

  const current = POLICIES[tab];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-[#F5F3F4] text-[#0B090A] shadow-2xl">
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-[#BA181B]" />
            <h3 className="font-serif text-xl tracking-tight">Store Policies</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close policies"
            className="rounded-full p-1.5 transition hover:bg-black/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-4 border-b border-black/10 bg-white text-xs font-semibold">
          {(['shipping', 'returns', 'privacy', 'terms'] as PolicyTab[]).map(
            (key) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`py-3 capitalize transition ${
                  tab === key
                    ? 'border-b-2 border-[#BA181B] text-[#0B090A]'
                    : 'text-black/50 hover:text-black'
                }`}
              >
                {key}
              </button>
            )
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          <h4 className="text-base font-bold">{current.title}</h4>
          <ul className="mt-3 list-disc space-y-2.5 pl-5 text-sm leading-relaxed text-black/75">
            {current.points.map((pt, index) => (
              <li key={`${pt}-${index}`}>{pt}</li>
            ))}
          </ul>
          <p className="mt-5 border-t border-black/10 pt-3 text-xs text-black/55">
            Need help with an order? Contact us at{' '}
            <span className="font-semibold text-[#0B090A]">
              support@newarprime.in
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}