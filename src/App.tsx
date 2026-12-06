import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Gift,
  MessageSquare,
  ShoppingBag,
  Star,
  X,
} from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLoginView } from './components/AdminLoginView';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import {
  BrandLogoMark,
  CategoryIllustration,
  ProductVisual,
} from './components/ProductArtwork';
import { CatalogProductCard, TopSellingCard } from './components/ProductCards';
import {
  CartDrawer,
  ProductDetailModal,
  SignInModal,
  SupportModal,
  TrackOrderModal,
  WishlistModal,
} from './components/StoreModals';
import {
  BRANDS,
  CUSTOMER_REVIEWS,
  FEATURED_CATEGORIES,
  HERO_BANNERS,
  HERO_SIDE_PROMO,
  PRODUCTS,
} from './data/winterCatalog';
import {
  auth,
  checkIsAdmin,
  db,
  handleFirestoreError,
  OperationType,
  testConnection,
} from './lib/firebase';
import {
  CartItem,
  CategorySlug,
  GenderAudience,
  OrderRecord,
  Product,
} from './types/store';

function deriveSections(p: Partial<Product>): Product['sections'] {
  const sections: Product['sections'] = ['just-for-you'];
  if (p.badgeText === 'Best Selling') sections.push('top-selling');
  if (p.isCombo || p.category === 'combos') sections.push('combo-deals');
  if (p.gender === 'men') sections.push('mens-collection');
  if (p.gender === 'women') sections.push('womens-collection');
  if (
    p.category === 'caps-scarves' ||
    p.category === 'gloves-socks' ||
    p.category === 'thermals' ||
    p.category === 'kids-winter' ||
    p.category === 'winter-boots'
  ) {
    sections.push('accessories');
  }
  return sections;
}

export default function App() {
  // Path Routing (/ vs /admin)
  const [pathname, setPathname] = useState<string>(() => window.location.pathname);

  const navigateTo = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // Firebase Auth & Admin Verification
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  const refreshAdminStatus = useCallback(async () => {
    const current = auth.currentUser;
    setFirebaseUser(current);
    const ok = await checkIsAdmin(current);
    setIsAdmin(ok);
  }, []);

  useEffect(() => {
    testConnection();
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      const ok = await checkIsAdmin(user);
      setIsAdmin(ok);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Firestore Product Catalog (getDocs on public storefront; live onSnapshot when admin is authenticated)
  const [firestoreProducts, setFirestoreProducts] = useState<Product[]>([]);
  useEffect(() => {
    const path = 'products';
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));

    const mapDocs = (snapDocs: { id: string; data: () => unknown }[]): Product[] =>
      snapDocs.map((d) => {
        const data = d.data() as Partial<Product>;
        return {
          id: data.id || d.id,
          title: data.title || 'Winter Item',
          subtitle: data.subtitle,
          gender: data.gender || 'unisex',
          category: data.category || 'mens-jackets',
          categoryLabel: data.categoryLabel || 'Winterwear',
          brand: data.brand || 'নিবাস উইন্টার ফ্যাশন',
          price: Number(data.price || 0),
          costPrice: data.costPrice !== undefined ? Number(data.costPrice) : undefined,
          originalPrice: data.originalPrice ? Number(data.originalPrice) : undefined,
          image: data.image,
          artwork: data.artwork,
          badgeText: data.badgeText,
          discountBadge: data.discountBadge,
          savePercent: data.savePercent ? Number(data.savePercent) : undefined,
          isCombo: Boolean(data.isCombo),
          sizes: Array.isArray(data.sizes) && data.sizes.length ? data.sizes : ['Free Size'],
          colors:
            Array.isArray(data.colors) && data.colors.length
              ? data.colors
              : [{ name: 'Classic', hex: '#18181b' }],
          description: data.description || '',
          fabric: data.fabric || '',
          stock: Number(data.stock ?? 10),
          sections: deriveSections(data),
        };
      });

    if (authReady && firebaseUser && isAdmin) {
      const unsub = onSnapshot(
        q,
        (snap) => {
          setFirestoreProducts(mapDocs(snap.docs));
        },
        (error) => {
          handleFirestoreError(error, OperationType.LIST, path);
        }
      );
      return unsub;
    }

    let cancelled = false;
    getDocs(q)
      .then((snap) => {
        if (!cancelled) {
          setFirestoreProducts(mapDocs(snap.docs));
        }
      })
      .catch((error) => {
        if (
          error instanceof Error &&
          (error.message.includes('offline') || error.message.includes('unavailable'))
        ) {
          console.warn('Firestore unavailable; showing starter winter catalog.');
          return;
        }
        handleFirestoreError(error, OperationType.LIST, path);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser, isAdmin, pathname]);

  const usingDemoFallback = firestoreProducts.length === 0;
  const activeCatalog = usingDemoFallback ? PRODUCTS : firestoreProducts;
  // Interactive Filter & Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<CategorySlug | null>(null);
  const [activeGender, setActiveGender] = useState<GenderAudience | null>(null);
  const [activeBrand, setActiveBrand] = useState<string | null>(null);
  const [justForYouTab, setJustForYouTab] = useState<'all' | 'men' | 'women' | 'unisex'>('all');

  // Carousel Pagination States
  const [heroSlide, setHeroSlide] = useState(0);
  const [categoryOffset, setCategoryOffset] = useState(0);
  const [brandPage, setBrandPage] = useState(0);
  const [mensPage, setMensPage] = useState(0);
  const [comboPage, setComboPage] = useState(0);
  const [womensPage, setWomensPage] = useState(0);
  const [accPage, setAccPage] = useState(0);
  const [reviewPage, setReviewPage] = useState(0);

  // Commerce State (Cart, Wishlist, Orders, User, Modals)
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [userName, setUserName] = useState<string | null>(null);
  const [lastOrder, setLastOrder] = useState<OrderRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [trackOrderOpen, setTrackOrderOpen] = useState(false);
  const [signInOpen, setSignInOpen] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);

  const filterSectionRef = useRef<HTMLDivElement>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  };

  const handleAddToCart = (
    product: Product,
    size?: string,
    color?: string,
    qty = 1
  ) => {
    const chosenSize = size || product.sizes[0] || 'M';
    const chosenColor = color || product.colors[0]?.name || 'Default';
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.product.id === product.id &&
          item.selectedSize === chosenSize &&
          item.selectedColor === chosenColor
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
        return next;
      }
      return [
        ...prev,
        { product, quantity: qty, selectedSize: chosenSize, selectedColor: chosenColor },
      ];
    });
    showToast(`Added "${product.title}" to cart`);
  };

  const handleBuyNow = (
    product: Product,
    size?: string,
    color?: string,
    qty = 1
  ) => {
    handleAddToCart(product, size, color, qty);
    setCartOpen(true);
  };

  const handleUpdateQty = (index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, idx) =>
          idx === index ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (index: number) => {
    setCart((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handlePlaceOrder = async (
    payload: Omit<OrderRecord, 'orderId' | 'createdAt' | 'status'>
  ) => {
    const orderId = `WB-${Math.floor(1040 + Math.random() * 900)}`;
    const productCost = payload.items.reduce(
      (sum, i) =>
        sum +
        (i.product.costPrice ?? Math.round(i.product.price * 0.65)) * i.quantity,
      0
    );
    const summary = payload.items
      .map((i) => `${i.product.title} x${i.quantity} (${i.selectedSize})`)
      .join(', ')
      .slice(0, 1000);
    const itemCount = payload.items.reduce((s, i) => s + i.quantity, 0);

    setLastOrder({
      ...payload,
      orderId,
      productCost,
      createdAt: new Date().toISOString(),
      status: 'Pending',
    });

    if (firebaseUser && firebaseUser.emailVerified) {
      const orderPath = `orders/${orderId}`;
      try {
        await setDoc(doc(db, 'orders', orderId), {
          orderId,
          userId: firebaseUser.uid,
          customerName: payload.customerName.slice(0, 100),
          phone: payload.phone.slice(0, 30),
          address: payload.address.slice(0, 300),
          city: payload.city,
          subtotal: payload.subtotal,
          deliveryFee: payload.deliveryFee,
          total: payload.total,
          productCost,
          itemCount,
          itemsSummary: summary || 'Winter Order',
          status: 'Pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, orderPath);
      }
    } else {
      try {
        const existingRaw = localStorage.getItem('nibas_pending_guest_orders');
        const queue = existingRaw ? JSON.parse(existingRaw) : [];
        queue.push({
          orderId,
          customerName: payload.customerName.slice(0, 100),
          phone: payload.phone.slice(0, 30),
          address: payload.address.slice(0, 300),
          city: payload.city,
          subtotal: payload.subtotal,
          deliveryFee: payload.deliveryFee,
          total: payload.total,
          productCost,
          itemCount,
          itemsSummary: summary || 'Winter Order',
        });
        localStorage.setItem('nibas_pending_guest_orders', JSON.stringify(queue));
      } catch {
        // Ignore storage quota issues
      }
    }

    setCart([]);
    showToast(`Order #${orderId} placed! Awaiting admin confirmation.`);
  };

  const toggleWishlist = (productId: string) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(productId);
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
      return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
    });
  };

  const handleSelectCategory = (
    category: CategorySlug | null,
    gender?: GenderAudience | null
  ) => {
    setActiveCategory(category);
    setActiveGender(gender ?? null);
    setActiveBrand(null);
    setTimeout(() => {
      filterSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleSelectBrand = (brandName: string) => {
    setActiveBrand(brandName);
    setActiveCategory(null);
    setActiveGender(null);
    setTimeout(() => {
      filterSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  };

  const handleResetHome = () => {
    setSearchQuery('');
    setActiveCategory(null);
    setActiveGender(null);
    setActiveBrand(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  // Filtered View Logic
  const hasActiveFilter = Boolean(
    searchQuery.trim() || activeCategory || activeGender || activeBrand
  );

  const filteredProducts = useMemo(() => {
    if (!hasActiveFilter) return [];
    const q = searchQuery.trim().toLowerCase();
    return activeCatalog.filter((p) => {
      if (activeCategory && p.category !== activeCategory) return false;
      if (activeGender && p.gender !== activeGender && p.gender !== 'unisex') {
        return false;
      }
      if (activeBrand && p.brand.toLowerCase() !== activeBrand.toLowerCase()) {
        return false;
      }
      if (q) {
        const hay = `${p.title} ${p.subtitle || ''} ${p.categoryLabel} ${p.brand} ${p.gender}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [activeCatalog, hasActiveFilter, searchQuery, activeCategory, activeGender, activeBrand]);

  // Section Slices matching Ghorer Bazar homepage
  const topSellingProducts = useMemo(() => {
    const tagged = activeCatalog.filter((p) => p.sections.includes('top-selling'));
    return (tagged.length ? tagged : activeCatalog).slice(0, 4);
  }, [activeCatalog]);

  const mensProducts = useMemo(() => {
    const list = activeCatalog.filter(
      (p) => p.sections.includes('mens-collection') || p.gender === 'men'
    );
    return list.length ? list : activeCatalog.slice(0, 5);
  }, [activeCatalog]);

  const comboProducts = useMemo(() => {
    const list = activeCatalog.filter((p) => p.isCombo || p.category === 'combos');
    return list.length ? list : PRODUCTS.filter((p) => p.isCombo);
  }, [activeCatalog]);

  const womensProducts = useMemo(() => {
    const list = activeCatalog.filter(
      (p) => p.sections.includes('womens-collection') || p.gender === 'women'
    );
    return list.length ? list : activeCatalog.slice(0, 5);
  }, [activeCatalog]);

  const accessoryProducts = useMemo(() => {
    const list = activeCatalog.filter((p) => p.sections.includes('accessories'));
    return list.length ? list : PRODUCTS.filter((p) => p.sections.includes('accessories'));
  }, [activeCatalog]);

  const justForYouProducts = useMemo(() => {
    const base =
      justForYouTab === 'all'
        ? activeCatalog
        : activeCatalog.filter(
            (p) => p.gender === justForYouTab || (justForYouTab !== 'unisex' && p.gender === 'unisex')
          );
    return base.slice(0, 10);
  }, [activeCatalog, justForYouTab]);

  // Helper to paginate 5-card carousel rows cleanly
  const getWindow = <T,>(items: T[], page: number, size: number): T[] => {
    if (items.length <= size) return items;
    const start = (page * size) % items.length;
    const result: T[] = [];
    for (let i = 0; i < size; i++) {
      result.push(items[(start + i) % items.length]);
    }
    return result;
  };

  const visibleCategories = useMemo(() => {
    const out = [];
    for (let i = 0; i < 8; i++) {
      out.push(FEATURED_CATEGORIES[(categoryOffset + i) % FEATURED_CATEGORIES.length]);
    }
    return out;
  }, [categoryOffset]);

  const visibleBrands = getWindow(BRANDS, brandPage, 4);
  const visibleMens = getWindow(mensProducts, mensPage, 5);
  const visibleCombos = getWindow(comboProducts, comboPage, 5);
  const visibleWomens = getWindow(womensProducts, womensPage, 5);
  const visibleAccessories = getWindow(accessoryProducts, accPage, 5);
  const visibleReviews = getWindow(CUSTOMER_REVIEWS, reviewPage, 3);

  const wishlistProducts = useMemo(
    () => activeCatalog.filter((p) => wishlistIds.includes(p.id)),
    [activeCatalog, wishlistIds]
  );

  const currentHero = HERO_BANNERS[heroSlide];

  // /admin Route View
  const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
  if (isAdminRoute) {
    if (authReady && firebaseUser && isAdmin) {
      return (
        <AdminDashboard
          user={firebaseUser}
          firestoreProducts={firestoreProducts}
          usingDemoFallback={usingDemoFallback}
          onBackToStore={() => navigateTo('/')}
        />
      );
    }
    return (
      <AdminLoginView
        user={firebaseUser}
        isAdmin={isAdmin}
        authReady={authReady}
        onBackToStore={() => navigateTo('/')}
        onRefreshAdminStatus={refreshAdminStatus}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#fcfcfc] text-[#1f2937] flex flex-col">
      {/* Top 2-Tier Header */}
      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        userName={userName}
        onOpenCart={() => setCartOpen(true)}
        onOpenWishlist={() => setWishlistOpen(true)}
        onOpenTrackOrder={() => setTrackOrderOpen(true)}
        onOpenSignIn={() => setSignInOpen(true)}
        onSelectCategory={handleSelectCategory}
        onResetHome={handleResetHome}
      />

      <main className="flex-1">
        {/* =======================================================
            1. HERO BANNER SPLIT (2-Column Grid matching Screenshot 1)
           ======================================================= */}
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pt-5">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            {/* Left Main Carousel Banner (8 cols / ~66%) */}
            <div className="lg:col-span-8 relative rounded-xl overflow-hidden shadow-xs min-h-[260px] sm:min-h-[340px] lg:h-[360px] bg-[#2a1d12]">
              <img
                src={currentHero.image}
                alt={currentHero.headline}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
              {/* Scrim for guaranteed readable Bangla/English promo typography */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#231409]/85 via-[#231409]/45 to-transparent" />

              <div className="absolute inset-0 p-6 sm:p-10 flex flex-col justify-center max-w-xl">
                <span className="text-[12px] sm:text-[13px] font-semibold text-[#fbbf24] tracking-wide">
                  {currentHero.eyebrow}
                </span>
                <h1 className="mt-2 text-2xl sm:text-4xl font-extrabold text-white leading-tight text-balance">
                  {currentHero.headline}
                </h1>
                <p className="mt-2 text-xs sm:text-sm text-white/90 max-w-md">
                  {currentHero.subtext}
                </p>
                <div className="mt-5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleSelectCategory(currentHero.targetCategory)}
                    className="px-5 py-2.5 rounded-md bg-[#f48221] hover:bg-[#e07115] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {currentHero.ctaLabel}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSelectCategory(null, 'women')}
                    className="px-4 py-2.5 rounded-md bg-white/15 hover:bg-white/25 text-white text-sm font-semibold backdrop-blur-xs transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Women&apos;s Winter
                  </button>
                </div>
              </div>

              {/* Carousel Dots (Bottom-left matching Screenshot 1) */}
              <div className="absolute bottom-4 left-5 flex items-center gap-2">
                {HERO_BANNERS.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setHeroSlide(idx)}
                    aria-label={`Hero slide ${idx + 1}`}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      heroSlide === idx
                        ? 'w-2.5 bg-[#f48221]'
                        : 'w-2.5 bg-white/80 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Right Companion Promo Card (4 cols / ~34%) */}
            <div
              onClick={() => handleSelectCategory(HERO_SIDE_PROMO.targetCategory)}
              className="lg:col-span-4 relative rounded-xl overflow-hidden shadow-xs min-h-[220px] lg:h-[360px] cursor-pointer group bg-[#82a17f]"
            >
              <img
                src={HERO_SIDE_PROMO.image}
                alt="For a warm winter morning"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/35" />
              <div className="absolute top-5 right-5 left-5 text-right">
                <div className="text-sm sm:text-base font-medium text-white/95 leading-none">
                  {HERO_SIDE_PROMO.titleTop}
                </div>
                <div className="text-3xl sm:text-4xl font-extrabold text-[#f48221] tracking-tight leading-none mt-1 drop-shadow-sm">
                  {HERO_SIDE_PROMO.titleAccent}
                </div>
                <div className="text-lg sm:text-xl font-semibold text-white italic leading-none mt-0.5">
                  {HERO_SIDE_PROMO.titleBottom}
                </div>
                <p className="mt-2 text-xs text-white/90 font-medium">
                  {HERO_SIDE_PROMO.subtitle}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =======================================================
            2. FEATURED CATEGORIES (8-Card Carousel matching Screenshot 1)
           ======================================================= */}
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pt-9 pb-4">
          <h2 className="text-2xl sm:text-[26px] font-bold text-center text-[#111827] mb-6">
            Featured Categories
          </h2>

          <div className="relative flex items-center">
            {/* Left Orange Arrow */}
            <button
              type="button"
              onClick={() =>
                setCategoryOffset(
                  (prev) => (prev - 1 + FEATURED_CATEGORIES.length) % FEATURED_CATEGORIES.length
                )
              }
              aria-label="Previous categories"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#f48221] hover:bg-[#e07115] text-white flex items-center justify-center shadow-sm shrink-0 -mr-2 z-10 cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4 px-2">
              {visibleCategories.map((cat) => {
                const isSelected = activeCategory === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() =>
                      handleSelectCategory(isSelected ? null : cat.slug)
                    }
                    className="flex flex-col items-center group cursor-pointer"
                  >
                    <div
                      className={`w-full aspect-square max-w-[126px] rounded-xl bg-white border transition-all flex items-center justify-center p-3 shadow-[0_1px_6px_rgba(0,0,0,0.04)] group-hover:shadow-md ${
                        isSelected
                          ? 'border-[#f48221] ring-2 ring-[#f48221]/25'
                          : 'border-gray-100 group-hover:border-[#f48221]/50'
                      }`}
                    >
                      <CategoryIllustration slug={cat.slug} />
                    </div>
                    <span
                      className={`mt-2.5 text-[13.5px] font-medium text-center transition-colors ${
                        isSelected
                          ? 'text-[#f48221] font-semibold'
                          : 'text-[#374151] group-hover:text-[#f48221]'
                      }`}
                    >
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Orange Arrow */}
            <button
              type="button"
              onClick={() =>
                setCategoryOffset((prev) => (prev + 1) % FEATURED_CATEGORIES.length)
              }
              aria-label="Next categories"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#f48221] hover:bg-[#e07115] text-white flex items-center justify-center shadow-sm shrink-0 -ml-2 z-10 cursor-pointer transition-colors"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </section>

        {/* =======================================================
            ACTIVE FILTER / SEARCH RESULTS DRAWER (Appears on click/search)
           ======================================================= */}
        <div ref={filterSectionRef} className="scroll-mt-28">
          {hasActiveFilter && (
            <section className="max-w-[1360px] mx-auto px-4 lg:px-8 py-6">
              <div className="bg-white rounded-xl border border-[#f48221]/30 p-5 sm:p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-100">
                  <div>
                    <h2 className="text-xl font-bold text-[#111827]">
                      {searchQuery.trim()
                        ? `Search results for "${searchQuery}"`
                        : activeBrand
                          ? `${activeBrand} Winter Collection`
                          : activeCategory
                            ? FEATURED_CATEGORIES.find((c) => c.slug === activeCategory)?.label ||
                              'Filtered Winter Products'
                            : activeGender === 'men'
                              ? "Men's Winter Collection"
                              : activeGender === 'women'
                                ? "Women's Winter Collection"
                                : 'Filtered Products'}
                    </h2>
                    <p className="text-xs text-[#6b7280] mt-0.5 tabular-nums">
                      Showing {filteredProducts.length} winter items
                    </p>
                  </div>

                  {/* Gender Filter Tabs + Clear */}
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: null, label: 'All' },
                        { id: 'men', label: "Men's" },
                        { id: 'women', label: "Women's" },
                        { id: 'kids', label: 'Kids' },
                      ] as { id: GenderAudience | null; label: string }[]
                    ).map((g) => (
                      <button
                        key={g.label}
                        type="button"
                        onClick={() => setActiveGender(g.id)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold border cursor-pointer transition-colors ${
                          activeGender === g.id
                            ? 'bg-[#062c27] text-white border-[#062c27]'
                            : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {g.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={handleResetHome}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-gray-100 hover:bg-gray-200 text-xs font-semibold text-gray-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Clear Filter
                    </button>
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="py-12 text-center text-gray-500 text-sm">
                    No matching winter products found. Try clearing your filter or searching for &quot;Jacket&quot;, &quot;Coat&quot;, &quot;Hoodie&quot;, or &quot;Shawl&quot;.
                  </div>
                ) : (
                  <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {filteredProducts.map((product) => (
                      <CatalogProductCard
                        key={product.id}
                        product={product}
                        isWishlisted={wishlistIds.includes(product.id)}
                        onAddToCart={(p) => handleAddToCart(p)}
                        onBuyNow={(p) => handleBuyNow(p)}
                        onOpenDetail={setSelectedProduct}
                        onToggleWishlist={toggleWishlist}
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>

        {/* =======================================================
            3. TOP SELLING PRODUCTS (2x2 Horizontal Cards matching Screenshot 2)
           ======================================================= */}
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pt-8 pb-6">
          <h2 className="text-2xl sm:text-[26px] font-bold text-center text-[#111827] mb-7">
            Top Selling Products
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {topSellingProducts.map((product) => (
              <TopSellingCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onAddToCart={(p) => handleAddToCart(p)}
                onBuyNow={(p) => handleBuyNow(p)}
                onOpenDetail={setSelectedProduct}
                onToggleWishlist={toggleWishlist}
              />
            ))}
          </div>
        </section>

        {/* =======================================================
            4. OUR BRANDS (4-Card Row + Dots matching Screenshot 2 & 3)
           ======================================================= */}
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pt-8 pb-6">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-[22px] font-bold text-[#111827]">
                Our Brands
              </h2>
              <div className="w-10 h-[3px] bg-[#f48221] rounded-full mt-1.5" />
            </div>
            <button
              type="button"
              onClick={() => handleSelectCategory(null, null)}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#f48221] hover:underline cursor-pointer"
            >
              SEE ALL <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {visibleBrands.map((brand) => (
              <button
                key={brand.id}
                type="button"
                onClick={() => handleSelectBrand(brand.name)}
                className="bg-white rounded-xl border border-gray-200 hover:border-[#f48221] hover:shadow-sm transition-all h-24 px-4 flex flex-col items-center justify-center cursor-pointer"
              >
                <BrandLogoMark brandId={brand.id} />
              </button>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            {[0, 1].map((dot) => (
              <button
                key={dot}
                type="button"
                onClick={() => setBrandPage(dot)}
                aria-label={`Brands page ${dot + 1}`}
                className={`w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${
                  brandPage === dot
                    ? 'bg-[#f48221]'
                    : 'border border-[#f48221] bg-white'
                }`}
              />
            ))}
          </div>
        </section>

        {/* =======================================================
            5. MEN'S WINTER COLLECTION (5-Column Carousel matching Screenshot 3)
           ======================================================= */}
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pt-7 pb-6">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-[22px] font-bold text-[#111827]">
                Men&apos;s Winter Collection
              </h2>
              <div className="w-10 h-[3px] bg-[#f48221] rounded-full mt-1.5" />
            </div>
            <button
              type="button"
              onClick={() => handleSelectCategory(null, 'men')}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#f48221] hover:underline cursor-pointer"
            >
              VIEW ALL ITEMS <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {visibleMens.map((product) => (
              <CatalogProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onAddToCart={(p) => handleAddToCart(p)}
                onBuyNow={(p) => handleBuyNow(p)}
                onOpenDetail={setSelectedProduct}
                onToggleWishlist={toggleWishlist}
              />
            ))}
          </div>

          <div className="mt-5 flex items-center justify-center gap-2">
            {[0, 1, 2].map((dot) => (
              <button
                key={dot}
                type="button"
                onClick={() => setMensPage(dot)}
                aria-label={`Men's collection slide ${dot + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  mensPage === dot
                    ? 'w-4 bg-[#f48221]'
                    : 'w-2.5 border border-[#f48221] bg-white'
                }`}
              />
            ))}
          </div>
        </section>

        {/* =======================================================
            6. EXCLUSIVE COMBO DEALS (Peach Box matching Screenshot 4)
           ======================================================= */}
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 py-4">
          <div className="bg-[#fdf3eb] rounded-2xl p-5 sm:p-7 border border-[#f48221]/10">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#f48221] text-white flex items-center justify-center shadow-xs">
                  <Gift className="w-5 h-5" />
                </div>
                <h2 className="text-xl sm:text-[22px] font-bold text-[#111827]">
                  Exclusive Combo Deals
                </h2>
              </div>

              <button
                type="button"
                onClick={() => handleSelectCategory('combos')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#f48221] hover:bg-[#e07115] text-white text-[13px] font-semibold transition-colors cursor-pointer"
              >
                View All Combos <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {visibleCombos.map((product) => (
                <CatalogProductCard
                  key={product.id}
                  product={product}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onAddToCart={(p) => handleAddToCart(p)}
                  onBuyNow={(p) => handleBuyNow(p)}
                  onOpenDetail={setSelectedProduct}
                  onToggleWishlist={toggleWishlist}
                />
              ))}
            </div>

            <div className="mt-5 flex items-center justify-center gap-2">
              {[0, 1].map((dot) => (
                <button
                  key={dot}
                  type="button"
                  onClick={() => setComboPage(dot)}
                  aria-label={`Combos slide ${dot + 1}`}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    comboPage === dot
                      ? 'w-4 bg-[#f48221]'
                      : 'w-2.5 border border-[#f48221] bg-white'
                  }`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* =======================================================
            7. WOMEN'S WINTER COLLECTION (5-Column Carousel matching Screenshot 4 & 5)
           ======================================================= */}
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pt-8 pb-6">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-[22px] font-bold text-[#111827]">
                Women&apos;s Winter Collection
              </h2>
              <div className="w-10 h-[3px] bg-[#f48221] rounded-full mt-1.5" />
            </div>
            <button
              type="button"
              onClick={() => handleSelectCategory(null, 'women')}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#f48221] hover:underline cursor-pointer"
            >
              VIEW ALL ITEMS <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {visibleWomens.map((product) => (
              <CatalogProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onAddToCart={(p) => handleAddToCart(p)}
                onBuyNow={(p) => handleBuyNow(p)}
                onOpenDetail={setSelectedProduct}
                onToggleWishlist={toggleWishlist}
              />
            ))}
          </div>

          <div className="mt-5 flex items-center justify-center gap-2">
            {[0, 1, 2].map((dot) => (
              <button
                key={dot}
                type="button"
                onClick={() => setWomensPage(dot)}
                aria-label={`Women's collection slide ${dot + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  womensPage === dot
                    ? 'w-4 bg-[#f48221]'
                    : 'w-2.5 border border-[#f48221] bg-white'
                }`}
              />
            ))}
          </div>
        </section>

        {/* =======================================================
            8. FULL-WIDTH MID-PAGE BRAND BANNER (matching Screenshot 5 & 6)
           ======================================================= */}
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 py-5">
          <div className="relative rounded-xl overflow-hidden bg-gradient-to-r from-[#e6e7e9] via-[#f1f2f4] to-[#e4e6e8] border border-gray-200 min-h-[240px] sm:min-h-[280px] grid grid-cols-1 md:grid-cols-12 items-center">
            {/* Left Brand Typography (mirrors Swosti Food banner in Screenshot 5/6) */}
            <div className="md:col-span-5 p-8 sm:p-12 text-center md:text-left">
              <div className="inline-block">
                <div className="text-3xl sm:text-4xl font-black tracking-tight text-[#111827] italic">
                  Shitkala<sup className="text-xs not-italic ml-0.5">TM</sup>
                </div>
                <div className="text-xs font-semibold uppercase tracking-widest text-[#f48221] mt-1">
                  নিবাস উইন্টার ফ্যাশন · HERITAGE LINE
                </div>
              </div>
              <h3 className="mt-3 text-xl sm:text-2xl font-bold text-[#1f2937] leading-snug">
                শীতের উষ্ণতায় স্টাইল এবং প্রশান্তি
              </h3>
              <p className="mt-1.5 text-sm text-[#4b5563]">
                Pure Kashmiri Shawls, Tailored Wool Coats &amp; Insulated Outerwear for Men and Women.
              </p>
              <button
                type="button"
                onClick={() => handleSelectCategory('shawls', 'women')}
                className="mt-5 px-5 py-2.5 rounded-md bg-[#062c27] hover:bg-[#094039] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                Explore Heritage Collection
              </button>
            </div>

            {/* Right Studio Lineup Visual */}
            <div className="md:col-span-7 h-full flex items-end justify-center gap-3 sm:gap-5 px-6 pt-6 pb-4">
              <div
                onClick={() => setSelectedProduct(PRODUCTS[1])}
                className="w-32 sm:w-40 h-44 sm:h-52 bg-white rounded-t-xl shadow-md p-2 cursor-pointer hover:-translate-y-1 transition-transform"
              >
                <ProductVisual
                  image="/src/assets/images/product_women_wool_coat_1796489363714.jpg"
                  title="Women's Wool Coat"
                  className="w-full h-full"
                />
              </div>
              <div
                onClick={() => setSelectedProduct(PRODUCTS[0])}
                className="w-36 sm:w-44 h-48 sm:h-56 bg-white rounded-t-xl shadow-lg p-2 cursor-pointer hover:-translate-y-1 transition-transform"
              >
                <ProductVisual
                  image="/src/assets/images/product_men_puffer_jacket_1796489364623.jpg"
                  title="Men's Puffer Jacket"
                  className="w-full h-full"
                />
              </div>
              <div
                onClick={() => setSelectedProduct(PRODUCTS[3])}
                className="hidden sm:block w-32 sm:w-40 h-40 sm:h-48 bg-white rounded-t-xl shadow-md p-2 cursor-pointer hover:-translate-y-1 transition-transform"
              >
                <ProductVisual
                  image="/src/assets/images/product_winter_gift_combo_1796489364536.jpg"
                  title="Winter Gift Box"
                  className="w-full h-full"
                />
              </div>
            </div>
          </div>
        </section>

        {/* =======================================================
            9. WINTER ACCESSORIES & ESSENTIALS (5-Column Row matching Screenshot 6)
           ======================================================= */}
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pt-7 pb-6">
          <div className="flex items-end justify-between mb-5">
            <div>
              <h2 className="text-xl sm:text-[22px] font-bold text-[#111827]">
                Winter Accessories &amp; Essentials
              </h2>
              <div className="w-10 h-[3px] bg-[#f48221] rounded-full mt-1.5" />
            </div>
            <button
              type="button"
              onClick={() => handleSelectCategory('caps-scarves')}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#f48221] hover:underline cursor-pointer"
            >
              VIEW ALL ITEMS <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {visibleAccessories.map((product) => (
              <CatalogProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onAddToCart={(p) => handleAddToCart(p)}
                onBuyNow={(p) => handleBuyNow(p)}
                onOpenDetail={setSelectedProduct}
                onToggleWishlist={toggleWishlist}
              />
            ))}
          </div>

          <div className="mt-5 flex items-center justify-center gap-2">
            {[0, 1].map((dot) => (
              <button
                key={dot}
                type="button"
                onClick={() => setAccPage(dot)}
                aria-label={`Accessories slide ${dot + 1}`}
                className={`h-2.5 rounded-full transition-all cursor-pointer ${
                  accPage === dot
                    ? 'w-4 bg-[#f48221]'
                    : 'w-2.5 border border-[#f48221] bg-white'
                }`}
              />
            ))}
          </div>
        </section>

        {/* =======================================================
            10. JUST FOR YOU (5x2 Grid + Gender Filter Tabs matching Screenshot 7)
           ======================================================= */}
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pt-8 pb-6">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
            <div>
              <h2 className="text-xl sm:text-[22px] font-bold text-[#111827]">
                Just For You
              </h2>
              <div className="w-10 h-[3px] bg-[#f48221] rounded-full mt-1.5" />
            </div>

            {/* Interactive Gender Tabs so users can quickly toggle Men / Women */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center bg-gray-100 p-1 rounded-lg">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'men', label: "Men's" },
                    { id: 'women', label: "Women's" },
                    { id: 'unisex', label: 'Unisex' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setJustForYouTab(tab.id)}
                    className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      justForYouTab === tab.id
                        ? 'bg-white text-[#111827] shadow-xs'
                        : 'text-gray-600 hover:text-[#111827]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => handleSelectCategory(null, null)}
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#f48221] hover:underline cursor-pointer ml-2"
              >
                VIEW ALL PRODUCTS <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {justForYouProducts.map((product) => (
              <CatalogProductCard
                key={`jfy-${product.id}`}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onAddToCart={(p) => handleAddToCart(p)}
                onBuyNow={(p) => handleBuyNow(p)}
                onOpenDetail={setSelectedProduct}
                onToggleWishlist={toggleWishlist}
              />
            ))}
          </div>
        </section>

        {/* =======================================================
            11. CUSTOMER REVIEWS (3-Column Grid matching Screenshot 8)
           ======================================================= */}
        <section className="max-w-[1360px] mx-auto px-4 lg:px-8 pt-10 pb-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {visibleReviews.map((review) => (
              <div
                key={review.id}
                className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col justify-between shadow-[0_1px_6px_rgba(0,0,0,0.02)]"
              >
                <div>
                  <p className="text-[14px] text-[#4b5563] leading-relaxed">
                    {review.quote}
                  </p>
                  <div className="mt-4 flex items-center gap-1 text-[#f59e0b]">
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <div
                    className="w-11 h-11 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                    style={{ backgroundColor: review.avatarBg }}
                  >
                    {review.initials}
                  </div>
                  <div>
                    <div className="text-[14px] font-bold text-[#111827]">
                      {review.name}
                    </div>
                    <div className="text-[12px] text-[#6b7280]">{review.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-center gap-2">
            {[0, 1].map((dot) => (
              <button
                key={dot}
                type="button"
                onClick={() => setReviewPage(dot)}
                aria-label={`Reviews page ${dot + 1}`}
                className={`w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${
                  reviewPage === dot
                    ? 'bg-[#f48221]'
                    : 'border border-[#f48221] bg-white'
                }`}
              />
            ))}
          </div>
        </section>
      </main>

      {/* =======================================================
          12. 5-COLUMN FOOTER (matching Screenshot 8)
         ======================================================= */}
      <Footer
        onSelectCategory={handleSelectCategory}
        onOpenTrackOrder={() => setTrackOrderOpen(true)}
        onOpenSupport={() => setSupportOpen(true)}
        onOpenAdmin={() => navigateTo('/admin')}
      />

      {/* =======================================================
          FLOATING STICKY RIGHT-EDGE MINI CART TAB (matching Screenshots)
         ======================================================= */}
      <button
        type="button"
        onClick={() => setCartOpen(true)}
        aria-label="Open shopping cart"
        className="fixed right-0 top-1/2 -translate-y-1/2 z-30 rounded-l-lg overflow-hidden shadow-lg border border-gray-200 cursor-pointer group hidden sm:block"
      >
        <div className="bg-[#f48221] group-hover:bg-[#e07115] text-white px-3 py-2 flex flex-col items-center justify-center transition-colors">
          <ShoppingBag className="w-5 h-5" />
          <span className="text-[11px] font-bold mt-1 tabular-nums">
            {cartCount} {cartCount === 1 ? 'Item' : 'Items'}
          </span>
        </div>
        <div className="bg-white text-[#f48221] px-2.5 py-1.5 text-[11.5px] font-bold text-center tabular-nums">
          ৳{cartSubtotal.toFixed(2)}
        </div>
      </button>

      {/* Floating Scroll-to-Top & Chat Support Buttons (Bottom-Right matching Screenshots) */}
      <div className="fixed bottom-5 right-5 z-30 flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="w-10 h-10 rounded-full bg-[#f48221] hover:bg-[#e07115] text-white shadow-md flex items-center justify-center transition-colors cursor-pointer"
        >
          <ChevronUp className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={() => setSupportOpen(true)}
          aria-label="Customer support chat"
          className="w-12 h-12 rounded-full bg-[#f48221] hover:bg-[#e07115] text-white shadow-lg flex items-center justify-center transition-colors cursor-pointer"
        >
          <MessageSquare className="w-6 h-6" />
        </button>
      </div>

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 bg-[#062c27] text-white text-xs sm:text-sm font-medium px-4 py-2.5 rounded-lg shadow-lg">
          {toastMsg}
        </div>
      )}

      {/* Interactive Modals & Drawers */}
      <ProductDetailModal
        key={selectedProduct?.id || 'empty'}
        product={selectedProduct}
        isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
        onToggleWishlist={toggleWishlist}
      />

      <CartDrawer
        open={cartOpen}
        items={cart}
        lastOrder={lastOrder}
        onClose={() => setCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
      />

      <WishlistModal
        open={wishlistOpen}
        products={wishlistProducts}
        onClose={() => setWishlistOpen(false)}
        onMoveToCart={(p) => {
          handleAddToCart(p);
          setWishlistIds((prev) => prev.filter((id) => id !== p.id));
        }}
        onRemoveWishlist={toggleWishlist}
      />

      <TrackOrderModal
        open={trackOrderOpen}
        lastOrder={lastOrder}
        onClose={() => setTrackOrderOpen(false)}
      />

      <SignInModal
        open={signInOpen}
        userName={userName}
        onClose={() => setSignInOpen(false)}
        onSignIn={(name) => {
          setUserName(name);
          showToast(`Welcome, ${name}!`);
        }}
        onSignOut={() => {
          setUserName(null);
          showToast('Signed out');
        }}
      />

      <SupportModal open={supportOpen} onClose={() => setSupportOpen(false)} />
    </div>
  );
}
