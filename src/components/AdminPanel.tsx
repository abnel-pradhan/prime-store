import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Database,
  Edit3,
  ImagePlus,
  Loader2,
  Plus,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductsContext';
import { PRODUCTS } from '../data/products';
import { supabase } from '../lib/supabaseClient';
import type { Product, ProductCategory } from '../types/store';

export const ADMIN_EMAIL = 'abnelpradhan7@gmail.com';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

interface HeroPreset {
  name: string;
  swatch: string;
  gradient: string;
  accent: string;
}

const HERO_PRESETS: HeroPreset[] = [
  {
    name: 'Cobalt Blue',
    swatch: '#2563EB',
    gradient: 'radial-gradient(circle at 50% 50%, #2563EB 0%, #0B1938 75%)',
    accent: '#2563EB',
  },
  {
    name: 'Royal Purple',
    swatch: '#7C3AED',
    gradient: 'radial-gradient(circle at 50% 50%, #7C3AED 0%, #1E0B36 75%)',
    accent: '#7C3AED',
  },
  {
    name: 'Crimson Red',
    swatch: '#BA181B',
    gradient:
      'radial-gradient(circle at 50% 50%, #BA181B 0%, #660708 55%, #0B090A 95%)',
    accent: '#BA181B',
  },
  {
    name: 'Emerald Green',
    swatch: '#059669',
    gradient: 'radial-gradient(circle at 50% 50%, #059669 0%, #06281E 75%)',
    accent: '#059669',
  },
  {
    name: 'Ember Orange',
    swatch: '#EA580C',
    gradient: 'radial-gradient(circle at 50% 50%, #EA580C 0%, #2C1005 75%)',
    accent: '#EA580C',
  },
  {
    name: 'Matte Black',
    swatch: '#161A1D',
    gradient: 'radial-gradient(circle at 50% 50%, #334155 0%, #0B090A 75%)',
    accent: '#334155',
  },
];

const BADGE_OPTIONS = ['NEW', 'TRENDING', 'LIMITED', 'BEST SELLER'] as const;
const CATEGORY_OPTIONS: ProductCategory[] = ['Streetwear', 'Anime', 'Minimal'];

interface FormState {
  id: string;
  name: string;
  price: string;
  originalPrice: string;
  category: ProductCategory;
  colorway: string;
  badge: string;
  description: string;
  inStock: boolean;
  isTrending: boolean;
  heroBg: string;
  accentColor: string;
  image: string;
  frontImage: string;
  modelImage: string;
  gallery: string[];
}

const INITIAL_FORM: FormState = {
  id: '',
  name: '',
  price: '749',
  originalPrice: '1099',
  category: 'Streetwear',
  colorway: 'Jet Black',
  badge: 'NEW',
  description: '',
  inStock: true,
  isTrending: false,
  heroBg: HERO_PRESETS[0].gradient,
  accentColor: HERO_PRESETS[0].accent,
  image: '',
  frontImage: '',
  modelImage: '',
  gallery: [],
};

function slugifyId(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return base || `drop-${Date.now()}`;
}

export function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  const { user } = useAuth();
  const { products, isUsingFallback, refreshProducts } = useProducts();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [backFile, setBackFile] = useState<File | null>(null);
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [modelFile, setModelFile] = useState<File | null>(null);
  const [extraGalleryFiles, setExtraGalleryFiles] = useState<File[]>([]);

  const [backPreview, setBackPreview] = useState<string>('');
  const [frontPreview, setFrontPreview] = useState<string>('');
  const [modelPreview, setModelPreview] = useState<string>('');

  const [saving, setSaving] = useState(false);
  const [migrating, setMigrating] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  if (!isOpen || user?.email !== ADMIN_EMAIL) return null;

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setEditingId(null);
    setBackFile(null);
    setFrontFile(null);
    setModelFile(null);
    setExtraGalleryFiles([]);
    setBackPreview('');
    setFrontPreview('');
    setModelPreview('');
    setErrorMsg(null);
  };

  const openNewForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (product: Product) => {
    resetForm();
    setEditingId(product.id);
    setForm({
      id: product.id,
      name: product.name,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      category: product.category,
      colorway: product.colorway,
      badge: product.badge,
      description: product.description,
      inStock: product.inStock !== false,
      isTrending: Boolean(product.isTrending),
      heroBg: product.heroBg || product.heroGradient || HERO_PRESETS[0].gradient,
      accentColor: product.accentColor || HERO_PRESETS[0].accent,
      image: product.image,
      frontImage: product.frontImage || product.image,
      modelImage: product.modelImage || '',
      gallery: product.gallery || [],
    });
    setBackPreview(product.image);
    setFrontPreview(product.frontImage || product.image);
    setModelPreview(product.modelImage || '');
    setShowForm(true);
  };

  const uploadToStorage = async (file: File, folder: string): Promise<string> => {
    const ext = file.name.split('.').pop() || 'png';
    const filePath = `${folder}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 8)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      throw new Error(`Upload failed (${file.name}): ${uploadError.message}`);
    }

    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleImportDefaults = async () => {
    setMigrating(true);
    setErrorMsg(null);
    try {
      const rows = PRODUCTS.map((p) => ({
        id: p.id,
        slide_number: p.slideNumber,
        badge: p.badge,
        rating: p.rating,
        name: p.name,
        headline: p.headline,
        subtitle: p.subtitle,
        short_spec: p.shortSpec,
        price: p.price,
        original_price: p.originalPrice ?? null,
        colorway: p.colorway,
        hero_gradient: p.heroGradient,
        hero_bg: p.heroBg ?? p.heroGradient,
        accent_color: p.accentColor,
        fabric: p.fabric,
        print_tech: p.printTech,
        fit: p.fit,
        description: p.description,
        image: p.image,
        front_image: p.frontImage,
        model_image: p.modelImage ?? null,
        gallery: p.gallery,
        is_trending: Boolean(p.isTrending),
        in_stock: p.inStock !== false,
        sizes: p.sizes,
        specs: p.specs,
        stock_note: p.stockNote,
        category: p.category,
      }));

      const { error } = await supabase
        .from('store_products')
        .upsert(rows, { onConflict: 'id' });

      if (error) throw error;
      await refreshProducts();
      setToast('Imported all 8 tees into store_products!');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to import default products.'
      );
    } finally {
      setMigrating(false);
    }
  };

  const handleToggleStock = async (product: Product) => {
    setBusyId(product.id);
    setErrorMsg(null);
    const nextInStock = product.inStock === false;
    try {
      const { error } = await supabase
        .from('store_products')
        .update({ in_stock: nextInStock })
        .eq('id', product.id);
      if (error) throw error;
      await refreshProducts();
      setToast(
        `${product.name} marked as ${nextInStock ? 'In Stock' : 'Sold Out'}`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not update stock status.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleTrending = async (product: Product) => {
    setBusyId(product.id);
    setErrorMsg(null);
    const nextTrending = !product.isTrending;
    try {
      const { error } = await supabase
        .from('store_products')
        .update({ is_trending: nextTrending })
        .eq('id', product.id);
      if (error) throw error;
      await refreshProducts();
      setToast(
        `${product.name} ${nextTrending ? 'added to' : 'removed from'} Hero Trending`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not update trending flag.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (product: Product) => {
    if (
      !window.confirm(
        `Delete "${product.name}" permanently from store_products?`
      )
    ) {
      return;
    }
    setBusyId(product.id);
    setErrorMsg(null);
    try {
      const { error } = await supabase
        .from('store_products')
        .delete()
        .eq('id', product.id);
      if (error) throw error;
      await refreshProducts();
      setToast(`Deleted ${product.name}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to delete product.'
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);

    try {
      const productId = editingId || slugifyId(form.name);
      let imageUrl = form.image;
      let frontUrl = form.frontImage;
      let modelUrl = form.modelImage;

      if (backFile) {
        imageUrl = await uploadToStorage(backFile, `${productId}/back`);
      }
      if (frontFile) {
        frontUrl = await uploadToStorage(frontFile, `${productId}/front`);
      }
      if (modelFile) {
        modelUrl = await uploadToStorage(modelFile, `${productId}/model`);
      }

      if (!imageUrl) {
        throw new Error('Please upload or provide a Back Image (Main Tee).');
      }
      if (!frontUrl) {
        frontUrl = imageUrl;
      }

      const uploadedExtras: string[] = [];
      for (const file of extraGalleryFiles) {
        const url = await uploadToStorage(file, `${productId}/gallery`);
        uploadedExtras.push(url);
      }

      const baseGallery = [imageUrl, frontUrl, modelUrl].filter(Boolean);
      const existingExtras = form.gallery.filter(
        (url) =>
          url !== form.image &&
          url !== form.frontImage &&
          url !== form.modelImage
      );
      const mergedGallery = Array.from(
        new Set([...baseGallery, ...existingExtras, ...uploadedExtras])
      );

      const priceNum = Number(form.price);
      const mrpNum = form.originalPrice ? Number(form.originalPrice) : null;

      const payload = {
        id: productId,
        slide_number: String(products.length + 1).padStart(2, '0'),
        name: form.name.trim(),
        price: Number.isFinite(priceNum) ? priceNum : 699,
        original_price: mrpNum && Number.isFinite(mrpNum) ? mrpNum : null,
        category: form.category,
        colorway: form.colorway.trim() || 'Jet Black',
        badge: form.badge,
        description:
          form.description.trim() ||
          'Heavyweight 220 GSM 100% combed cotton oversized drop with crisp HD DTF print.',
        subtitle:
          form.description.trim().slice(0, 110) ||
          'Structured 220 GSM combed cotton with crisp HD DTF artwork.',
        in_stock: form.inStock,
        is_trending: form.isTrending,
        hero_bg: form.heroBg,
        hero_gradient: form.heroBg,
        accent_color: form.accentColor,
        image: imageUrl,
        front_image: frontUrl,
        model_image: modelUrl || null,
        gallery: mergedGallery,
      };

      const { error } = await supabase
        .from('store_products')
        .upsert(payload, { onConflict: 'id' });

      if (error) throw error;

      await refreshProducts();
      setShowForm(false);
      resetForm();
      setToast(
        editingId ? `Updated ${payload.name}` : `Added ${payload.name}`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save product.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 overflow-y-auto bg-[#F5F3F4] text-[#0B090A]"
      >
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[#D3D3D3] bg-white/90 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-8">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B090A] text-white">
                <ShieldCheck className="h-4 w-4 text-[#BA181B]" />
              </div>
              <div>
                <h1 className="font-display text-sm font-bold tracking-tight sm:text-base">
                  Prime Store Admin
                </h1>
                <p className="text-[11px] text-[#6B6B6B]">{user.email}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={openNewForm}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0B090A] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#BA181B]"
              >
                <Plus className="h-3.5 w-3.5" /> Add New Tee
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Admin Panel"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D3D3D3] bg-white text-[#0B090A] transition hover:border-[#BA181B] hover:text-[#BA181B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
          {/* Migration Banner if store_products is empty */}
          {isUsingFallback && (
            <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#BA181B]/30 bg-white p-5 shadow-sm sm:flex-row sm:items-center">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#BA181B]/10 text-[#BA181B]">
                  <Database className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-[#0B090A]">
                    Supabase `store_products` table is empty
                  </h2>
                  <p className="mt-0.5 text-xs text-[#6B6B6B]">
                    Currently showing local fallback tees. Import the 8 default
                    tees into Supabase to enable live toggles and edits.
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={migrating}
                onClick={handleImportDefaults}
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#BA181B] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-[#A4161A] disabled:opacity-50"
              >
                {migrating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Upload className="h-3.5 w-3.5" />
                )}
                {migrating ? 'Importing...' : 'Import Current 8 Tees to Database'}
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-[#BA181B]/30 bg-[#BA181B]/10 px-4 py-3 text-xs font-medium text-[#BA181B]">
              {errorMsg}
            </div>
          )}

          {/* Add / Edit Product Form */}
          {showForm && (
            <form
              onSubmit={handleSaveProduct}
              className="rounded-3xl border border-[#D3D3D3] bg-white p-6 shadow-sm sm:p-8"
            >
              <div className="mb-6 flex items-center justify-between border-b border-[#F5F3F4] pb-4">
                <div>
                  <h2 className="text-lg font-bold text-[#0B090A]">
                    {editingId ? 'Edit Tee' : 'Add New Tee'}
                  </h2>
                  <p className="text-xs text-[#6B6B6B]">
                    Upload images directly to `product-images` and save to
                    `store_products`.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="rounded-full p-2 text-[#6B6B6B] hover:bg-[#F5F3F4]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0B090A]">
                    Tee Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Prime Drop 09 Oversized Tee"
                    className="w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0B090A]">
                      Price (₹) *
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0B090A]">
                      Original MRP (₹)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={form.originalPrice}
                      onChange={(e) =>
                        setForm({ ...form, originalPrice: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0B090A]">
                      Category
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          category: e.target.value as ProductCategory,
                        })
                      }
                      className="w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                    >
                      {CATEGORY_OPTIONS.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0B090A]">
                      Badge
                    </label>
                    <select
                      value={form.badge}
                      onChange={(e) =>
                        setForm({ ...form, badge: e.target.value })
                      }
                      className="w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                    >
                      {BADGE_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#0B090A]">
                    Colorway
                  </label>
                  <input
                    type="text"
                    value={form.colorway}
                    onChange={(e) =>
                      setForm({ ...form, colorway: e.target.value })
                    }
                    placeholder="Jet Black / Crimson"
                    className="w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-[#0B090A]">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm({ ...form, description: e.target.value })
                    }
                    placeholder="Heavyweight 220 GSM combed cotton oversized silhouette..."
                    className="w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/50 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                  />
                </div>

                {/* Checkboxes */}
                <div className="flex flex-wrap items-center gap-6 md:col-span-2">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0B090A]">
                    <input
                      type="checkbox"
                      checked={form.inStock}
                      onChange={(e) =>
                        setForm({ ...form, inStock: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#BA181B]"
                    />
                    In Stock
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#0B090A]">
                    <input
                      type="checkbox"
                      checked={form.isTrending}
                      onChange={(e) =>
                        setForm({ ...form, isTrending: e.target.checked })
                      }
                      className="h-4 w-4 accent-[#BA181B]"
                    />
                    Trending in Hero
                  </label>
                </div>

                {/* Hero Background Preset Picker */}
                <div className="md:col-span-2">
                  <label className="mb-2 block text-xs font-semibold text-[#0B090A]">
                    Hero Background Preset
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    {HERO_PRESETS.map((preset) => {
                      const active = form.heroBg === preset.gradient;
                      return (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() =>
                            setForm({
                              ...form,
                              heroBg: preset.gradient,
                              accentColor: preset.accent,
                            })
                          }
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                            active
                              ? 'border-[#0B090A] bg-[#0B090A] text-white'
                              : 'border-[#D3D3D3] bg-[#F5F3F4] text-[#0B090A] hover:border-[#0B090A]'
                          }`}
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full ring-1 ring-black/15"
                            style={{ backgroundColor: preset.swatch }}
                          />
                          {preset.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Image Uploads */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 md:col-span-2">
                  {/* Back Image */}
                  <div className="rounded-2xl border border-[#D3D3D3] bg-[#F5F3F4]/60 p-3.5">
                    <p className="text-xs font-semibold text-[#0B090A]">
                      Back Image (Main) *
                    </p>
                    {backPreview && (
                      <img
                        src={backPreview}
                        alt="Back preview"
                        className="my-2 h-24 w-full rounded-lg bg-white object-contain p-1"
                      />
                    )}
                    <label className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#B1A7A6] bg-white px-3 py-2 text-[11px] font-semibold text-[#0B090A] hover:border-[#BA181B]">
                      <ImagePlus className="h-3.5 w-3.5 text-[#BA181B]" />
                      {backFile ? backFile.name : 'Choose PNG'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          setBackFile(f);
                          if (f) setBackPreview(URL.createObjectURL(f));
                        }}
                      />
                    </label>
                  </div>

                  {/* Front Image */}
                  <div className="rounded-2xl border border-[#D3D3D3] bg-[#F5F3F4]/60 p-3.5">
                    <p className="text-xs font-semibold text-[#0B090A]">
                      Front Image (Hover)
                    </p>
                    {frontPreview && (
                      <img
                        src={frontPreview}
                        alt="Front preview"
                        className="my-2 h-24 w-full rounded-lg bg-white object-contain p-1"
                      />
                    )}
                    <label className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#B1A7A6] bg-white px-3 py-2 text-[11px] font-semibold text-[#0B090A] hover:border-[#BA181B]">
                      <ImagePlus className="h-3.5 w-3.5 text-[#BA181B]" />
                      {frontFile ? frontFile.name : 'Choose PNG'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          setFrontFile(f);
                          if (f) setFrontPreview(URL.createObjectURL(f));
                        }}
                      />
                    </label>
                  </div>

                  {/* Model Photo */}
                  <div className="rounded-2xl border border-[#D3D3D3] bg-[#F5F3F4]/60 p-3.5">
                    <p className="text-xs font-semibold text-[#0B090A]">
                      Model Photo (Lookbook)
                    </p>
                    {modelPreview && (
                      <img
                        src={modelPreview}
                        alt="Model preview"
                        className="my-2 h-24 w-full rounded-lg bg-white object-contain p-1"
                      />
                    )}
                    <label className="mt-2 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#B1A7A6] bg-white px-3 py-2 text-[11px] font-semibold text-[#0B090A] hover:border-[#BA181B]">
                      <ImagePlus className="h-3.5 w-3.5 text-[#BA181B]" />
                      {modelFile ? modelFile.name : 'Choose PNG'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0] || null;
                          setModelFile(f);
                          if (f) setModelPreview(URL.createObjectURL(f));
                        }}
                      />
                    </label>
                  </div>

                  {/* Extra Gallery Images */}
                  <div className="rounded-2xl border border-[#D3D3D3] bg-[#F5F3F4]/60 p-3.5">
                    <p className="text-xs font-semibold text-[#0B090A]">
                      Extra Gallery Images
                    </p>
                    <p className="mt-1 text-[11px] text-[#6B6B6B]">
                      {extraGalleryFiles.length > 0
                        ? `${extraGalleryFiles.length} file(s) queued`
                        : `${form.gallery.length} saved in gallery`}
                    </p>
                    <label className="mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#B1A7A6] bg-white px-3 py-2 text-[11px] font-semibold text-[#0B090A] hover:border-[#BA181B]">
                      <Upload className="h-3.5 w-3.5 text-[#BA181B]" />
                      Multi-file upload
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const files = Array.from(e.target.files || []);
                          setExtraGalleryFiles(files);
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-[#F5F3F4] pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="rounded-full border border-[#D3D3D3] px-5 py-2.5 text-xs font-semibold text-[#0B090A] hover:bg-[#F5F3F4]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#0B090A] px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-[#BA181B] disabled:opacity-50"
                >
                  {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  {saving ? 'Saving...' : editingId ? 'Update Tee' : 'Save Tee'}
                </button>
              </div>
            </form>
          )}

          {/* Product Management List */}
          <div className="rounded-3xl border border-[#D3D3D3] bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-[#0B090A]">
                All Products ({products.length})
              </h2>
              <span className="text-xs text-[#6B6B6B]">
                {isUsingFallback ? 'Source: Local Fallback' : 'Source: Supabase Live'}
              </span>
            </div>

            <div className="divide-y divide-[#F5F3F4]">
              {products.map((product) => {
                const isSoldOut = product.inStock === false;
                const isBusy = busyId === product.id;
                return (
                  <div
                    key={product.id}
                    className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <img
                        src={product.image}
                        alt={product.name}
                        className={`h-16 w-16 shrink-0 rounded-xl border border-[#D3D3D3] bg-[#F5F3F4] object-contain p-1.5 ${
                          isSoldOut ? 'opacity-55' : ''
                        }`}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-bold text-[#0B090A]">
                            {product.name}
                          </h3>
                          {product.isTrending && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#BA181B]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#BA181B]">
                              <Sparkles className="h-3 w-3" /> Trending (Hero)
                            </span>
                          )}
                          {isSoldOut && (
                            <span className="rounded-full bg-[#0B090A] px-2.5 py-0.5 text-[10px] font-bold text-white">
                              SOLD OUT
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-[#6B6B6B]">
                          ₹{product.price} • {product.category} •{' '}
                          {product.colorway}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      {/* 1-click In Stock / Sold Out toggle */}
                      <button
                        type="button"
                        disabled={isBusy || isUsingFallback}
                        onClick={() => void handleToggleStock(product)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                          isSoldOut
                            ? 'border-[#0B090A] bg-[#0B090A] text-white'
                            : 'border-emerald-600/30 bg-emerald-600/10 text-emerald-700 hover:bg-emerald-600/20'
                        }`}
                      >
                        {isSoldOut ? 'Sold Out' : 'In Stock'}
                      </button>

                      {/* 1-click Hero Trending toggle */}
                      <button
                        type="button"
                        disabled={isBusy || isUsingFallback}
                        onClick={() => void handleToggleTrending(product)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                          product.isTrending
                            ? 'border-[#BA181B] bg-[#BA181B] text-white'
                            : 'border-[#D3D3D3] bg-[#F5F3F4] text-[#6B6B6B] hover:border-[#0B090A] hover:text-[#0B090A]'
                        }`}
                      >
                        Hero Trending
                      </button>

                      {/* Edit button */}
                      <button
                        type="button"
                        onClick={() => openEditForm(product)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#D3D3D3] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B090A] hover:border-[#0B090A]"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>

                      {/* Delete button */}
                      <button
                        type="button"
                        disabled={isBusy || isUsingFallback}
                        onClick={() => void handleDelete(product)}
                        aria-label={`Delete ${product.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D3D3D3] bg-white text-[#6B6B6B] transition hover:border-[#BA181B] hover:text-[#BA181B] disabled:opacity-40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Success Toast */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full border border-[#D3D3D3] bg-white px-4 py-2.5 text-xs font-semibold text-[#0B090A] shadow-lg"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </AnimatePresence>
  );
}
