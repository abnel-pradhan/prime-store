import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { supabase } from '../lib/supabaseClient';
import type { Product, ProductCategory, TeeSize } from '../types/store';

export interface DbStoreProductRow {
  id: string;
  slide_number?: string | null;
  badge?: string | null;
  rating?: string | null;
  name: string;
  headline?: Product['headline'] | null;
  subtitle?: string | null;
  short_spec?: string | null;
  price: number;
  original_price?: number | null;
  colorway?: string | null;
  hero_gradient?: string | null;
  hero_bg?: string | null;
  accent_color?: string | null;
  fabric?: string | null;
  print_tech?: string | null;
  fit?: string | null;
  description?: string | null;
  image: string;
  front_image?: string | null;
  model_image?: string | null;
  gallery?: string[] | null;
  is_trending?: boolean | null;
  show_in_lookbook?: boolean | null;
  hero_order?: number | null;
  lookbook_order?: number | null;
  in_stock?: boolean | null;
  size_stock?: Record<TeeSize, number> | null;
  sizes?: TeeSize[] | null;
  specs?: Product['specs'] | null;
  stock_note?: string | null;
  category?: ProductCategory | null;
  created_at?: string;
}

const DEFAULT_HEADLINE: Product['headline'] = {
  before: 'Heavyweight',
  italic: 'style',
  after: 'built for',
  secondLine: 'everyday wear',
};

const DEFAULT_SPECS: Product['specs'] = [
  { label: 'Fabric Weight', value: '220 GSM 100% Combed Cotton' },
  { label: 'Print Spec', value: 'HD DTF Print (Crack-Resistant)' },
  { label: 'Silhouette', value: 'Oversized Boxy Drop-Shoulder' },
  { label: 'Finish', value: 'Bio-Washed & Pre-Shrunk' },
];

export function mapDbRowToProduct(row: DbStoreProductRow, index: number): Product {
  const heroBg =
    row.hero_bg ||
    row.hero_gradient ||
    'radial-gradient(circle at 50% 50%, #2563EB 0%, #0B1938 75%)';
  const gallery =
    Array.isArray(row.gallery) && row.gallery.length > 0
      ? row.gallery
      : [row.image, row.front_image || row.image, row.model_image].filter(
          (v): v is string => Boolean(v)
        );

  const sizeStock: Record<TeeSize, number> | undefined =
    row.size_stock && typeof row.size_stock === 'object'
      ? {
          M: Number(row.size_stock.M ?? 0),
          L: Number(row.size_stock.L ?? 0),
          XL: Number(row.size_stock.XL ?? 0),
        }
      : undefined;

  const derivedSizes: TeeSize[] =
    Array.isArray(row.sizes) && row.sizes.length > 0
      ? row.sizes
      : sizeStock
        ? (['M', 'L', 'XL'] as TeeSize[]).filter((s) => sizeStock[s] > 0)
        : ['M', 'L', 'XL'];

  return {
    id: row.id,
    slideNumber: row.slide_number || String(index + 1).padStart(2, '0'),
    badge: row.badge || 'NEW',
    rating: row.rating || '4.9',
    name: row.name,
    headline: row.headline || DEFAULT_HEADLINE,
    subtitle:
      row.subtitle ||
      row.description ||
      'Structured 220 GSM combed cotton with crisp HD DTF artwork.',
    shortSpec: row.short_spec || '220 GSM Combed Cotton • Oversized Fit',
    price: Number(row.price),
    originalPrice:
      row.original_price != null ? Number(row.original_price) : undefined,
    colorway: row.colorway || 'Jet Black',
    heroGradient: row.hero_gradient || heroBg,
    heroBg,
    accentColor: row.accent_color || '#BA181B',
    fabric: row.fabric || '220 GSM 100% Combed Cotton',
    printTech: row.print_tech || 'HD DTF Print',
    fit: row.fit || 'Boxy Drop-Shoulder Oversized',
    description:
      row.description ||
      'Cut for an effortless boxy streetwear silhouette from 100% combed cotton.',
    image: row.image,
    frontImage: row.front_image || row.image,
    modelImage: row.model_image || undefined,
    gallery,
    isTrending: Boolean(row.is_trending),
    showInLookbook: Boolean(row.show_in_lookbook),
    heroOrder: row.hero_order != null ? Number(row.hero_order) : undefined,
    lookbookOrder:
      row.lookbook_order != null ? Number(row.lookbook_order) : 99,
    inStock: row.in_stock !== false,
    sizeStock,
    sizes: derivedSizes.length > 0 ? derivedSizes : ['M', 'L', 'XL'],
    specs:
      Array.isArray(row.specs) && row.specs.length > 0
        ? row.specs
        : DEFAULT_SPECS,
    stockNote: row.stock_note || 'Dispatches within 24–48 hrs',
    category: row.category || 'Streetwear',
  };
}

interface ProductsContextType {
  products: Product[];
  loading: boolean;
  refreshProducts: () => Promise<void>;
}

const ProductsContext = createContext<ProductsContextType | undefined>(
  undefined
);

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshProducts = useCallback(async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('store_products')
        .select('*')
        .order('created_at', { ascending: true });

      if (error || !data) {
        setProducts([]);
      } else {
        const mapped = (data as DbStoreProductRow[]).map((row, idx) =>
          mapDbRowToProduct(row, idx)
        );
        setProducts(mapped);
      }
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProducts();
  }, [refreshProducts]);

  return (
    <ProductsContext.Provider value={{ products, loading, refreshProducts }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) {
    throw new Error('useProducts must be used inside ProductsProvider');
  }
  return ctx;
}
