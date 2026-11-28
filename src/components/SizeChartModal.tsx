import { Ruler, X } from 'lucide-react';
import { useState } from 'react';

interface SizeChartModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SIZE_DATA = [
  { size: 'M', chestIn: 44, lengthIn: 28, shoulderIn: 21, sleeveIn: 9 },
  { size: 'L', chestIn: 46, lengthIn: 29, shoulderIn: 22, sleeveIn: 9.5 },
  { size: 'XL', chestIn: 48, lengthIn: 30, shoulderIn: 23, sleeveIn: 10 },
];

export function SizeChartModal({ isOpen, onClose }: SizeChartModalProps) {
  const [unit, setUnit] = useState<'in' | 'cm'>('in');

  if (!isOpen) return null;

  const format = (val: number) =>
    unit === 'in' ? `${val}"` : `${Math.round(val * 2.54)} cm`;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-[#F5F3F4] text-[#0B090A] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4">
          <div className="flex items-center gap-2">
            <Ruler className="h-4 w-4 text-[#BA181B]" />
            <h3 className="font-serif text-xl tracking-tight">
              Oversized Fit Guide
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close size chart"
            className="rounded-full p-1.5 transition hover:bg-black/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-5 p-6">
          <div className="flex items-center justify-between">
            <p className="text-xs text-black/65">
              Drop-shoulder boxy fit • 220–240 GSM Combed Cotton
            </p>
            <div className="inline-flex rounded-full border border-black/15 bg-white p-0.5 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setUnit('in')}
                className={`rounded-full px-3 py-1 transition ${
                  unit === 'in' ? 'bg-[#0B090A] text-white' : 'text-black/60'
                }`}
              >
                IN
              </button>
              <button
                type="button"
                onClick={() => setUnit('cm')}
                className={`rounded-full px-3 py-1 transition ${
                  unit === 'cm' ? 'bg-[#0B090A] text-white' : 'text-black/60'
                }`}
              >
                CM
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-black/10 bg-black/[0.03] text-xs uppercase tracking-wider text-black/60">
                <tr>
                  <th className="px-4 py-3">Size</th>
                  <th className="px-4 py-3">Chest</th>
                  <th className="px-4 py-3">Length</th>
                  <th className="px-4 py-3">Shoulder</th>
                  <th className="px-4 py-3">Sleeve</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/10 font-medium">
                {SIZE_DATA.map((row) => (
                  <tr key={row.size}>
                    <td className="px-4 py-3 font-bold text-[#BA181B]">
                      {row.size}
                    </td>
                    <td className="px-4 py-3">{format(row.chestIn)}</td>
                    <td className="px-4 py-3">{format(row.lengthIn)}</td>
                    <td className="px-4 py-3">{format(row.shoulderIn)}</td>
                    <td className="px-4 py-3">{format(row.sleeveIn)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-xl border border-black/10 bg-white p-4 text-xs leading-relaxed text-black/70">
            <p className="font-semibold text-[#0B090A]">Fit & Wash Tips</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4">
              <li>
                Model is <strong>5&apos;11&quot;</strong> wearing size{' '}
                <strong>L</strong> for a relaxed streetwear drape.
              </li>
              <li>
                Want a slightly less baggy look? Go one size down from your
                regular fit.
              </li>
              <li>
                Wash cold inside-out and never iron directly on the HD DTF
                print.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}