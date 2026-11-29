import { motion } from 'framer-motion';
import { Layers, Package, Shirt, Truck } from 'lucide-react';

const FEATURES = [
  {
    icon: Layers,
    title: 'Limited-Run Drops',
    subtitle: 'Small Batch Releases',
    desc: "Every design is released in limited quantities. Once a drop sells out, it's vaulted for good.",
  },
  {
    icon: Shirt,
    title: 'All-Day Comfort',
    subtitle: 'Pre-Shrunk & Breathable',
    desc: 'Soft, structured fabric engineered to hold its shape, color, and feel wash after wash.',
  },
  {
    icon: Package,
    title: 'Signature Street Fit',
    subtitle: 'Tailored Silhouette',
    desc: 'Relaxed drop-shoulder cut with a clean drape designed to look sharp on every build.',
  },
  {
    icon: Truck,
    title: 'Fast Pan-India Delivery',
    subtitle: 'Live Order Tracking',
    desc: 'Quick nationwide dispatch with real-time order updates and tracking right inside your profile.',
  },
];

export function PrimeStandard() {
  return (
    <section className="bg-[#0B090A] py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45 }}
          className="mx-auto max-w-2xl text-center"
        >
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#BA181B]">
            THE PRIME STANDARD
          </p>
          <h2 className="font-display mt-2.5 text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            Built Different
          </h2>
          <p className="mt-3 text-sm text-white/55 sm:text-base">
            Every Prime Store drop is engineered to the same uncompromising spec.
          </p>
        </motion.div>

        {/* 4-Card Bento Grid */}
        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:mt-14">
          {FEATURES.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.42, delay: i * 0.08 }}
                className="group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm transition-colors hover:border-[#BA181B]/40 hover:bg-white/8"
              >
                {/* Accent bar on hover */}
                <div className="absolute inset-x-0 top-0 h-[2px] scale-x-0 bg-gradient-to-r from-[#BA181B] via-[#E5383B] to-[#BA181B] transition-transform duration-300 group-hover:scale-x-100" />

                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#BA181B]/15">
                  <Icon className="h-5 w-5 text-[#BA181B]" />
                </div>

                <h3 className="font-display text-sm font-bold tracking-[-0.01em] text-white leading-tight">
                  {feat.title}
                </h3>
                <p className="text-xs font-semibold text-[#BA181B] mt-0.5">{feat.subtitle}</p>
                <p className="mt-3 text-xs leading-relaxed text-white/55">{feat.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
