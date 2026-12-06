import React from 'react';
import { Mail, MapPin, Phone } from 'lucide-react';
import { CategorySlug, GenderAudience } from '../types/store';

interface FooterProps {
  onSelectCategory: (category: CategorySlug | null, gender?: GenderAudience | null) => void;
  onOpenTrackOrder: () => void;
  onOpenSupport: () => void;
  onOpenAdmin?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onOpenTrackOrder,
  onOpenSupport,
  onOpenAdmin,
}) => {
  return (
    <footer className="bg-white border-t border-gray-200 mt-14 pt-12 pb-10">
      <div className="max-w-[1360px] mx-auto px-4 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        {/* Column 1: Brand, Bio, Contact, Social, App Badges */}
        <div className="lg:col-span-1 space-y-4">
          <div className="flex items-center">
            <img
              src="/assets/aistudio/___________________________1__1898ac0a.png"
              alt="নিবাস উইন্টার ফ্যাশন"
              referrerPolicy="no-referrer"
              className="h-14 w-auto object-contain"
            />
          </div>

          <p className="text-[13px] text-[#4b5563] leading-relaxed">
            নিবাস উইন্টার ফ্যাশন (Nibas Winter Fashion) is an e-commerce platform dedicated to providing warm, stylish, and reliable winter apparel for men, women, and kids across every home.
          </p>

          <ul className="space-y-2 text-[13px] text-[#4b5563]">
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
              <span>Rampura, Dhaka, Bangladesh</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-gray-400 shrink-0" />
              <span className="tabular-nums">+8809642922922</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-gray-400 shrink-0" />
              <span>contact@nibaswinterfashion.com</span>
            </li>
          </ul>

          {/* Social Circles */}
          <div className="flex items-center gap-2.5 pt-1">
            {[
              { label: 'Facebook', char: 'f' },
              { label: 'Twitter', char: '𝕏' },
              { label: 'Instagram', char: '◎' },
            ].map((soc) => (
              <button
                key={soc.label}
                type="button"
                onClick={onOpenSupport}
                aria-label={soc.label}
                className="w-9 h-9 rounded-full bg-[#fff7ef] text-[#f48221] hover:bg-[#f48221] hover:text-white flex items-center justify-center text-sm font-bold transition-colors cursor-pointer"
              >
                {soc.char}
              </button>
            ))}
          </div>

          {/* Mobile App Badges */}
          <div className="pt-2">
            <div className="text-[13px] font-semibold text-[#111827] mb-2">
              Download App on Mobile :
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenSupport}
                className="bg-black text-white px-3 py-1.5 rounded-md text-left leading-tight cursor-pointer hover:opacity-90"
              >
                <div className="text-[8px] uppercase tracking-wider opacity-80">GET IT ON</div>
                <div className="text-[11px] font-semibold">Google Play</div>
              </button>
              <button
                type="button"
                onClick={onOpenSupport}
                className="bg-white text-black border border-gray-300 px-3 py-1.5 rounded-md text-left leading-tight cursor-pointer hover:bg-gray-50"
              >
                <div className="text-[8px] opacity-80">Download on the</div>
                <div className="text-[11px] font-semibold">App Store</div>
              </button>
            </div>
          </div>
        </div>

        {/* Column 2: Information */}
        <div>
          <h4 className="text-[15px] font-semibold text-[#111827] mb-4">Information</h4>
          <ul className="space-y-2.5 text-[13.5px] text-[#4b5563]">
            {[
              'About us',
              'Contact us',
              'Company Information',
              'Nibas Winter Stories',
              'Terms & Conditions',
              'Privacy Policy',
              'Careers',
            ].map((item) => (
              <li key={item}>
                <button
                  type="button"
                  onClick={onOpenSupport}
                  className="hover:text-[#f48221] transition-colors cursor-pointer text-left"
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Shop By */}
        <div>
          <h4 className="text-[15px] font-semibold text-[#111827] mb-4">Shop By</h4>
          <ul className="space-y-2.5 text-[13.5px] text-[#4b5563]">
            {(
              [
                { label: "Men's Jackets", cat: 'mens-jackets', gender: 'men' },
                { label: "Women's Coats", cat: 'womens-coats', gender: 'women' },
                { label: 'Hoodies & Fleece', cat: 'hoodies' },
                { label: 'Sweaters & Cardigans', cat: 'sweaters' },
                { label: 'Kashmiri Shawls', cat: 'shawls', gender: 'women' },
                { label: 'Caps & Scarves', cat: 'caps-scarves' },
                { label: 'Exclusive Combos', cat: 'combos' },
              ] as { label: string; cat: CategorySlug; gender?: GenderAudience }[]
            ).map((item) => (
              <li key={item.label}>
                <button
                  type="button"
                  onClick={() => onSelectCategory(item.cat, item.gender || null)}
                  className="hover:text-[#f48221] transition-colors cursor-pointer text-left"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Support */}
        <div>
          <h4 className="text-[15px] font-semibold text-[#111827] mb-4">Support</h4>
          <ul className="space-y-2.5 text-[13.5px] text-[#4b5563]">
            <li>
              <button
                type="button"
                onClick={onOpenSupport}
                className="hover:text-[#f48221] transition-colors cursor-pointer"
              >
                Support Center
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenSupport}
                className="hover:text-[#f48221] transition-colors cursor-pointer"
              >
                How to Order
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={onOpenTrackOrder}
                className="hover:text-[#f48221] transition-colors cursor-pointer"
              >
                Order Tracking
              </button>
            </li>
            {['Payment', 'Shipping', 'FAQ'].map((item) => (
              <li key={item}>
                <button
                  type="button"
                  onClick={onOpenSupport}
                  className="hover:text-[#f48221] transition-colors cursor-pointer"
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 5: Consumer Policy */}
        <div>
          <h4 className="text-[15px] font-semibold text-[#111827] mb-4">Consumer Policy</h4>
          <ul className="space-y-2.5 text-[13.5px] text-[#4b5563]">
            {[
              'Happy Return',
              'Refund Policy',
              'Size Exchange',
              'Cancellation',
              'Pre-Order',
              'Extra Discount',
            ].map((item) => (
              <li key={item}>
                <button
                  type="button"
                  onClick={onOpenSupport}
                  className="hover:text-[#f48221] transition-colors cursor-pointer"
                >
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="max-w-[1360px] mx-auto px-4 lg:px-8 mt-10 pt-5 border-t border-gray-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6b7280]">
        <span>© 2026 নিবাস উইন্টার ফ্যাশন (Nibas Winter Fashion). All rights reserved.</span>
        <div className="flex items-center gap-4">
          <span>Cash on Delivery available all over Bangladesh</span>
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#6b7280] hover:text-[#f48221] underline cursor-pointer"
            >
              Admin Panel
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};
