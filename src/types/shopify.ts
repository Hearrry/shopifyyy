export type BagCategory =
  | 'All'
  | 'Totes'
  | 'Shoulder'
  | 'Top Handle'
  | 'Crossbody'
  | 'Evening & Mini';

export type MaterialFilter =
  | 'All'
  | 'Smooth Calfskin'
  | 'Pebbled & Grained'
  | 'Suede & Woven'
  | 'Croc-Embossed'
  | 'Silk & Metallic';

export type SortOption =
  | 'featured'
  | 'bestsellers'
  | 'newest'
  | 'price-asc'
  | 'price-desc';

export type CurrencyCode = 'USD' | 'EUR' | 'GBP';

export interface ProductVariant {
  id: string; // Shopify GID format e.g. gid://shopify/ProductVariant/1001
  sku: string;
  colorName: string;
  colorHex: string;
  price: number;
  compareAtPrice?: number;
  inventoryQty: number;
  availableForSale: boolean;
}

export interface ProductReview {
  id: string;
  author: string;
  location: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verified: boolean;
}

export interface ProductDimensions {
  widthCm: number;
  heightCm: number;
  depthCm: number;
  strapDropCm: string;
  weightGrams: number;
  fits: string[];
}

export interface Product {
  id: string; // Shopify GID format e.g. gid://shopify/Product/1
  index: number;
  handle: string;
  title: string;
  subtitle: string;
  vendor: string;
  category: Exclude<BagCategory, 'All'>;
  materialGroup: Exclude<MaterialFilter, 'All'>;
  badge?: 'Icon' | 'Bestseller' | 'New Season' | 'Atelier Pick' | 'Limited' | 'Evening' | 'Signature' | 'Essential' | 'Haute';
  price: number;
  compareAtPrice?: number;
  primaryColor: string;
  description: string;
  leatherOrigin: string;
  hardware: string;
  lining: string;
  careInstructions: string[];
  dimensions: ProductDimensions;
  images: {
    src: string;
    alt: string;
    label?: string;
  }[];
  variants: ProductVariant[];
  tags: string[];
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  isNew?: boolean;
  isBestseller?: boolean;
  featuredRank: number;
}

export interface CartItem {
  key: string; // variant.id + monogram
  productId: string;
  handle: string;
  title: string;
  subtitle: string;
  category: string;
  image: string;
  variant: ProductVariant;
  quantity: number;
  monogram?: string;
}

export interface CollectionMeta {
  id: BagCategory;
  label: string;
  shortDesc: string;
  coverImage: string;
}

export interface OrderRecord {
  orderNumber: string;
  createdAt: string;
  email: string;
  customerName: string;
  address: string;
  city: string;
  country: string;
  shippingMethod: string;
  items: CartItem[];
  subtotal: number;
  discountCode?: string;
  discountAmount: number;
  shippingCost: number;
  total: number;
  currency: CurrencyCode;
  giftWrap: boolean;
  giftNote?: string;
}
