# Prime Store — Official NewarPrime Merch

Merchandise storefront for **NewarPrime** 220 GSM oversized streetwear drops, built with React, TypeScript, Vite, Tailwind CSS, Lucide Icons, and Framer Motion.

## Design & Features

- **Dynamic Orbital Hero Carousel**: Full-screen (`h-screen`) showcase where the radial background transitions (`duration-700`) across Deep Cobalt Blue (`#2563EB`), Royal Purple (`#7C3AED`), and Rich Crimson (`#BA181B → #660708 → #0B090A`) with white Host Grotesk typography, glowing white SVG orbit ring, circular glass size selector (`M`, `L`, `XL`), and spring swoop transitions.
- **Scroll-Adaptive Navbar**: Transparent with white text over the hero, transitioning to Soft Off-White (`#F5F3F4/90`) with Moody Black (`#0B090A`) text once scrolled to the Featured Drops section.
- **Center-Focused Featured Drops Carousel**: Off-White (`#F5F3F4`) section with Pure White (`#FFFFFF`) `#D3D3D3`-bordered cards, Crimson (`#BA181B` / `#A4161A`) badges and active dots, scaled active center card (`scale-105`) vs side cards (`scale-95`), wishlist hearts, `★ 4.9` rating, and Moody Black (`#161A1D` → `#BA181B`) CTAs.
- **Prepaid UPI Checkout & Referral Tracking**: Quick-View modal, `AnimatePresence` Cart Drawer, UPI / Prepaid Checkout modal (no COD), session Order Tracker, and automatic `?ref=CODE` capture into `localStorage`.

## Local Development

```bash
npm install
npm run dev
```

To test referral attribution locally:

```text
http://localhost:5173/?ref=PRIME10
```
