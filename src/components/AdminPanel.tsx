import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  CheckCircle2,
  ChevronDown,
  Edit3,
  ImagePlus,
  Loader2,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useProducts } from '../context/ProductsContext';
import { supabase } from '../lib/supabaseClient';
import type { Product, ProductCategory, TeeSize } from '../types/store';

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
const CATEGORY_OPTIONS: ProductCategory[] = [
  'Streetwear',
  'Anime',
  'Minimal',
  'Faith',
];
const ALL_SIZES: TeeSize[] = ['M', 'L', 'XL'];

interface CustomDropdownProps<T extends string> {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (val: T) => void;
}

function CustomDropdown<T extends string>({
  label,
  value,
  options,
  onChange,
}: CustomDropdownProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <label className="mb-1.5 block text-xs font-semibold text-[#0B090A]">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 px-3.5 py-2.5 text-left text-sm font-medium text-[#0B090A] transition hover:border-[#0B090A] focus:border-[#0B090A] focus:outline-none"
      >
        <span>{value}</span>
        <ChevronDown
          className={`h-4 w-4 text-[#6B6B6B] transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-xl border border-[#D3D3D3] bg-white p-1 shadow-xl"
          >
            {options.map((opt) => {
              const active = opt === value;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                    active
                      ? 'bg-[#0B090A] text-white'
                      : 'text-[#0B090A] hover:bg-[#F5F3F4]'
                  }`}
                >
                  <span>{opt}</span>
                  {active && <Check className="h-4 w-4 text-[#BA181B]" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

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
  sizeStock: Record<TeeSize, number>;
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
  sizeStock: { M: 5, L: 5, XL: 5 },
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
  const { products, loading, refreshProducts } = useProducts();

  const [form, setForm] = useState<FormState>(INITIAL_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCat, setFilterCat] = useState<'All' | ProductCategory>('All');

  const [backFile, setBackFile] = useState<File | null>(null);
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [modelFile, setModelFile] = useState<File | null>(null);
  const [extraGalleryFiles, setExtraGalleryFiles] = useState<File[]>([]);

  const [backPreview, setBackPreview] = useState<string>('');
  const [frontPreview, setFrontPreview] = useState<string>('');
  const [modelPreview, setModelPreview] = useState<string>('');

  const [saving, setSaving] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string>('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = filterCat === 'All' || p.category === filterCat;
      const textMatch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.colorway.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [products, searchQuery, filterCat]);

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
    setUploadStatus('');
    setErrorMsg(null);
  };

  const openNewForm = () => {
    resetForm();
    setShowForm(true);
  };

  const openEditForm = (product: Product) => {
    resetForm();
    setEditingId(product.id);
    const derivedSizeStock: Record<TeeSize, number> = product.sizeStock
      ? {
          M: Number(product.sizeStock.M ?? 0),
          L: Number(product.sizeStock.L ?? 0),
          XL: Number(product.sizeStock.XL ?? 0),
        }
      : {
          M: product.sizes.includes('M') ? 5 : 0,
          L: product.sizes.includes('L') ? 5 : 0,
          XL: product.sizes.includes('XL') ? 5 : 0,
        };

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
      sizeStock: derivedSizeStock,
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

  const updateSizeQty = (size: TeeSize, nextQty: number) => {
    const clamped = Math.max(0, Math.min(999, nextQty));
    setForm((prev) => ({
      ...prev,
      sizeStock: {
        ...prev.sizeStock,
        [size]: clamped,
      },
    }));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    setUploadStatus('Preparing...');

    try {
      const productId = editingId || slugifyId(form.name);
      let imageUrl = form.image;
      let frontUrl = form.frontImage;
      let modelUrl = form.modelImage;

      if (backFile) {
        setUploadStatus('Uploading back image...');
        imageUrl = await uploadToStorage(backFile, `${productId}/back`);
      }
      if (frontFile) {
        setUploadStatus('Uploading front image...');
        frontUrl = await uploadToStorage(frontFile, `${productId}/front`);
      }
      if (modelFile) {
        setUploadStatus('Uploading model photo...');
        modelUrl = await uploadToStorage(modelFile, `${productId}/model`);
      }

      if (!imageUrl) {
        throw new Error('Please upload a Back Image (Main Tee).');
      }
      if (!frontUrl) {
        frontUrl = imageUrl;
      }

      const uploadedExtras: string[] = [];
      for (let i = 0; i < extraGalleryFiles.length; i++) {
        setUploadStatus(
          `Uploading gallery ${i + 1}/${extraGalleryFiles.length}...`
        );
        const url = await uploadToStorage(
          extraGalleryFiles[i],
          `${productId}/gallery`
        );
        uploadedExtras.push(url);
      }

      setUploadStatus('Saving to Supabase...');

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

      const availableSizes = ALL_SIZES.filter(
        (s) => Number(form.sizeStock[s] ?? 0) > 0
      );
      const hasAnyStock = availableSizes.length > 0;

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
        in_stock: form.inStock && hasAnyStock,
        is_trending: form.isTrending,
        size_stock: form.sizeStock,
        sizes: availableSizes.length > 0 ? availableSizes : ['M', 'L', 'XL'],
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
      setUploadStatus('');
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 overflow-y-auto overflow-x-hidden bg-[#F5F3F4] text-[#0B090A]"
      >
        {/* Sticky Glass Header */}
        <header className="sticky top-0 z-30 border-b border-[#D3D3D3]/80 bg-white/85 backdrop-blur-md">
          <div className="mx-auto max-w-7xl px-4 py-3 sm:px-8">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B090A] text-white">
                  <ShieldCheck className="h-5 w-5 text-[#BA181B]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h1 className="font-display truncate text-sm font-bold tracking-tight sm:text-base">
                      Prime Admin
                    </h1>
                    <span className="rounded-full bg-[#0B090A] px-2 py-0.5 text-[10px] font-bold text-white">
                      {products.length}
                    </span>
                  </div>
                  <p className="truncate text-[11px] text-[#6B6B6B]">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                  onClick={openNewForm}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-[#0B090A] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#BA181B]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Tee</span>
                </motion.button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close Admin Panel"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#D3D3D3] bg-white text-[#0B090A] transition hover:border-[#BA181B] hover:text-[#BA181B]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Search & Category Filter Bar */}
            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 sm:max-w-xs">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6B6B]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search tees, colorway..."
                  className="min-h-[44px] w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/70 pl-10 pr-3.5 text-sm outline-none focus:border-[#0B090A]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {(['All', ...CATEGORY_OPTIONS] as const).map((cat) => {
                  const active = filterCat === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFilterCat(cat)}
                      className={`min-h-[36px] rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        active
                          ? 'border-[#0B090A] bg-[#0B090A] text-white'
                          : 'border-[#D3D3D3] bg-white text-[#6B6B6B] hover:border-[#0B090A] hover:text-[#0B090A]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-8 sm:py-8">
          {errorMsg && (
            <div className="rounded-2xl border border-[#BA181B]/30 bg-[#BA181B]/10 px-4 py-3 text-xs font-medium text-[#BA181B]">
              {errorMsg}
            </div>
          )}

          {/* Product List */}
          {loading && products.length === 0 ? (
            <div className="space-y-3">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-2xl border border-[#D3D3D3] bg-white p-4"
                />
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="rounded-3xl border border-[#D3D3D3] bg-white p-10 text-center">
              <p className="text-sm font-semibold text-[#0B090A]">
                {products.length === 0
                  ? 'No tees in store_products yet.'
                  : 'No tees match your filter.'}
              </p>
              <p className="mt-1 text-xs text-[#6B6B6B]">
                {products.length === 0
                  ? 'Tap "+ Add Tee" above to publish your first drop directly to Supabase.'
                  : 'Try clearing your search or selecting "All" categories.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {filteredProducts.map((product) => {
                const isSoldOut = product.inStock === false;
                const isBusy = busyId === product.id;
                const stockM = product.sizeStock?.M ?? (product.sizes.includes('M') ? 5 : 0);
                const stockL = product.sizeStock?.L ?? (product.sizes.includes('L') ? 5 : 0);
                const stockXL = product.sizeStock?.XL ?? (product.sizes.includes('XL') ? 5 : 0);

                return (
                  <div
                    key={product.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[#D3D3D3] bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
                  >
                    <div className="flex items-start gap-3.5 sm:items-center">
                      <img
                        src={product.image}
                        alt={product.name}
                        className={`h-20 w-20 shrink-0 rounded-xl border border-[#D3D3D3] bg-[#F5F3F4] object-contain p-1.5 ${
                          isSoldOut ? 'opacity-55' : ''
                        }`}
                      />
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-sm font-bold text-[#0B090A] sm:text-base">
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
                        <p className="text-xs text-[#6B6B6B]">
                          ₹{product.price} • {product.category} •{' '}
                          {product.colorway}
                        </p>
                        <div className="inline-flex items-center rounded-lg border border-[#D3D3D3]/80 bg-[#F5F3F4] px-2.5 py-1 text-[11px] font-semibold text-[#161A1D]">
                          M: {stockM} • L: {stockL} • XL: {stockXL}
                        </div>
                      </div>
                    </div>

                    {/* Touch-friendly 44px+ action controls */}
                    <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleStock(product)}
                        className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                          isSoldOut
                            ? 'border-[#0B090A] bg-[#0B090A] text-white'
                            : 'border-emerald-600/30 bg-emerald-600/10 text-emerald-700 hover:bg-emerald-600/20'
                        }`}
                      >
                        {isSoldOut ? 'Sold Out' : 'In Stock'}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleToggleTrending(product)}
                        className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                          product.isTrending
                            ? 'border-[#BA181B] bg-[#BA181B] text-white'
                            : 'border-[#D3D3D3] bg-[#F5F3F4] text-[#6B6B6B] hover:border-[#0B090A] hover:text-[#0B090A]'
                        }`}
                      >
                        Hero Trending
                      </button>

                      <button
                        type="button"
                        onClick={() => openEditForm(product)}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D3D3D3] bg-white px-3.5 py-2 text-xs font-semibold text-[#0B090A] transition hover:border-[#0B090A]"
                      >
                        <Edit3 className="h-3.5 w-3.5" /> Edit
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(product)}
                        aria-label={`Delete ${product.name}`}
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D3D3D3] bg-white px-3.5 py-2 text-xs font-semibold text-[#6B6B6B] transition hover:border-[#BA181B] hover:text-[#BA181B] disabled:opacity-40 sm:w-11 sm:px-0"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="sm:hidden">Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Slide-Up Sheet / Modal for Add & Edit Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-sm sm:items-center sm:p-4"
              onClick={() => {
                setShowForm(false);
                resetForm();
              }}
            >
              <motion.form
                initial={{ y: '100%', opacity: 0.8 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: '100%', opacity: 0.8 }}
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                onClick={(e) => e.stopPropagation()}
                onSubmit={handleSaveProduct}
                className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-3xl border border-[#D3D3D3] bg-[#F5F3F4] shadow-2xl sm:rounded-3xl"
              >
                {/* Sheet Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-[#D3D3D3] bg-white px-5 py-4 sm:px-6">
                  <div>
                    <h2 className="text-base font-bold text-[#0B090A] sm:text-lg">
                      {editingId ? 'Edit Tee' : 'Add New Tee'}
                    </h2>
                    <p className="text-[11px] text-[#6B6B6B]">
                      Saved directly to Supabase `store_products`
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      resetForm();
                    }}
                    className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#D3D3D3] bg-[#F5F3F4] text-[#0B090A] hover:border-[#BA181B] hover:text-[#BA181B]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Scrollable Form Body */}
                <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
                  {/* 1. Basic Info */}
                  <div className="space-y-4 rounded-2xl border border-[#D3D3D3] bg-white p-4 sm:p-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#A4161A]">
                      1. Basic Info
                    </h3>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#0B090A]">
                          Tee Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={form.name}
                          onChange={(e) =>
                            setForm({ ...form, name: e.target.value })
                          }
                          placeholder="Prime Drop 09 Oversized Tee"
                          className="min-h-[44px] w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#0B090A]">
                          Colorway
                        </label>
                        <input
                          type="text"
                          value={form.colorway}
                          onChange={(e) =>
                            setForm({ ...form, colorway: e.target.value })
                          }
                          placeholder="Jet Black / Crimson"
                          className="min-h-[44px] w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold text-[#0B090A]">
                        Description
                      </label>
                      <textarea
                        rows={3}
                        value={form.description}
                        onChange={(e) =>
                          setForm({ ...form, description: e.target.value })
                        }
                        placeholder="Heavyweight 220 GSM combed cotton oversized silhouette..."
                        className="w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                      />
                    </div>
                  </div>

                  {/* 2. Pricing & Category */}
                  <div className="space-y-4 rounded-2xl border border-[#D3D3D3] bg-white p-4 sm:p-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#A4161A]">
                      2. Pricing & Category
                    </h3>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#0B090A]">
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
                          className="min-h-[44px] w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                        />
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-semibold text-[#0B090A]">
                          MRP (₹)
                        </label>
                        <input
                          type="number"
                          min={1}
                          value={form.originalPrice}
                          onChange={(e) =>
                            setForm({ ...form, originalPrice: e.target.value })
                          }
                          className="min-h-[44px] w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B090A]"
                        />
                      </div>

                      <CustomDropdown
                        label="Category"
                        value={form.category}
                        options={CATEGORY_OPTIONS}
                        onChange={(val) =>
                          setForm({ ...form, category: val })
                        }
                      />

                      <CustomDropdown
                        label="Badge"
                        value={form.badge as (typeof BADGE_OPTIONS)[number]}
                        options={BADGE_OPTIONS}
                        onChange={(val) => setForm({ ...form, badge: val })}
                      />
                    </div>
                  </div>

                  {/* 3. Sizes & Piece Count */}
                  <div className="space-y-4 rounded-2xl border border-[#D3D3D3] bg-white p-4 sm:p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-[#A4161A]">
                        3. Sizes & Stock Inventory
                      </h3>
                      <span className="text-[11px] text-[#6B6B6B]">
                        0 = Unavailable
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {ALL_SIZES.map((size) => {
                        const qty = form.sizeStock[size] ?? 0;
                        const enabled = qty > 0;
                        return (
                          <div
                            key={size}
                            className={`flex flex-col justify-between gap-3 rounded-xl border p-3.5 transition ${
                              enabled
                                ? 'border-[#0B090A] bg-[#F5F3F4]/70'
                                : 'border-[#D3D3D3] bg-[#F5F3F4]/30 opacity-75'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-display text-sm font-bold text-[#0B090A]">
                                Size {size}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSizeQty(size, enabled ? 0 : 5)
                                }
                                className={`rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                                  enabled
                                    ? 'bg-emerald-600/15 text-emerald-700'
                                    : 'bg-black/10 text-black/60'
                                }`}
                              >
                                {enabled ? 'Enabled' : 'Disabled'}
                              </button>
                            </div>

                            <div className="flex items-center justify-between rounded-xl border border-[#D3D3D3] bg-white p-1">
                              <button
                                type="button"
                                aria-label={`Decrease ${size} stock`}
                                onClick={() => updateSizeQty(size, qty - 1)}
                                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#0B090A] hover:bg-[#F5F3F4]"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <input
                                type="number"
                                min={0}
                                max={999}
                                value={qty}
                                onChange={(e) =>
                                  updateSizeQty(size, Number(e.target.value))
                                }
                                className="w-12 bg-transparent text-center text-sm font-bold text-[#0B090A] outline-none"
                              />
                              <button
                                type="button"
                                aria-label={`Increase ${size} stock`}
                                onClick={() => updateSizeQty(size, qty + 1)}
                                className="flex h-10 w-10 items-center justify-center rounded-lg text-[#0B090A] hover:bg-[#F5F3F4]"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. Hero & Visibility */}
                  <div className="space-y-4 rounded-2xl border border-[#D3D3D3] bg-white p-4 sm:p-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#A4161A]">
                      4. Hero & Visibility
                    </h3>

                    <div className="flex flex-wrap items-center gap-4">
                      <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 px-4 py-2 text-xs font-semibold text-[#0B090A]">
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

                      <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 px-4 py-2 text-xs font-semibold text-[#0B090A]">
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

                    <div>
                      <p className="mb-2 text-xs font-semibold text-[#0B090A]">
                        Hero Background Preset
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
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
                              className={`inline-flex min-h-[40px] items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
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
                  </div>

                  {/* 5. Media Uploads */}
                  <div className="space-y-4 rounded-2xl border border-[#D3D3D3] bg-white p-4 sm:p-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#A4161A]">
                      5. Media Uploads
                    </h3>

                    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                      {/* Back Image */}
                      <div className="rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 p-3.5">
                        <p className="text-xs font-semibold text-[#0B090A]">
                          Back Image (Main Tee) *
                        </p>
                        {backPreview && (
                          <img
                            src={backPreview}
                            alt="Back preview"
                            className="my-2.5 h-28 w-full rounded-lg bg-white object-contain p-1.5"
                          />
                        )}
                        <label className="mt-2 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#B1A7A6] bg-white px-3 py-2 text-xs font-semibold text-[#0B090A] hover:border-[#BA181B]">
                          <ImagePlus className="h-4 w-4 text-[#BA181B]" />
                          <span className="truncate">
                            {backFile ? backFile.name : 'Choose Back PNG'}
                          </span>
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
                      <div className="rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 p-3.5">
                        <p className="text-xs font-semibold text-[#0B090A]">
                          Front Image (Hover View)
                        </p>
                        {frontPreview && (
                          <img
                            src={frontPreview}
                            alt="Front preview"
                            className="my-2.5 h-28 w-full rounded-lg bg-white object-contain p-1.5"
                          />
                        )}
                        <label className="mt-2 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#B1A7A6] bg-white px-3 py-2 text-xs font-semibold text-[#0B090A] hover:border-[#BA181B]">
                          <ImagePlus className="h-4 w-4 text-[#BA181B]" />
                          <span className="truncate">
                            {frontFile ? frontFile.name : 'Choose Front PNG'}
                          </span>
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
                      <div className="rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 p-3.5">
                        <p className="text-xs font-semibold text-[#0B090A]">
                          Model Photo (Shop the Look)
                        </p>
                        {modelPreview && (
                          <img
                            src={modelPreview}
                            alt="Model preview"
                            className="my-2.5 h-28 w-full rounded-lg bg-white object-contain p-1.5"
                          />
                        )}
                        <label className="mt-2 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#B1A7A6] bg-white px-3 py-2 text-xs font-semibold text-[#0B090A] hover:border-[#BA181B]">
                          <ImagePlus className="h-4 w-4 text-[#BA181B]" />
                          <span className="truncate">
                            {modelFile ? modelFile.name : 'Choose Model PNG'}
                          </span>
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

                      {/* Extra Gallery */}
                      <div className="flex flex-col justify-between rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 p-3.5">
                        <div>
                          <p className="text-xs font-semibold text-[#0B090A]">
                            Extra Gallery Images
                          </p>
                          <p className="mt-1 text-[11px] text-[#6B6B6B]">
                            {extraGalleryFiles.length > 0
                              ? `${extraGalleryFiles.length} new file(s) queued`
                              : `${form.gallery.length} saved in gallery`}
                          </p>
                        </div>
                        <label className="mt-3 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#B1A7A6] bg-white px-3 py-2 text-xs font-semibold text-[#0B090A] hover:border-[#BA181B]">
                          <Upload className="h-4 w-4 text-[#BA181B]" />
                          <span>Multi-file upload</span>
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
                </div>

                {/* Sticky Bottom Save Bar */}
                <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#D3D3D3] bg-white px-5 py-3.5 sm:px-6">
                  <span className="truncate text-xs font-medium text-[#6B6B6B]">
                    {saving ? uploadStatus : 'Ready to publish'}
                  </span>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        resetForm();
                      }}
                      className="min-h-[44px] rounded-full border border-[#D3D3D3] px-4 py-2 text-xs font-semibold text-[#0B090A] hover:bg-[#F5F3F4]"
                    >
                      Cancel
                    </button>
                    <motion.button
                      type="submit"
                      disabled={saving}
                      whileHover={saving ? undefined : { scale: 1.02 }}
                      whileTap={saving ? undefined : { scale: 0.95 }}
                      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#0B090A] px-6 py-2 text-xs font-semibold text-white transition hover:bg-[#BA181B] disabled:opacity-50"
                    >
                      {saving && <Loader2 className="h-4 w-4 animate-spin" />}
                      {saving ? 'Saving...' : 'Save Product'}
                    </motion.button>
                  </div>
                </div>
              </motion.form>
            </motion.div>
          )}
        </AnimatePresence>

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
