import React, { useState } from 'react';
import {
  ChevronDown,
  Heart,
  MapPin,
  Menu,
  Search,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { NAV_CATEGORIES } from '../data/winterCatalog';
import { CategorySlug, GenderAudience } from '../types/store';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  cartCount: number;
  wishlistCount: number;
  userName: string | null;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenTrackOrder: () => void;
  onOpenSignIn: () => void;
  onSelectCategory: (category: CategorySlug | null, gender?: GenderAudience | null) => void;
  onResetHome: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  cartCount,
  wishlistCount,
  userName,
  onOpenCart,
  onOpenWishlist,
  onOpenTrackOrder,
  onOpenSignIn,
  onSelectCategory,
  onResetHome,
}) => {
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white shadow-xs">
      {/* Top White Utility Bar */}
      <div className="max-w-[1360px] mx-auto px-4 lg:px-8 py-3 flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand Logo (User's Original Nibas Winter Fashion Logo) */}
        <button
          type="button"
          onClick={onResetHome}
          className="flex items-center gap-2.5 text-left shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f48221] rounded-md py-0.5"
          aria-label="নিবাস উইন্টার ফ্যাশন"
        >
          <img
            src="/assets/aistudio/___________________________1__1898ac0a.png"
            alt="নিবাস উইন্টার ফ্যাশন"
            referrerPolicy="no-referrer"
            className="h-12 sm:h-14 w-auto object-contain"
          />
        </button>

        {/* Center Search Bar */}
        <div className="hidden md:flex flex-1 max-w-[460px] relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search winter jackets, coats, hoodies, shawls..."
            aria-label="Search winter products"
            className="w-full bg-[#f3f4f6] border border-transparent focus:border-[#f48221] focus:bg-white rounded-md py-2.5 pl-4 pr-11 text-sm text-[#111827] placeholder:text-[#6b7280] outline-none transition-colors"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <Search className="w-5 h-5 text-[#374151] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          )}
        </div>

        {/* Right Action Icons (Track Order, Sign In, Wishlist, Cart, More) */}
        <div className="flex items-center gap-4 lg:gap-6 shrink-0">
          <button
            type="button"
            onClick={onOpenTrackOrder}
            className="hidden sm:flex flex-col items-center gap-0.5 text-[#374151] hover:text-[#f48221] transition-colors cursor-pointer whitespace-nowrap"
          >
            <MapPin className="w-[19px] h-[19px] stroke-[1.7]" />
            <span className="text-[11px] font-medium">Track Order</span>
          </button>

          <button
            type="button"
            onClick={onOpenSignIn}
            className="hidden sm:flex flex-col items-center gap-0.5 text-[#374151] hover:text-[#f48221] transition-colors cursor-pointer whitespace-nowrap"
          >
            <User className="w-[19px] h-[19px] stroke-[1.7]" />
            <span className="text-[11px] font-medium max-w-[70px] truncate">
              {userName ? userName.split(' ')[0] : 'Sign In'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            className="relative flex flex-col items-center gap-0.5 text-[#374151] hover:text-[#f48221] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Heart className="w-[19px] h-[19px] stroke-[1.7]" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-[#f48221] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                {wishlistCount}
              </span>
            )}
            <span className="text-[11px] font-medium">Wishlist</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative flex flex-col items-center gap-0.5 text-[#374151] hover:text-[#f48221] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ShoppingCart className="w-[19px] h-[19px] stroke-[1.7]" />
            <span className="absolute -top-1.5 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#f48221] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
            <span className="text-[11px] font-medium">Cart</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="flex flex-col items-center gap-0.5 text-[#374151] hover:text-[#f48221] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Menu className="w-[19px] h-[19px] stroke-[1.7]" />
            <span className="text-[11px] font-medium">More</span>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      <div className="md:hidden px-4 pb-2.5">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search in নিবাস উইন্টার ফ্যাশন..."
            className="w-full bg-[#f3f4f6] rounded-md py-2 pl-3.5 pr-10 text-sm text-[#111827] placeholder:text-[#6b7280] outline-none focus:ring-1 focus:ring-[#f48221]"
          />
          <Search className="w-4 h-4 text-[#4b5563] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Secondary Dark Teal Navigation Bar (exact match to Ghorer Bazar) */}
      <nav
        className="bg-[#062c27] text-white hidden lg:block"
        onMouseLeave={() => setOpenDropdown(null)}
      >
        <div className="max-w-[1360px] mx-auto px-4 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-5 xl:gap-6 h-11 text-[13.5px] font-medium">
            {NAV_CATEGORIES.map((item) => {
              const hasSub = Boolean(item.subItems && item.subItems.length > 0);
              return (
                <div
                  key={item.label}
                  className="relative h-full flex items-center"
                  onMouseEnter={() => setOpenDropdown(hasSub ? item.label : null)}
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (item.category) {
                        onSelectCategory(item.category, item.gender || null);
                      }
                      setOpenDropdown(null);
                    }}
                    className="flex items-center gap-1 text-white/95 hover:text-[#f48221] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-2"
                  >
                    <span>{item.label}</span>
                    {hasSub && <ChevronDown className="w-3.5 h-3.5 opacity-80" />}
                  </button>

                  {hasSub && openDropdown === item.label && (
                    <div className="absolute left-0 top-full w-56 bg-white text-[#1f2937] rounded-b-lg shadow-lg border border-gray-100 py-1.5 z-50">
                      {item.subItems!.map((sub) => (
                        <button
                          key={sub.label}
                          type="button"
                          onClick={() => {
                            onSelectCategory(sub.category, sub.gender || null);
                            setOpenDropdown(null);
                          }}
                          className="w-full text-left px-4 py-2 text-[13px] hover:bg-[#fff7ef] hover:text-[#f48221] transition-colors cursor-pointer"
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Expandable More / Mobile Quick Category Drawer */}
      {mobileMenuOpen && (
        <div className="bg-[#062c27] text-white border-t border-white/10">
          <div className="max-w-[1360px] mx-auto px-4 lg:px-8 py-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 text-sm">
            <button
              type="button"
              onClick={() => {
                onSelectCategory(null, 'men');
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 rounded-md bg-white/10 hover:bg-[#f48221] transition-colors cursor-pointer font-medium"
            >
              Men&apos;s Winter All
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectCategory(null, 'women');
                setMobileMenuOpen(false);
              }}
              className="text-left px-3 py-2 rounded-md bg-white/10 hover:bg-[#f48221] transition-colors cursor-pointer font-medium"
            >
              Women&apos;s Winter All
            </button>
            {NAV_CATEGORIES.map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  if (item.category) {
                    onSelectCategory(item.category, item.gender || null);
                  }
                  setMobileMenuOpen(false);
                }}
                className="text-left px-3 py-2 rounded-md hover:bg-white/10 transition-colors cursor-pointer"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
