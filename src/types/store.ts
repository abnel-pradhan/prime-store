export type TeeSize = 'M' | 'L' | 'XL';

export type ProductCategory = 'Streetwear' | 'Anime' | 'Minimal' | 'Faith';

export interface FabricSpec {
  label: string;
  value: string;
}

export interface EditorialHeadline {
  before: string;
  italic: string;
  after: string;
  secondLine: string;
}

export interface Product {
  id: string;
  slideNumber: string;
  badge: string;
  rating: string;
  name: string;
  headline: EditorialHeadline;
  subtitle: string;
  shortSpec: string;
  price: number;
  originalPrice?: number;
  colorway: string;
  heroGradient: string;
  accentColor: string;
  fabric: string;
  printTech: string;
  fit: string;
  description: string;
  image: string;
  frontImage: string;
  modelImage?: string;
  gallery: string[];
  isTrending?: boolean;
  showInLookbook?: boolean;
  heroOrder?: number;
  lookbookOrder?: number;
  inStock?: boolean;
  sizeStock?: Record<TeeSize, number>;
  heroBg?: string;
  sizes: TeeSize[];
  specs: FabricSpec[];
  stockNote: string;
  category: ProductCategory;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  size: TeeSize;
  quantity: number;
  colorway: string;
}

export type UpiApp = 'GPay' | 'PhonePe' | 'Paytm' | 'UPI ID';

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  address: string;
  pincode: string;
  upiApp: UpiApp;
}

export interface OrderRecord {
  orderId: string;
  createdAt: string;
  items: CartItem[];
  subtotal: number;
  referralCode: string | null;
  customer: CheckoutFormData;
  paymentMethod: 'UPI / Prepaid';
  status: 'Payment Confirmed' | 'Packed for Dispatch' | 'In Transit';
}
