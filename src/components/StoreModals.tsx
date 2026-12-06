import React, { useState } from 'react';
import {
  CheckCircle2,
  Heart,
  Minus,
  Package,
  PhoneCall,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { CartItem, OrderRecord, Product } from '../types/store';
import { ProductVisual } from './ProductArtwork';

/* =========================================================
   1. Product Detail & Size/Color Selector Modal
   ========================================================= */
interface ProductDetailModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, color: string, qty: number) => void;
  onBuyNow: (product: Product, size: string, color: string, qty: number) => void;
  onToggleWishlist: (productId: string) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  isWishlisted,
  onClose,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
}) => {
  const [selectedSize, setSelectedSize] = useState<string>(product?.sizes[0] || 'M');
  const [selectedColor, setSelectedColor] = useState<string>(
    product?.colors[0]?.name || 'Default'
  );
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const activeSize = product.sizes.includes(selectedSize) ? selectedSize : product.sizes[0];
  const activeColor = product.colors.some((c) => c.name === selectedColor)
    ? selectedColor
    : product.colors[0]?.name || 'Default';

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-3xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-2 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-700 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Visual */}
        <div className="bg-[#fafafa] p-6 flex items-center justify-center border-b md:border-b-0 md:border-r border-gray-100">
          <div className="w-full max-w-[290px] aspect-square bg-white rounded-lg p-3 flex items-center justify-center">
            <ProductVisual
              image={product.image}
              artwork={product.artwork}
              title={product.title}
              className="w-full h-full"
            />
          </div>
        </div>

        {/* Right Purchase Controls */}
        <div className="p-6 flex flex-col justify-between">
          <div>
            <div className="text-xs font-medium text-[#6b7280]">
              {product.brand} ·{' '}
              {product.gender === 'men'
                ? "Men's Collection"
                : product.gender === 'women'
                  ? "Women's Collection"
                  : product.gender === 'kids'
                    ? "Kids' Collection"
                    : 'Unisex Collection'}
            </div>

            <h2 className="mt-1 text-xl font-bold text-[#111827] leading-snug">
              {product.title}
            </h2>

            <div className="mt-3 flex items-baseline gap-3">
              <span className="text-2xl font-bold text-[#f48221] tabular-nums">
                ৳{product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-base text-gray-400 line-through tabular-nums">
                  ৳{product.originalPrice.toLocaleString()}
                </span>
              )}
              {product.savePercent && (
                <span className="bg-[#92c83e] text-[#111827] text-xs font-semibold px-2 py-0.5 rounded-full">
                  Save {product.savePercent}%
                </span>
              )}
            </div>

            <p className="mt-3 text-sm text-[#4b5563] leading-relaxed">
              {product.description}
            </p>
            <p className="mt-2 text-xs text-[#6b7280] font-medium">
              Fabric: {product.fabric}
            </p>

            {/* Size Selector */}
            <div className="mt-4">
              <div className="text-xs font-semibold text-[#111827] mb-1.5">
                Select Size: <span className="text-[#f48221]">{activeSize}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                      activeSize === size
                        ? 'border-[#f48221] bg-[#fff7ef] text-[#f48221]'
                        : 'border-gray-200 text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Color Selector */}
            <div className="mt-4">
              <div className="text-xs font-semibold text-[#111827] mb-1.5">
                Color: <span className="text-[#f48221]">{activeColor}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => setSelectedColor(c.name)}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs border transition-colors cursor-pointer ${
                      activeColor === c.name
                        ? 'border-[#f48221] bg-[#fff7ef] text-[#111827] font-semibold'
                        : 'border-gray-200 text-gray-600'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-black/15"
                      style={{ backgroundColor: c.hex }}
                    />
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quantity + Buttons */}
          <div className="mt-6 pt-4 border-t border-gray-100 space-y-3">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center border border-gray-200 rounded-md">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2 text-gray-600 hover:text-gray-900 cursor-pointer"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-semibold tabular-nums">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="p-2 text-gray-600 hover:text-gray-900 cursor-pointer"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-md border cursor-pointer ${
                  isWishlisted
                    ? 'border-[#dc2626] text-[#dc2626] bg-red-50'
                    : 'border-gray-200 text-gray-600 hover:text-[#dc2626]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
                {isWishlisted ? 'Wishlisted' : 'Save'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, activeSize, activeColor, qty);
                  onClose();
                }}
                className="py-2.5 rounded-md border border-[#f48221] text-[#f48221] hover:bg-[#fff7ef] text-sm font-semibold cursor-pointer"
              >
                Add To Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  onBuyNow(product, activeSize, activeColor, qty);
                  onClose();
                }}
                className="py-2.5 rounded-md bg-[#f48221] hover:bg-[#e07115] text-white text-sm font-semibold cursor-pointer"
              >
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* =========================================================
   2. Slide-Over Shopping Cart & Cash-on-Delivery Checkout
   ========================================================= */
interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  lastOrder: OrderRecord | null;
  onClose: () => void;
  onUpdateQty: (index: number, delta: number) => void;
  onRemoveItem: (index: number) => void;
  onPlaceOrder: (order: Omit<OrderRecord, 'orderId' | 'createdAt' | 'status'>) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  items,
  lastOrder,
  onClose,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}) => {
  const [checkoutMode, setCheckoutMode] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState<'Dhaka' | 'Outside Dhaka'>('Dhaka');
  const [errorMsg, setErrorMsg] = useState('');

  if (!open) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const deliveryFee =
    items.length === 0 ? 0 : subtotal >= 3000 ? 0 : city === 'Dhaka' ? 60 : 120;
  const total = subtotal + deliveryFee;

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      setErrorMsg('Please enter your name, phone number, and delivery address.');
      return;
    }
    setErrorMsg('');
    onPlaceOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      address: address.trim(),
      city,
      items,
      subtotal,
      deliveryFee,
      total,
    });
    setCheckoutMode(false);
    setCustomerName('');
    setPhone('');
    setAddress('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex justify-end">
      <div className="w-full max-w-md bg-white h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between bg-[#062c27] text-white">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#f48221]" />
            <h2 className="font-bold text-base">
              Shopping Cart ({items.reduce((s, i) => s + i.quantity, 0)})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="p-1.5 rounded-full hover:bg-white/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {lastOrder && items.length === 0 ? (
            <div className="bg-[#f0fdf4] border border-emerald-200 rounded-xl p-5 text-center">
              <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto mb-2" />
              <h3 className="text-lg font-bold text-[#111827]">
                Order #{lastOrder.orderId} Confirmed
              </h3>
              <p className="text-sm text-[#4b5563] mt-1">
                Preparing shipment for {lastOrder.customerName} ({lastOrder.city}).
              </p>
              <div className="mt-4 text-left bg-white rounded-lg p-3 border border-emerald-100 text-xs space-y-1 text-[#374151]">
                <div>
                  <span className="font-semibold">Phone:</span> {lastOrder.phone}
                </div>
                <div>
                  <span className="font-semibold">Address:</span> {lastOrder.address}
                </div>
                <div>
                  <span className="font-semibold">Cash on Delivery Total:</span>{' '}
                  <span className="font-bold text-[#f48221] tabular-nums">
                    ৳{lastOrder.total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center text-gray-500">
              <ShoppingBag className="w-12 h-12 mx-auto text-gray-300 mb-3" />
              <p className="font-medium text-gray-700">Your winter cart is empty</p>
              <p className="text-xs mt-1">
                Add jackets, coats, hoodies, or shawls to get started.
              </p>
            </div>
          ) : checkoutMode ? (
            <form onSubmit={handleCheckoutSubmit} className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-[#111827]">Cash on Delivery Details</h3>
                <button
                  type="button"
                  onClick={() => setCheckoutMode(false)}
                  className="text-xs text-[#f48221] font-semibold cursor-pointer"
                >
                  Back to Cart
                </button>
              </div>

              {errorMsg && (
                <div className="p-2.5 rounded-md bg-red-50 text-red-700 text-xs font-medium">
                  {errorMsg}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Tariqul Islam"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#f48221] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Mobile Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#f48221] outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Delivery Zone
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Dhaka', 'Outside Dhaka'] as const).map((zone) => (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => setCity(zone)}
                      className={`py-2 px-3 rounded-md text-xs font-semibold border cursor-pointer ${
                        city === zone
                          ? 'border-[#f48221] bg-[#fff7ef] text-[#f48221]'
                          : 'border-gray-200 text-gray-700'
                      }`}
                    >
                      {zone} ({zone === 'Dhaka' ? '৳60' : '৳120'})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Full Delivery Address
                </label>
                <textarea
                  rows={3}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House, Road, Area, Thana..."
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#f48221] outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-md bg-[#f48221] hover:bg-[#e07115] text-white font-bold text-sm cursor-pointer transition-colors"
              >
                Confirm Cash on Delivery (৳{total.toLocaleString()})
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              {items.map((item, idx) => (
                <div
                  key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`}
                  className="flex gap-3 pb-4 border-b border-gray-100"
                >
                  <div className="w-16 h-16 rounded-md border border-gray-200 bg-white p-1 shrink-0">
                    <ProductVisual
                      image={item.product.image}
                      artwork={item.product.artwork}
                      title={item.product.title}
                      className="w-full h-full"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-semibold text-[#111827] truncate">
                      {item.product.title}
                    </h4>
                    <div className="text-[11px] text-[#6b7280] mt-0.5">
                      Size: {item.selectedSize} · {item.selectedColor}
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center border border-gray-200 rounded">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, -1)}
                          className="px-2 py-1 text-gray-600 hover:text-gray-900 cursor-pointer"
                          aria-label="Decrease"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(idx, 1)}
                          className="px-2 py-1 text-gray-600 hover:text-gray-900 cursor-pointer"
                          aria-label="Increase"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-bold text-[#f48221] tabular-nums">
                          ৳{(item.product.price * item.quantity).toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(idx)}
                          aria-label="Remove item"
                          className="text-gray-400 hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer Totals */}
        {items.length > 0 && !checkoutMode && (
          <div className="p-5 border-t border-gray-100 bg-[#fafafa] space-y-2.5">
            <div className="flex justify-between text-xs text-gray-600">
              <span>Free delivery on orders ৳3,000+</span>
              <span className="font-semibold text-emerald-700">
                {subtotal >= 3000 ? 'Unlocked!' : `৳${(3000 - subtotal).toLocaleString()} away`}
              </span>
            </div>
            <div className="flex justify-between text-sm text-gray-700">
              <span>Subtotal</span>
              <span className="font-semibold tabular-nums">৳{subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-700">
              <span>Delivery ({city})</span>
              <span className="font-semibold tabular-nums">
                {deliveryFee === 0 ? 'Free' : `৳${deliveryFee}`}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-[#111827] pt-2 border-t border-gray-200">
              <span>Total</span>
              <span className="text-[#f48221] tabular-nums">৳{total.toLocaleString()}</span>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutMode(true)}
              className="w-full py-3 rounded-md bg-[#f48221] hover:bg-[#e07115] text-white font-bold text-sm cursor-pointer transition-colors"
            >
              Proceed to Cash on Delivery
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================
   3. Wishlist Modal
   ========================================================= */
interface WishlistModalProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onMoveToCart: (product: Product) => void;
  onRemoveWishlist: (productId: string) => void;
}

export const WishlistModal: React.FC<WishlistModalProps> = ({
  open,
  products,
  onClose,
  onMoveToCart,
  onRemoveWishlist,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#f48221]" />
            <h3 className="text-lg font-bold text-[#111827]">
              Saved Winter Wishlist ({products.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {products.length === 0 ? (
          <div className="py-12 text-center text-gray-500 text-sm">
            No items saved yet. Click the heart icon on any winter product to save it here.
          </div>
        ) : (
          <div className="divide-y divide-gray-100 mt-2">
            {products.map((p) => (
              <div key={p.id} className="py-3 flex items-center gap-3">
                <div className="w-14 h-14 border border-gray-200 rounded p-1 shrink-0">
                  <ProductVisual
                    image={p.image}
                    artwork={p.artwork}
                    title={p.title}
                    className="w-full h-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-semibold text-[#111827] truncate">{p.title}</h4>
                  <div className="text-sm font-bold text-[#f48221] tabular-nums">
                    ৳{p.price.toLocaleString()}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onMoveToCart(p)}
                  className="px-3 py-1.5 rounded bg-[#f48221] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Add To Cart
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveWishlist(p.id)}
                  className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================
   4. Track Order Modal
   ========================================================= */
export const TrackOrderModal: React.FC<{
  open: boolean;
  lastOrder: OrderRecord | null;
  onClose: () => void;
}> = ({ open, lastOrder, onClose }) => {
  const [queryId, setQueryId] = useState(lastOrder?.orderId || 'WB-1042');
  const [checked, setChecked] = useState(true);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#f48221]" />
            <h3 className="text-lg font-bold text-[#111827]">Track Your Order</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setChecked(true);
          }}
          className="mt-4 flex gap-2"
        >
          <input
            type="text"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
            placeholder="Order ID (e.g. WB-1042)"
            className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#f48221] outline-none"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-md bg-[#f48221] text-white text-sm font-semibold cursor-pointer"
          >
            Track
          </button>
        </form>

        {checked && (
          <div className="mt-5 bg-[#fafafa] border border-gray-200 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-bold text-[#111827]">Order #{queryId}</span>
              <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                Preparing Shipment
              </span>
            </div>
            <div className="space-y-2 text-xs text-gray-600">
              <div className="flex items-center gap-2 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-4 h-4" /> Order Confirmed (Cash on Delivery)
              </div>
              <div className="flex items-center gap-2 text-[#f48221] font-semibold">
                <Package className="w-4 h-4" /> Quality Check &amp; Winter Packaging
              </div>
              <div className="flex items-center gap-2 text-gray-400">
                <Truck className="w-4 h-4" /> Out for Delivery (24–48 hrs)
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

/* =========================================================
   5. Customer Sign In Modal & Support Modal
   ========================================================= */
export const SignInModal: React.FC<{
  open: boolean;
  userName: string | null;
  onClose: () => void;
  onSignIn: (name: string) => void;
  onSignOut: () => void;
}> = ({ open, userName, onClose, onSignIn, onSignOut }) => {
  const [nameInput, setNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <h3 className="text-lg font-bold text-[#111827]">
            {userName ? 'Customer Account' : 'Sign In to নিবাস উইন্টার ফ্যাশন'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {userName ? (
          <div className="mt-4 space-y-4">
            <p className="text-sm text-gray-700">
              Signed in as <span className="font-bold text-[#111827]">{userName}</span>.
            </p>
            <button
              type="button"
              onClick={() => {
                onSignOut();
                onClose();
              }}
              className="w-full py-2.5 rounded-md border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!nameInput.trim()) return;
              onSignIn(nameInput.trim());
              onClose();
            }}
            className="mt-4 space-y-3"
          >
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Your Name
              </label>
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Enter your name"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#f48221] outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:border-[#f48221] outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-md bg-[#f48221] hover:bg-[#e07115] text-white text-sm font-bold cursor-pointer"
            >
              Continue
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export const SupportModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/45 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <PhoneCall className="w-5 h-5 text-[#f48221]" />
            <h3 className="text-lg font-bold text-[#111827]">Customer Support</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="mt-4 space-y-3 text-sm text-gray-600">
          <p>
            Need help choosing the right jacket size or placing a Cash on Delivery order?
          </p>
          <div className="bg-[#fff7ef] border border-[#f48221]/25 rounded-lg p-3 space-y-1 text-xs text-[#1f2937]">
            <div>
              <span className="font-semibold">Hotline:</span> +8809642922922 (9 AM – 10 PM)
            </div>
            <div>
              <span className="font-semibold">Email:</span> contact@nibaswinterfashion.com
            </div>
            <div>
              <span className="font-semibold">Showroom:</span> Rampura, Dhaka, Bangladesh
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2.5 rounded-md bg-[#f48221] text-white font-semibold text-sm cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
