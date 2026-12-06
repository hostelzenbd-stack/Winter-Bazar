import React from 'react';
import { Flame, Heart, ShoppingCart } from 'lucide-react';
import { Product } from '../types/store';
import { ProductVisual } from './ProductArtwork';

interface CardProps {
  product: Product;
  isWishlisted: boolean;
  onAddToCart: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onOpenDetail: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

/**
 * Horizontal 2x2 card matching Ghorer Bazar "Top Selling Products" (Screenshot 2)
 */
export const TopSellingCard: React.FC<CardProps> = ({
  product,
  isWishlisted,
  onAddToCart,
  onBuyNow,
  onOpenDetail,
  onToggleWishlist,
}) => {
  const savedAmount =
    product.originalPrice && product.originalPrice > product.price
      ? product.originalPrice - product.price
      : 0;

  return (
    <div className="relative bg-white rounded-xl border border-gray-100 shadow-[0_2px_10px_rgba(0,0,0,0.03)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.06)] transition-shadow p-5 flex flex-col sm:flex-row items-center gap-6">
      {/* Top-Right "Best Selling" Pill */}
      {product.badgeText === 'Best Selling' && (
        <span className="absolute top-3 right-3 inline-flex items-center gap-1 bg-[#dc2626] text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-full">
          <Flame className="w-3 h-3" />
          Best Selling
        </span>
      )}

      {/* Left Image Box with Circular Red Discount Badge */}
      <div
        onClick={() => onOpenDetail(product)}
        className="relative w-44 h-44 shrink-0 bg-white rounded-lg flex items-center justify-center cursor-pointer group"
      >
        <ProductVisual
          image={product.image}
          artwork={product.artwork}
          title={product.title}
          className="w-40 h-40 group-hover:scale-[1.03] transition-transform duration-200"
        />

        {product.discountBadge && (
          <div className="absolute -top-1 -right-1 w-14 h-14 rounded-full bg-[#dc2626] text-white flex flex-col items-center justify-center leading-none shadow-sm">
            <span className="text-[14px] font-extrabold tabular-nums">
              {product.discountBadge}
            </span>
            <span className="text-[8.5px] font-semibold tracking-wider uppercase mt-0.5">
              DISCOUNT
            </span>
          </div>
        )}
      </div>

      {/* Right Product Info & Actions */}
      <div className="flex-1 w-full text-left">
        <div className="flex items-start justify-between gap-2 pr-16 sm:pr-20">
          <h3
            onClick={() => onOpenDetail(product)}
            className="text-[16px] sm:text-[17px] font-semibold text-[#111827] hover:text-[#f48221] transition-colors cursor-pointer leading-snug"
          >
            {product.title}
          </h3>
        </div>

        <div className="mt-1 text-xs text-[#6b7280]">
          {product.gender === 'men'
            ? "Men's Winter"
            : product.gender === 'women'
              ? "Women's Winter"
              : 'Unisex Winter'}{' '}
          · {product.categoryLabel}
        </div>

        {/* Price Row */}
        <div className="mt-2.5 flex items-baseline gap-2.5">
          <span className="text-[18px] font-bold text-[#f48221] tabular-nums">
            ৳{product.price.toLocaleString()}
          </span>
          {product.originalPrice && (
            <span className="text-[14px] text-[#9ca3af] line-through tabular-nums">
              ৳{product.originalPrice.toLocaleString()}
            </span>
          )}
        </div>

        {/* Lime-green Save Pill */}
        {savedAmount > 0 && (
          <div className="mt-2">
            <span className="inline-block bg-[#92c83e] text-[#111827] text-[11px] font-semibold px-2.5 py-0.5 rounded-full tabular-nums">
              Save ৳{savedAmount.toLocaleString()}
            </span>
          </div>
        )}

        {/* Side-by-Side Action Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md border border-[#f48221] text-[#f48221] hover:bg-[#fff7ef] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add To Cart
          </button>

          <button
            type="button"
            onClick={() => onBuyNow(product)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-[#f48221] hover:bg-[#e07115] text-white text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Buy now
          </button>

          <button
            type="button"
            onClick={() => onToggleWishlist(product.id)}
            aria-label="Toggle wishlist"
            className={`p-2 rounded-md border transition-colors cursor-pointer ${
              isWishlisted
                ? 'border-[#dc2626] text-[#dc2626] bg-red-50'
                : 'border-gray-200 text-gray-400 hover:text-[#dc2626]'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * Vertical 5-column product card matching Screenshots 3, 4, 5, 6, 7
 */
export const CatalogProductCard: React.FC<CardProps> = ({
  product,
  isWishlisted,
  onAddToCart,
  onOpenDetail,
  onToggleWishlist,
}) => {
  return (
    <div className="group relative bg-white rounded-lg border border-gray-200 hover:border-[#f48221]/50 hover:shadow-md transition-all p-3.5 flex flex-col justify-between">
      {/* Top Tag Row (Save %, Best Selling, Free Delivery, Combo Offer) */}
      <div className="relative">
        <div className="flex items-start justify-between gap-1 min-h-[22px] z-10 relative">
          <div>
            {product.savePercent ? (
              <span className="inline-block bg-[#10b981] text-white text-[10.5px] font-semibold px-2 py-0.5 rounded">
                Save {product.savePercent}%
              </span>
            ) : product.badgeText ? (
              <span className="inline-block bg-[#f48221] text-white text-[10.5px] font-semibold px-2 py-0.5 rounded">
                {product.badgeText}
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1">
            {product.isCombo && (
              <span className="inline-block bg-[#f48221] text-white text-[10.5px] font-semibold px-2 py-0.5 rounded">
                Combo Offer
              </span>
            )}
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label="Add to wishlist"
              className={`p-1 rounded-full transition-colors cursor-pointer ${
                isWishlisted
                  ? 'text-[#dc2626]'
                  : 'text-gray-300 opacity-0 group-hover:opacity-100 hover:text-[#dc2626]'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Product Image / Studio Artwork */}
        <div
          onClick={() => onOpenDetail(product)}
          className="relative h-44 w-full my-2 flex items-center justify-center cursor-pointer overflow-hidden"
        >
          <ProductVisual
            image={product.image}
            artwork={product.artwork}
            title={product.title}
            className="w-full h-40 group-hover:scale-[1.03] transition-transform duration-200"
          />

          {product.discountBadge && (
            <div className="absolute top-1 right-1 w-12 h-12 rounded-full bg-[#dc2626] text-white flex flex-col items-center justify-center leading-none shadow-sm">
              <span className="text-[12px] font-extrabold tabular-nums">
                {product.discountBadge}
              </span>
              <span className="text-[7.5px] font-semibold tracking-wider uppercase mt-0.5">
                DISCOUNT
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Product Title, Price, Action Button */}
      <div className="mt-1">
        <div className="text-[11px] text-[#6b7280] mb-0.5 truncate">
          {product.gender === 'men'
            ? "Men's"
            : product.gender === 'women'
              ? "Women's"
              : product.gender === 'kids'
                ? 'Kids'
                : 'Unisex'}{' '}
          · {product.categoryLabel}
        </div>

        <h3
          onClick={() => onOpenDetail(product)}
          className="text-[14px] font-medium text-[#111827] hover:text-[#f48221] transition-colors cursor-pointer line-clamp-2 min-h-[40px] leading-[1.4]"
        >
          {product.title}
        </h3>

        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-[15.5px] font-bold text-[#f48221] tabular-nums">
            ৳{product.price.toLocaleString()}
            {product.isCombo ? '.00' : ''}
          </span>
          {product.originalPrice && (
            <span className="text-[13px] text-[#9ca3af] line-through tabular-nums">
              ৳{product.originalPrice.toLocaleString()}
              {product.isCombo ? '.00' : ''}
            </span>
          )}
        </div>

        {product.isCombo ? (
          <button
            type="button"
            onClick={() => onOpenDetail(product)}
            className="mt-3 w-full py-2 rounded-md bg-[#f48221] hover:bg-[#e07115] text-white text-[13px] font-semibold transition-colors cursor-pointer"
          >
            View Details
          </button>
        ) : (
          <button
            type="button"
            onClick={() => onAddToCart(product)}
            className="mt-3 w-full py-2 rounded-md border border-[#f48221] text-[#f48221] hover:bg-[#f48221] hover:text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            Add To Cart
          </button>
        )}
      </div>
    </div>
  );
};
