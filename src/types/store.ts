export type GenderAudience = 'men' | 'women' | 'unisex' | 'kids';

export type CategorySlug =
  | 'mens-jackets'
  | 'womens-coats'
  | 'hoodies'
  | 'sweaters'
  | 'shawls'
  | 'caps-scarves'
  | 'gloves-socks'
  | 'thermals'
  | 'kids-winter'
  | 'winter-boots'
  | 'combos';

export type ArtworkVariant =
  | 'denim-sherpa'
  | 'cable-sweater'
  | 'leather-biker'
  | 'zip-fleece'
  | 'thermal-set'
  | 'corduroy-shirt'
  | 'pashmina-shawl'
  | 'knit-cardigan'
  | 'women-parka'
  | 'velvet-kurti'
  | 'women-turtleneck'
  | 'beanie-cap'
  | 'wool-muffler'
  | 'touch-gloves'
  | 'thermal-socks'
  | 'kids-hoodie'
  | 'winter-boots'
  | 'combo-couple-hoodie'
  | 'combo-men-pack'
  | 'combo-women-shawl'
  | 'combo-family-set';

export interface Product {
  id: string;
  title: string;
  subtitle?: string;
  gender: GenderAudience;
  category: CategorySlug;
  categoryLabel: string;
  brand: string;
  price: number;
  costPrice?: number;
  originalPrice?: number;
  image?: string;
  artwork?: ArtworkVariant;
  badgeText?: string; // e.g., 'Best Selling', 'Offered Items', 'Free Delivery'
  discountBadge?: string; // e.g., '300tk'
  savePercent?: number;
  isCombo?: boolean;
  sizes: string[];
  colors: { name: string; hex: string }[];
  description: string;
  fabric: string;
  stock: number;
  sections: (
    | 'top-selling'
    | 'mens-collection'
    | 'combo-deals'
    | 'womens-collection'
    | 'accessories'
    | 'just-for-you'
  )[];
}

export interface CategoryItem {
  slug: CategorySlug;
  label: string;
  genderLabel: string;
}

export interface BrandItem {
  id: string;
  name: string;
  tagline: string;
}

export interface ReviewItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  avatarBg: string;
  initials: string;
}

export interface NavCategoryItem {
  label: string;
  category?: CategorySlug;
  gender?: GenderAudience;
  subItems?: { label: string; category: CategorySlug; gender?: GenderAudience }[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Packing'
  | 'On the Way'
  | 'Delivered'
  | 'Returned'
  | 'Denied';

export interface OrderRecord {
  orderId: string;
  customerName: string;
  phone: string;
  address: string;
  city: 'Dhaka' | 'Outside Dhaka';
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  productCost?: number;
  returnCost?: number;
  returnReason?: string;
  createdAt: string;
  status: OrderStatus;
}
