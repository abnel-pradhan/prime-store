import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  ImagePlus,
  IndianRupee,
  Loader2,
  MapPin,
  Minus,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  {
    name: 'Warm Espresso',
    swatch: '#6B4423',
    gradient: 'radial-gradient(circle at 50% 50%, #6B4423 0%, #1C110A 75%)',
    accent: '#6B4423',
  },
  {
    name: 'Champagne Sand',
    swatch: '#9C8362',
    gradient: 'radial-gradient(circle at 50% 50%, #9C8362 0%, #261F17 75%)',
    accent: '#9C8362',
  },
  {
    name: 'Deep Teal',
    swatch: '#0D9488',
    gradient: 'radial-gradient(circle at 50% 50%, #0D9488 0%, #06282B 75%)',
    accent: '#0D9488',
  },
  {
    name: 'Wine Burgundy',
    swatch: '#881337',
    gradient: 'radial-gradient(circle at 50% 50%, #881337 0%, #1F0610 75%)',
    accent: '#881337',
  },
  {
    name: 'Olive Moss',
    swatch: '#4D7C0F',
    gradient: 'radial-gradient(circle at 50% 50%, #4D7C0F 0%, #142207 75%)',
    accent: '#4D7C0F',
  },
  {
    name: 'Arctic Slate',
    swatch: '#475569',
    gradient: 'radial-gradient(circle at 50% 50%, #475569 0%, #0F172A 75%)',
    accent: '#475569',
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
const SLOT_NUMBERS = [1, 2, 3, 4, 5] as const;
const LOOKBOOK_SLOT_NUMBERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;
const ORDER_STATUSES = ['Confirmed', 'Packed', 'Shipped', 'Delivered'] as const;
type OrderStatusOption = (typeof ORDER_STATUSES)[number];
type AdminTab = 'products' | 'orders';

interface AdminOrderItem {
  productId?: string;
  name: string;
  size: string;
  quantity: number;
  price: number;
}

interface AdminOrder {
  id: string;
  order_code?: string | null;
  created_at: string;
  customer_name?: string | null;
  customer_phone?: string | null;
  shipping_address?: string | null;
  city?: string | null;
  state?: string | null;
  pincode?: string | null;
  items?: AdminOrderItem[] | null;
  total_amount?: number | null;
  total?: number | null;
  payment_status?: string | null;
  status?: string | null;
  order_status?: string | null;
  tracking_number?: string | null;
  awb_tracking_id?: string | null;
  commission_rate?: number | null;
  commission_amount?: number | null;
  commission_status?: string | null;
}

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
  showInLookbook: boolean;
  heroOrder: number;
  lookbookOrder: number;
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
  showInLookbook: false,
  heroOrder: 1,
  lookbookOrder: 1,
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

function normalizeOrderStatus(raw?: string | null): OrderStatusOption {
  const s = (raw || '').toLowerCase();
  if (s === 'delivered') return 'Delivered';
  if (s === 'shipped') return 'Shipped';
  if (s === 'packed') return 'Packed';
  return 'Confirmed';
}

export function AdminPanel({ isOpen, onClose }: AdminPanelProps) {
  const { user } = useAuth();
  const { products, loading, refreshProducts } = useProducts();

  const [activeTab, setActiveTab] = useState<AdminTab>('products');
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

  // Orders state
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [showAbandonedOrders, setShowAbandonedOrders] = useState(false);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [orderEdits, setOrderEdits] = useState<
    Record<string, { status: OrderStatusOption; tracking: string }>
  >({});
  const [savingOrderId, setSavingOrderId] = useState<string | null>(null);

  const fetchOrders = useCallback(async () => {
    setOrdersLoading(true);
    try {
      const { data, error } = await supabase
        .from('store_orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      const rows = (data || []) as AdminOrder[];
      setOrders(rows);

      const initialEdits: Record<
        string,
        { status: OrderStatusOption; tracking: string }
      > = {};
      for (const row of rows) {
        initialEdits[row.id] = {
          status: normalizeOrderStatus(row.status || row.order_status),
          tracking: row.tracking_number || row.awb_tracking_id || '',
        };
      }
      setOrderEdits(initialEdits);
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to load orders.'
      );
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && user?.email === ADMIN_EMAIL) {
      void fetchOrders();
    }
  }, [isOpen, user?.email, fetchOrders]);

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

  // Quick Stats calculations
  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => {
      const pStatus = (o.payment_status || '').toLowerCase();
      if (pStatus === 'paid') {
        return sum + Number(o.total_amount ?? o.total ?? 0);
      }
      return sum;
    }, 0);

    const pendingOrders = orders.filter((o) => {
      const pStatus = (o.payment_status || '').toLowerCase();
      if (pStatus === 'pending') return false;
      const s = (o.status || o.order_status || '').toLowerCase();
      return s !== 'delivered' && s !== 'cancelled';
    }).length;

    const lowStockAlerts = products.filter((p) => {
      if (p.inStock === false) return true;
      if (!p.sizeStock) return false;
      return ALL_SIZES.some((s) => {
        const qty = Number(p.sizeStock?.[s] ?? 0);
        return qty >= 1 && qty <= 2;
      });
    }).length;

    return {
      totalRevenue,
      pendingOrders,
      totalProducts: products.length,
      lowStockAlerts,
    };
  }, [orders, products]);

  const heroSlotsUsed = useMemo(
    () => products.filter((p) => p.isTrending).length,
    [products]
  );

  const lookbookSlotsUsed = useMemo(
    () => products.filter((p) => p.showInLookbook).length,
    [products]
  );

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

  const buildFormFromProduct = (product: Product, isClone: boolean): FormState => {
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

    return {
      id: isClone ? '' : product.id,
      name: isClone ? `${product.name} (Copy)` : product.name,
      price: String(product.price),
      originalPrice: product.originalPrice ? String(product.originalPrice) : '',
      category: product.category,
      colorway: product.colorway,
      badge: product.badge,
      description: product.description,
      inStock: product.inStock !== false,
      isTrending: isClone ? false : Boolean(product.isTrending),
      showInLookbook: isClone ? false : Boolean(product.showInLookbook),
      heroOrder: product.heroOrder ?? 1,
      lookbookOrder: product.lookbookOrder ?? 1,
      heroBg: product.heroBg || product.heroGradient || HERO_PRESETS[0].gradient,
      accentColor: product.accentColor || HERO_PRESETS[0].accent,
      sizeStock: derivedSizeStock,
      image: product.image,
      frontImage: product.frontImage || product.image,
      modelImage: product.modelImage || '',
      gallery: product.gallery || [],
    };
  };

  const openEditForm = (product: Product) => {
    resetForm();
    setEditingId(product.id);
    setForm(buildFormFromProduct(product, false));
    setBackPreview(product.image);
    setFrontPreview(product.frontImage || product.image);
    setModelPreview(product.modelImage || '');
    setShowForm(true);
  };

  const openCloneForm = (product: Product) => {
    resetForm();
    setEditingId(null);
    setForm(buildFormFromProduct(product, true));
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
      const updatePayload: Record<string, unknown> = {
        is_trending: nextTrending,
      };
      if (!nextTrending) {
        updatePayload.hero_order = 99;
      }
      const { error } = await supabase
        .from('store_products')
        .update(updatePayload)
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

  const handleToggleLookbook = async (product: Product) => {
    setBusyId(product.id);
    setErrorMsg(null);
    const nextLookbook = !product.showInLookbook;
    try {
      const updatePayload: Record<string, unknown> = {
        show_in_lookbook: nextLookbook,
      };
      if (!nextLookbook) {
        updatePayload.lookbook_order = 99;
      }
      const { error } = await supabase
        .from('store_products')
        .update(updatePayload)
        .eq('id', product.id);
      if (error) throw error;
      await refreshProducts();
      setToast(
        `${product.name} ${nextLookbook ? 'added to' : 'removed from'} Shop the Look`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not update Lookbook flag.'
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
        slide_number: form.isTrending
          ? String(form.heroOrder).padStart(2, '0')
          : String(products.length + 1).padStart(2, '0'),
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
        show_in_lookbook: form.showInLookbook,
        hero_order: form.isTrending ? form.heroOrder : 99,
        lookbook_order: form.showInLookbook ? form.lookbookOrder : 99,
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

  const handleSaveOrderUpdate = async (order: AdminOrder) => {
    const edit = orderEdits[order.id];
    if (!edit) return;
    setSavingOrderId(order.id);
    setErrorMsg(null);
    try {
      const shouldApproveCommission =
        edit.status === 'Delivered' && (order.commission_amount ?? 0) > 0;

      const updatePayload: Record<string, unknown> = {
        status: edit.status,
        tracking_number: edit.tracking.trim() || null,
      };
      if (shouldApproveCommission) {
        updatePayload.commission_status = 'approved';
      }

      const { error } = await supabase
        .from('store_orders')
        .update(updatePayload)
        .eq('id', order.id);

      if (error) throw error;

      setOrders((prev) =>
        prev.map((o) =>
          o.id === order.id
            ? {
                ...o,
                status: edit.status,
                tracking_number: edit.tracking.trim() || null,
                commission_status: shouldApproveCommission
                  ? 'approved'
                  : o.commission_status,
              }
            : o
        )
      );
      setToast(
        `Order ${order.order_code || order.id.slice(0, 8)} updated to ${edit.status}`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to update order.'
      );
    } finally {
      setSavingOrderId(null);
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
              <div className="flex min-w-0 items-center gap-3">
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
                {activeTab === 'products' ? (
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
                ) : (
                  <button
                    type="button"
                    onClick={() => void fetchOrders()}
                    disabled={ordersLoading}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#D3D3D3] bg-white px-4 py-2 text-xs font-semibold text-[#0B090A] transition hover:border-[#0B090A] disabled:opacity-50"
                  >
                    <RefreshCw
                      className={`h-3.5 w-3.5 ${ordersLoading ? 'animate-spin' : ''}`}
                    />
                    <span>Refresh</span>
                  </button>
                )}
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

            {/* 2-Tab Switcher */}
            <div className="mt-3 flex items-center gap-2 border-t border-[#F5F3F4] pt-3">
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'products'
                    ? 'bg-[#0B090A] text-white'
                    : 'bg-[#F5F3F4] text-[#6B6B6B] hover:text-[#0B090A]'
                }`}
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Products ({products.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'orders'
                    ? 'bg-[#0B090A] text-white'
                    : 'bg-[#F5F3F4] text-[#6B6B6B] hover:text-[#0B090A]'
                }`}
              >
                <Package className="h-3.5 w-3.5" />
                Orders
                {stats.pendingOrders > 0 && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      activeTab === 'orders'
                        ? 'bg-[#BA181B] text-white'
                        : 'bg-[#BA181B]/15 text-[#BA181B]'
                    }`}
                  >
                    {stats.pendingOrders}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-8 sm:py-7">
          {/* Quick Stats Strip (2x2 on mobile, 4 cols on desktop) */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <div className="rounded-2xl border border-[#D3D3D3] bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between text-[#6B6B6B]">
                <span className="text-[11px] font-semibold uppercase tracking-wider">
                  Total Revenue
                </span>
                <IndianRupee className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="mt-2 font-display text-lg font-bold text-[#0B090A] sm:text-xl">
                ₹{stats.totalRevenue.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="rounded-2xl border border-[#D3D3D3] bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between text-[#6B6B6B]">
                <span className="text-[11px] font-semibold uppercase tracking-wider">
                  Pending Orders
                </span>
                <Clock className="h-4 w-4 text-[#BA181B]" />
              </div>
              <p className="mt-2 font-display text-lg font-bold text-[#0B090A] sm:text-xl">
                {stats.pendingOrders}
              </p>
            </div>

            <div className="rounded-2xl border border-[#D3D3D3] bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between text-[#6B6B6B]">
                <span className="text-[11px] font-semibold uppercase tracking-wider">
                  Total Products
                </span>
                <ShoppingBag className="h-4 w-4 text-[#0B090A]" />
              </div>
              <p className="mt-2 font-display text-lg font-bold text-[#0B090A] sm:text-xl">
                {stats.totalProducts}
              </p>
            </div>

            <div className="rounded-2xl border border-[#D3D3D3] bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between text-[#6B6B6B]">
                <span className="text-[11px] font-semibold uppercase tracking-wider">
                  Low Stock Alerts
                </span>
                <AlertTriangle
                  className={`h-4 w-4 ${
                    stats.lowStockAlerts > 0 ? 'text-amber-500' : 'text-[#6B6B6B]'
                  }`}
                />
              </div>
              <p className="mt-2 font-display text-lg font-bold text-[#0B090A] sm:text-xl">
                {stats.lowStockAlerts}
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-2xl border border-[#BA181B]/30 bg-[#BA181B]/10 px-4 py-3 text-xs font-medium text-[#BA181B]">
              {errorMsg}
            </div>
          )}

          {activeTab === 'products' ? (
            <>
              {/* Search & Category Filter Bar */}
              <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6B6B]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search tees, colorway..."
                    className="min-h-[44px] w-full rounded-xl border border-[#D3D3D3] bg-white pl-10 pr-3.5 text-sm outline-none focus:border-[#0B090A]"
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
                    const stockM =
                      product.sizeStock?.M ?? (product.sizes.includes('M') ? 5 : 0);
                    const stockL =
                      product.sizeStock?.L ?? (product.sizes.includes('L') ? 5 : 0);
                    const stockXL =
                      product.sizeStock?.XL ??
                      (product.sizes.includes('XL') ? 5 : 0);

                    return (
                      <div
                        key={product.id}
                        className="flex flex-col gap-4 rounded-2xl border border-[#D3D3D3] bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between lg:p-5"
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
                                  <Sparkles className="h-3 w-3" /> Hero #
                                  {product.heroOrder ?? '—'}
                                </span>
                              )}
                              {product.showInLookbook && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#0B090A]/10 px-2.5 py-0.5 text-[10px] font-bold text-[#0B090A]">
                                  <Eye className="h-3 w-3" /> Lookbook #
                                  {product.lookbookOrder ?? '—'}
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
                            className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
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
                            className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                              product.isTrending
                                ? 'border-[#BA181B] bg-[#BA181B] text-white'
                                : 'border-[#D3D3D3] bg-[#F5F3F4] text-[#6B6B6B] hover:border-[#0B090A] hover:text-[#0B090A]'
                            }`}
                          >
                            Hero Trending
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleToggleLookbook(product)}
                            className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${
                              product.showInLookbook
                                ? 'border-[#0B090A] bg-[#0B090A] text-white'
                                : 'border-[#D3D3D3] bg-[#F5F3F4] text-[#6B6B6B] hover:border-[#0B090A] hover:text-[#0B090A]'
                            }`}
                          >
                            Lookbook
                          </button>

                          <button
                            type="button"
                            onClick={() => openCloneForm(product)}
                            title="Clone tee"
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D3D3D3] bg-white px-3 py-2 text-xs font-semibold text-[#0B090A] transition hover:border-[#0B090A]"
                          >
                            <Copy className="h-3.5 w-3.5" /> Clone
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditForm(product)}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D3D3D3] bg-white px-3 py-2 text-xs font-semibold text-[#0B090A] transition hover:border-[#0B090A]"
                          >
                            <Edit3 className="h-3.5 w-3.5" /> Edit
                          </button>

                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void handleDelete(product)}
                            aria-label={`Delete ${product.name}`}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D3D3D3] bg-white px-3 py-2 text-xs font-semibold text-[#6B6B6B] transition hover:border-[#BA181B] hover:text-[#BA181B] disabled:opacity-40 sm:w-11 sm:px-0"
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
            </>
          ) : (
            /* Orders Management Tab */
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-[#6B6B6B]">
                  Showing{' '}
                  {
                    orders.filter(
                      (o) =>
                        showAbandonedOrders ||
                        (o.payment_status || '').toLowerCase() !== 'pending'
                    ).length
                  }{' '}
                  order(s)
                </p>
                <button
                  type="button"
                  onClick={() => setShowAbandonedOrders((prev) => !prev)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    showAbandonedOrders
                      ? 'border-[#0B090A] bg-[#0B090A] text-white'
                      : 'border-[#D3D3D3] bg-white text-[#6B6B6B] hover:border-[#0B090A]'
                  }`}
                >
                  {showAbandonedOrders
                    ? 'Hiding Abandoned: Off'
                    : 'Show Unpaid / Abandoned'}
                </button>
              </div>

              {ordersLoading && orders.length === 0 ? (
                <div className="space-y-3">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-40 animate-pulse rounded-2xl border border-[#D3D3D3] bg-white p-5"
                    />
                  ))}
                </div>
              ) : orders.filter(
                  (o) =>
                    showAbandonedOrders ||
                    (o.payment_status || '').toLowerCase() !== 'pending'
                ).length === 0 ? (
                <div className="rounded-3xl border border-[#D3D3D3] bg-white p-10 text-center">
                  <p className="text-sm font-semibold text-[#0B090A]">
                    No paid orders found in store_orders yet.
                  </p>
                </div>
              ) : (
                orders
                  .filter(
                    (o) =>
                      showAbandonedOrders ||
                      (o.payment_status || '').toLowerCase() !== 'pending'
                  )
                  .map((order) => {
                    const isAbandoned =
                      (order.payment_status || '').toLowerCase() === 'pending';
                    const edit = orderEdits[order.id] ?? {
                      status: normalizeOrderStatus(
                        order.status || order.order_status
                      ),
                      tracking:
                        order.tracking_number || order.awb_tracking_id || '',
                    };
                    const isSaving = savingOrderId === order.id;

                    return (
                      <div
                        key={order.id}
                        className={`rounded-2xl border bg-white p-4 shadow-sm sm:p-6 ${
                          isAbandoned
                            ? 'border-amber-500/40 opacity-80'
                            : 'border-[#D3D3D3]'
                        }`}
                      >
                        {/* Order Header */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F5F3F4] pb-3.5">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display text-sm font-bold text-[#0B090A]">
                                {order.order_code ||
                                  `#${order.id.slice(0, 8).toUpperCase()}`}
                              </span>
                              <span
                                className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                                  isAbandoned
                                    ? 'bg-amber-500/15 text-amber-800'
                                    : 'bg-emerald-600/10 text-emerald-700'
                                }`}
                              >
                                {isAbandoned
                                  ? 'Unpaid / Abandoned'
                                  : order.payment_status || 'Paid'}
                              </span>
                            {(order.commission_amount ?? 0) > 0 && (
                              <span className="rounded-full bg-[#BA181B]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#BA181B]">
                                Affiliate: ₹{order.commission_amount} ({order.commission_rate ?? 0}% • {order.commission_status || 'pending'})
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-[#6B6B6B]">
                            {new Date(order.created_at).toLocaleString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>

                        <div className="text-right">
                          <span className="font-display text-lg font-bold text-[#0B090A]">
                            ₹{order.total_amount ?? order.total ?? 0}
                          </span>
                        </div>
                      </div>

                      {/* Customer & Items Grid */}
                      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-12">
                        {/* Customer & Address */}
                        <div className="space-y-2 rounded-xl border border-[#D3D3D3]/60 bg-[#F5F3F4]/50 p-3.5 text-xs lg:col-span-5">
                          <p className="font-bold text-[#0B090A]">
                            {order.customer_name || 'Customer'}
                          </p>
                          {order.customer_phone && (
                            <p className="flex items-center gap-1.5 text-[#6B6B6B]">
                              <Phone className="h-3.5 w-3.5 text-[#BA181B]" />
                              +91 {order.customer_phone}
                            </p>
                          )}
                          {order.shipping_address && (
                            <p className="flex items-start gap-1.5 leading-relaxed text-[#6B6B6B]">
                              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#BA181B]" />
                              <span>
                                {order.shipping_address}
                                {order.city ? `, ${order.city}` : ''}
                                {order.state ? `, ${order.state}` : ''}
                                {order.pincode ? ` - ${order.pincode}` : ''}
                              </span>
                            </p>
                          )}
                        </div>

                        {/* Ordered Items */}
                        <div className="space-y-2 rounded-xl border border-[#D3D3D3]/60 bg-[#F5F3F4]/50 p-3.5 text-xs lg:col-span-7">
                          <p className="font-bold uppercase tracking-wider text-[#6B6B6B]">
                            Items Ordered
                          </p>
                          <div className="space-y-1.5">
                            {(order.items || []).map((item, idx) => (
                              <div
                                key={`${item.name}-${idx}`}
                                className="flex items-center justify-between gap-2 border-b border-black/5 pb-1.5 last:border-b-0 last:pb-0"
                              >
                                <span className="font-semibold text-[#0B090A]">
                                  {item.productId ? (
                                    <a
                                      href={`/?product=${encodeURIComponent(item.productId)}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[#0B090A] underline-offset-2 hover:text-[#BA181B] hover:underline"
                                    >
                                      {item.name}
                                      <ExternalLink className="h-3 w-3 shrink-0 text-[#BA181B]" />
                                    </a>
                                  ) : (
                                    item.name
                                  )}{' '}
                                  <span className="font-normal text-[#6B6B6B]">
                                    (Size {item.size} × {item.quantity})
                                  </span>
                                </span>
                                <span className="font-bold text-[#0B090A]">
                                  ₹{item.price * item.quantity}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Fulfillment Controls: Status Pills + Tracking Input */}
                      <div className="mt-4 flex flex-col gap-3 border-t border-[#F5F3F4] pt-4 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {ORDER_STATUSES.map((st) => {
                            const active = edit.status === st;
                            return (
                              <button
                                key={st}
                                type="button"
                                onClick={() =>
                                  setOrderEdits((prev) => ({
                                    ...prev,
                                    [order.id]: { ...edit, status: st },
                                  }))
                                }
                                className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-semibold transition ${
                                  active
                                    ? 'border-[#0B090A] bg-[#0B090A] text-white'
                                    : 'border-[#D3D3D3] bg-white text-[#6B6B6B] hover:border-[#0B090A] hover:text-[#0B090A]'
                                }`}
                              >
                                {st}
                              </button>
                            );
                          })}
                        </div>

                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                          <div className="relative flex-1 sm:w-60">
                            <Truck className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6B6B6B]" />
                            <input
                              type="text"
                              value={edit.tracking}
                              onChange={(e) =>
                                setOrderEdits((prev) => ({
                                  ...prev,
                                  [order.id]: {
                                    ...edit,
                                    tracking: e.target.value,
                                  },
                                }))
                              }
                              placeholder="Tracking / AWB number"
                              className="min-h-[44px] w-full rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 pl-9 pr-3 text-xs font-medium text-[#0B090A] outline-none focus:border-[#0B090A]"
                            />
                          </div>

                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => void handleSaveOrderUpdate(order)}
                            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#BA181B] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#A4161A] disabled:opacity-50"
                          >
                            {isSaving && (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            )}
                            Save Update
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Slide-Up Sheet / Modal for Add, Edit & Clone Form */}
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

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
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
                        label="Badge"
                        value={form.badge as (typeof BADGE_OPTIONS)[number]}
                        options={BADGE_OPTIONS}
                        onChange={(val) => setForm({ ...form, badge: val })}
                      />
                    </div>

                    {/* Quick-Tap Category Pills */}
                    <div>
                      <label className="mb-2 block text-xs font-semibold text-[#0B090A]">
                        Category
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {CATEGORY_OPTIONS.map((cat) => {
                          const active = form.category === cat;
                          return (
                            <button
                              key={cat}
                              type="button"
                              onClick={() =>
                                setForm({ ...form, category: cat })
                              }
                              className={`min-h-[42px] rounded-full border px-4 py-2 text-xs font-semibold transition ${
                                active
                                  ? 'border-[#0B090A] bg-[#0B090A] text-white shadow-sm'
                                  : 'border-[#D3D3D3] bg-[#F5F3F4]/60 text-[#0B090A] hover:border-[#0B090A]'
                              }`}
                            >
                              {cat}
                            </button>
                          );
                        })}
                      </div>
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

                    <div className="flex flex-wrap items-center gap-3">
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

                      <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-xl border border-[#D3D3D3] bg-[#F5F3F4]/60 px-4 py-2 text-xs font-semibold text-[#0B090A]">
                        <input
                          type="checkbox"
                          checked={form.showInLookbook}
                          onChange={(e) =>
                            setForm({
                              ...form,
                              showInLookbook: e.target.checked,
                            })
                          }
                          className="h-4 w-4 accent-[#BA181B]"
                        />
                        Show in Shop the Look
                      </label>
                    </div>

                    {/* Hero Slot (1-5) */}
                    {form.isTrending && (
                      <div className="rounded-xl border border-[#BA181B]/25 bg-[#BA181B]/5 p-3.5">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-bold text-[#0B090A]">
                            Hero Slot (1–5)
                          </span>
                          <span className="text-[11px] font-semibold text-[#BA181B]">
                            {heroSlotsUsed} / 5 Hero Slots Used
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {SLOT_NUMBERS.map((slot) => {
                            const active = form.heroOrder === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() =>
                                  setForm({ ...form, heroOrder: slot })
                                }
                                className={`h-10 w-10 rounded-full border text-xs font-bold transition ${
                                  active
                                    ? 'border-[#BA181B] bg-[#BA181B] text-white'
                                    : 'border-[#D3D3D3] bg-white text-[#0B090A] hover:border-[#0B090A]'
                                }`}
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Lookbook Slot (1-10) */}
                    {form.showInLookbook && (
                      <div className="rounded-xl border border-[#0B090A]/20 bg-[#F5F3F4] p-3.5">
                        <div className="mb-2.5 flex items-center justify-between">
                          <span className="text-xs font-bold text-[#0B090A]">
                            Lookbook Slot (1–10)
                          </span>
                          <span className="text-[11px] font-semibold text-[#0B090A]">
                            {lookbookSlotsUsed} / 10 Lookbook Slots Used
                          </span>
                        </div>
                        <div className="grid grid-cols-5 gap-2 sm:w-fit">
                          {LOOKBOOK_SLOT_NUMBERS.map((slot) => {
                            const active = form.lookbookOrder === slot;
                            return (
                              <button
                                key={slot}
                                type="button"
                                onClick={() =>
                                  setForm({ ...form, lookbookOrder: slot })
                                }
                                className={`h-10 w-10 rounded-full border text-xs font-bold transition ${
                                  active
                                    ? 'border-[#0B090A] bg-[#0B090A] text-white'
                                    : 'border-[#D3D3D3] bg-white text-[#0B090A] hover:border-[#0B090A]'
                                }`}
                              >
                                {slot}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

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
