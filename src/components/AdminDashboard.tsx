import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  Camera,
  Check,
  ChevronDown,
  Cloud,
  Copy,
  Database,
  Eye,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  ShoppingBag,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { FEATURED_CATEGORIES, PRODUCTS as DEMO_PRODUCTS } from '../data/winterCatalog';
import {
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signOut,
} from '../lib/firebase';
import {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_UPLOAD_PRESET,
  CloudinaryMediaItem,
  getCachedCloudinaryMedia,
  isCloudinaryUrl,
  removeCachedCloudinaryMedia,
  uploadImageToCloudinary,
} from '../lib/cloudinary';
import {
  ArtworkVariant,
  CategorySlug,
  GenderAudience,
  OrderStatus,
  Product,
} from '../types/store';
import { ProductVisual } from './ProductArtwork';

interface AdminDashboardProps {
  user: User;
  firestoreProducts: Product[];
  usingDemoFallback: boolean;
  onBackToStore: () => void;
}

interface AdminOrderDoc {
  orderId: string;
  userId: string;
  customerName: string;
  phone: string;
  address: string;
  city: 'Dhaka' | 'Outside Dhaka';
  subtotal: number;
  deliveryFee: number;
  total: number;
  productCost?: number;
  returnCost?: number;
  returnReason?: string;
  itemCount: number;
  itemsSummary: string;
  status: OrderStatus;
  createdAt?: { toDate?: () => Date };
}

interface AdminTeamMember {
  uid: string;
  email: string;
  displayName: string;
  role: 'super_admin' | 'manager';
  addedBy: string;
}

type AdminTab = 'overview' | 'orders' | 'products' | 'media' | 'finance' | 'team';
type OrderFilterTab = 'pending' | 'active' | 'delivered' | 'returned' | 'denied';

const STUDIO_IMAGES = [
  {
    label: "Men's Puffer Jacket",
    url: '/src/assets/images/product_men_puffer_jacket_1796489364623.jpg',
  },
  {
    label: "Women's Wool Coat",
    url: '/src/assets/images/product_women_wool_coat_1796489363714.jpg',
  },
  {
    label: 'Fleece Hoodie',
    url: '/src/assets/images/product_unisex_fleece_hoodie_1796489364056.jpg',
  },
  {
    label: 'Winter Gift Combo',
    url: '/src/assets/images/product_winter_gift_combo_1796489364536.jpg',
  },
];

const ARTWORK_OPTIONS: ArtworkVariant[] = [
  'denim-sherpa',
  'cable-sweater',
  'leather-biker',
  'zip-fleece',
  'thermal-set',
  'corduroy-shirt',
  'pashmina-shawl',
  'knit-cardigan',
  'women-parka',
  'velvet-kurti',
  'women-turtleneck',
  'beanie-cap',
  'wool-muffler',
  'touch-gloves',
  'thermal-socks',
  'kids-hoodie',
  'winter-boots',
  'combo-couple-hoodie',
  'combo-men-pack',
  'combo-women-shawl',
  'combo-family-set',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  firestoreProducts,
  usingDemoFallback,
  onBackToStore,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [orderTab, setOrderTab] = useState<OrderFilterTab>('pending');
  const [orderSearch, setOrderSearch] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState<'all' | GenderAudience>('all');

  const [orders, setOrders] = useState<AdminOrderDoc[]>([]);
  const [team, setTeam] = useState<AdminTeamMember[]>([]);
  const [seeding, setSeeding] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  // Inspect Order Modal & Return Modal State
  const [inspectOrder, setInspectOrder] = useState<AdminOrderDoc | null>(null);
  const [returnTargetOrder, setReturnTargetOrder] = useState<AdminOrderDoc | null>(null);
  const [returnCostInput, setReturnCostInput] = useState('180');
  const [returnReasonInput, setReturnReasonInput] = useState('Size mismatch / Customer return');

  // Product Form Modal State
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [pTitle, setPTitle] = useState('');
  const [pSubtitle, setPSubtitle] = useState('');
  const [pGender, setPGender] = useState<GenderAudience>('men');
  const [pCategory, setPCategory] = useState<CategorySlug>('mens-jackets');
  const [pBrand, setPBrand] = useState('নিবাস উইন্টার ফ্যাশন');
  const [pPrice, setPPrice] = useState('1850');
  const [pCostPrice, setPCostPrice] = useState('1150');
  const [pOriginalPrice, setPOriginalPrice] = useState('2150');
  const [pStock, setPStock] = useState('25');
  const [pBadgeText, setPBadgeText] = useState('');
  const [pImage, setPImage] = useState('');
  const [pArtwork, setPArtwork] = useState<ArtworkVariant>('denim-sherpa');
  const [pSizes, setPSizes] = useState('M, L, XL');
  const [pFabric, setPFabric] = useState('Premium Winter Wool & Fleece Blend');
  const [pDescription, setPDescription] = useState('');
  const [savingProduct, setSavingProduct] = useState(false);

  // Cloudinary Image Upload & Media Library State
  const [mediaItems, setMediaItems] = useState<CloudinaryMediaItem[]>(() =>
    getCachedCloudinaryMedia()
  );
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDraggingProductImg, setIsDraggingProductImg] = useState(false);
  const [isDraggingLibraryImg, setIsDraggingLibraryImg] = useState(false);
  const [imageDropdownOpen, setImageDropdownOpen] = useState(false);

  const productGalleryInputRef = useRef<HTMLInputElement>(null);
  const productCameraInputRef = useRef<HTMLInputElement>(null);
  const libraryGalleryInputRef = useRef<HTMLInputElement>(null);
  const libraryCameraInputRef = useRef<HTMLInputElement>(null);

  // Add Admin Team Form State
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminName, setNewAdminName] = useState('');
  const [newAdminRole, setNewAdminRole] = useState<'manager' | 'super_admin'>('manager');

  const notify = (msg: string) => {
    setBannerMsg(msg);
    setTimeout(() => {
      setBannerMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Sync any guest orders queued on storefront localStorage into Firestore as 'Pending'
  useEffect(() => {
    const syncGuestOrders = async () => {
      try {
        const raw = localStorage.getItem('nibas_pending_guest_orders');
        if (!raw) return;
        const queue = JSON.parse(raw) as Array<{
          orderId: string;
          customerName: string;
          phone: string;
          address: string;
          city: 'Dhaka' | 'Outside Dhaka';
          subtotal: number;
          deliveryFee: number;
          total: number;
          productCost?: number;
          itemCount: number;
          itemsSummary: string;
        }>;
        if (!Array.isArray(queue) || queue.length === 0) return;

        for (const item of queue) {
          await setDoc(doc(db, 'orders', item.orderId), {
            orderId: item.orderId,
            userId: user.uid,
            customerName: item.customerName,
            phone: item.phone,
            address: item.address,
            city: item.city,
            subtotal: item.subtotal,
            deliveryFee: item.deliveryFee,
            total: item.total,
            productCost: item.productCost ?? Math.round(item.subtotal * 0.65),
            itemCount: item.itemCount,
            itemsSummary: item.itemsSummary,
            status: 'Pending',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        localStorage.removeItem('nibas_pending_guest_orders');
        notify(`Synced ${queue.length} new storefront order(s)!`);
      } catch (error) {
        console.warn('Guest order sync skipped:', error);
      }
    };
    syncGuestOrders();
  }, [user.uid]);

  // Live Orders & Admin Team listeners
  useEffect(() => {
    const ordersPath = 'orders';
    const ordersQ = query(
      collection(db, ordersPath),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const unsubOrders = onSnapshot(
      ordersQ,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as AdminOrderDoc);
        setOrders(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, ordersPath);
      }
    );

    const adminsPath = 'admins';
    const adminsQ = query(collection(db, adminsPath), limit(50));
    const unsubAdmins = onSnapshot(
      adminsQ,
      (snap) => {
        const list = snap.docs.map((d) => d.data() as AdminTeamMember);
        setTeam(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, adminsPath);
      }
    );

    const mediaPath = 'media';
    const mediaQ = query(
      collection(db, mediaPath),
      orderBy('createdAt', 'desc'),
      limit(60)
    );
    const unsubMedia = onSnapshot(
      mediaQ,
      (snap) => {
        const remote = snap.docs.map((d) => {
          const data = d.data() as CloudinaryMediaItem;
          return {
            id: data.id || d.id,
            secureUrl: data.secureUrl,
            publicId: data.publicId,
            fileName: data.fileName,
            format: data.format || 'jpg',
            width: Number(data.width || 0),
            height: Number(data.height || 0),
            bytes: Number(data.bytes || 0),
          };
        });
        const cached = getCachedCloudinaryMedia();
        const mergedMap = new Map<string, CloudinaryMediaItem>();
        for (const item of [...remote, ...cached]) {
          if (item.secureUrl && !mergedMap.has(item.secureUrl)) {
            mergedMap.set(item.secureUrl, item);
          }
        }
        setMediaItems(Array.from(mergedMap.values()));
      },
      (error) => {
        console.warn('Media registry sync skipped:', error);
      }
    );

    return () => {
      unsubOrders();
      unsubAdmins();
      unsubMedia();
    };
  }, []);

  const displayedProducts = usingDemoFallback ? DEMO_PRODUCTS : firestoreProducts;

  const filteredProducts = useMemo(() => {
    return displayedProducts.filter((p) => {
      if (genderFilter !== 'all' && p.gender !== genderFilter) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [displayedProducts, genderFilter, searchTerm]);

  // === Order Queues & Financial Accounting ===
  const pendingOrders = useMemo(
    () => orders.filter((o) => o.status === 'Pending'),
    [orders]
  );
  const activeOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === 'Confirmed' ||
          o.status === 'Packing' ||
          o.status === 'On the Way'
      ),
    [orders]
  );
  const deliveredOrders = useMemo(
    () => orders.filter((o) => o.status === 'Delivered'),
    [orders]
  );
  const returnedOrders = useMemo(
    () => orders.filter((o) => o.status === 'Returned'),
    [orders]
  );
  const deniedOrders = useMemo(
    () => orders.filter((o) => o.status === 'Denied'),
    [orders]
  );

  // Total orders received (Pending + Active + Delivered + Returned)
  const receivedOrdersCount = useMemo(
    () => orders.filter((o) => o.status !== 'Denied').length,
    [orders]
  );

  // Financial Metrics (Earnings, Product Cost, Return Cost, Gross Profit, Net Profit / Loss)
  const financeStats = useMemo(() => {
    const earningOrders = orders.filter(
      (o) =>
        o.status === 'Confirmed' ||
        o.status === 'Packing' ||
        o.status === 'On the Way' ||
        o.status === 'Delivered'
    );

    const grossEarnings = earningOrders.reduce((s, o) => s + (o.subtotal || 0), 0);
    const totalCOGS = earningOrders.reduce(
      (s, o) => s + (o.productCost ?? Math.round((o.subtotal || 0) * 0.65)),
      0
    );
    const grossProfit = grossEarnings - totalCOGS;

    const totalReturnCost = returnedOrders.reduce(
      (s, o) => s + (o.returnCost ?? (o.deliveryFee || 60) * 2),
      0
    );
    const returnedMerchandiseValue = returnedOrders.reduce(
      (s, o) => s + (o.subtotal || 0),
      0
    );

    const netProfitOrLoss = grossProfit - totalReturnCost;
    const returnRate =
      receivedOrdersCount > 0
        ? Math.round((returnedOrders.length / receivedOrdersCount) * 100)
        : 0;

    return {
      grossEarnings,
      totalCOGS,
      grossProfit,
      totalReturnCost,
      returnedMerchandiseValue,
      netProfitOrLoss,
      returnRate,
    };
  }, [orders, returnedOrders, receivedOrdersCount]);

  const filteredOrdersForTab = useMemo(() => {
    const base =
      orderTab === 'pending'
        ? pendingOrders
        : orderTab === 'active'
          ? activeOrders
          : orderTab === 'delivered'
            ? deliveredOrders
            : orderTab === 'returned'
              ? returnedOrders
              : deniedOrders;

    if (!orderSearch.trim()) return base;
    const q = orderSearch.toLowerCase();
    return base.filter(
      (o) =>
        o.orderId.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q)
    );
  }, [
    orderTab,
    orderSearch,
    pendingOrders,
    activeOrders,
    deliveredOrders,
    returnedOrders,
    deniedOrders,
  ]);

  const lowStockProducts = useMemo(
    () => displayedProducts.filter((p) => (p.stock || 0) <= 20),
    [displayedProducts]
  );

  // Actions
  const handleConfirmIncomingOrder = async (order: AdminOrderDoc) => {
    const docPath = `orders/${order.orderId}`;
    try {
      await updateDoc(doc(db, 'orders', order.orderId), {
        status: 'Confirmed',
        updatedAt: serverTimestamp(),
      });
      if (inspectOrder?.orderId === order.orderId) setInspectOrder(null);
      notify(`Order #${order.orderId} confirmed and moved out of Pending queue.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  };

  const handleDenyIncomingOrder = async (order: AdminOrderDoc) => {
    const docPath = `orders/${order.orderId}`;
    try {
      await updateDoc(doc(db, 'orders', order.orderId), {
        status: 'Denied',
        updatedAt: serverTimestamp(),
      });
      if (inspectOrder?.orderId === order.orderId) setInspectOrder(null);
      notify(`Order #${order.orderId} denied and removed from incoming queue.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  };

  const handleOrderStatusChange = async (
    order: AdminOrderDoc,
    newStatus: OrderStatus
  ) => {
    if (newStatus === 'Returned') {
      setReturnTargetOrder(order);
      setReturnCostInput(String(order.returnCost ?? (order.deliveryFee || 60) * 2 + 60));
      setReturnReasonInput(order.returnReason || 'Size mismatch / Customer return');
      return;
    }

    const docPath = `orders/${order.orderId}`;
    try {
      await updateDoc(doc(db, 'orders', order.orderId), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      notify(`Order #${order.orderId} updated to ${newStatus}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  };

  const handleConfirmReturnSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!returnTargetOrder) return;
    const costVal = Math.max(0, Math.min(500000, Number(returnCostInput) || 0));
    const docPath = `orders/${returnTargetOrder.orderId}`;
    try {
      await updateDoc(doc(db, 'orders', returnTargetOrder.orderId), {
        status: 'Returned',
        returnCost: costVal,
        returnReason: returnReasonInput.trim().slice(0, 200) || 'Customer return',
        updatedAt: serverTimestamp(),
      });
      notify(
        `Order #${returnTargetOrder.orderId} marked Returned (Return cost: ৳${costVal})`
      );
      setReturnTargetOrder(null);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, docPath);
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    const docPath = `orders/${orderId}`;
    try {
      await deleteDoc(doc(db, 'orders', orderId));
      notify(`Order #${orderId} permanently removed.`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  };

  const handleSimulateIncomingOrder = async () => {
    const orderId = `WB-${Math.floor(2000 + Math.random() * 800)}`;
    const sample = displayedProducts[0] || DEMO_PRODUCTS[0];
    const subtotal = sample.price;
    const deliveryFee = 60;
    const productCost = sample.costPrice ?? Math.round(sample.price * 0.65);
    const docPath = `orders/${orderId}`;
    try {
      await setDoc(doc(db, 'orders', orderId), {
        orderId,
        userId: user.uid,
        customerName: 'Ariful Haque (Demo Order)',
        phone: '01711223344',
        address: 'House 14, Road 6, Dhanmondi, Dhaka',
        city: 'Dhaka',
        subtotal,
        deliveryFee,
        total: subtotal + deliveryFee,
        productCost,
        itemCount: 1,
        itemsSummary: `${sample.title} x1 (${sample.sizes[0] || 'L'})`,
        status: 'Pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      notify(`New incoming order #${orderId} arrived!`);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  };

  const handleSeedDemoCatalog = async () => {
    setSeeding(true);
    const path = 'products';
    try {
      const batch = writeBatch(db);
      for (const item of DEMO_PRODUCTS.slice(0, 10)) {
        const ref = doc(db, path, item.id);
        batch.set(ref, {
          id: item.id,
          title: item.title.slice(0, 140),
          subtitle: (item.subtitle || '').slice(0, 200),
          gender: item.gender,
          category: item.category,
          categoryLabel: item.categoryLabel,
          brand: item.brand.slice(0, 80),
          price: item.price,
          costPrice: item.costPrice ?? Math.round(item.price * 0.65),
          ...(item.originalPrice ? { originalPrice: item.originalPrice } : {}),
          ...(item.image ? { image: item.image } : {}),
          ...(item.artwork ? { artwork: item.artwork } : {}),
          ...(item.badgeText ? { badgeText: item.badgeText } : {}),
          ...(item.discountBadge ? { discountBadge: item.discountBadge } : {}),
          ...(item.savePercent ? { savePercent: item.savePercent } : {}),
          isCombo: Boolean(item.isCombo),
          sizes: item.sizes.slice(0, 8),
          colors: item.colors.slice(0, 8),
          description: item.description.slice(0, 1000),
          fabric: item.fabric.slice(0, 200),
          stock: item.stock,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      notify('Imported 10 starter winter products into Firestore!');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    } finally {
      setSeeding(false);
    }
  };

  const handleUploadFiles = async (
    fileList: FileList | File[] | null,
    assignToForm: boolean
  ) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    setUploadError(null);
    setUploadingImage(true);
    setUploadProgress(5);

    let uploadedCount = 0;
    let lastUploadedUrl = '';

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const item = await uploadImageToCloudinary(file, (pct) => {
          const overall = Math.round(((i + pct / 100) / files.length) * 100);
          setUploadProgress(overall);
        });

        lastUploadedUrl = item.secureUrl;
        uploadedCount += 1;

        setMediaItems((prev) => {
          const rest = prev.filter((m) => m.secureUrl !== item.secureUrl);
          return [item, ...rest];
        });

        try {
          await setDoc(doc(db, 'media', item.id), {
            id: item.id,
            secureUrl: item.secureUrl.slice(0, 500),
            publicId: item.publicId.slice(0, 250),
            fileName: item.fileName.slice(0, 140),
            format: item.format.slice(0, 20),
            width: item.width,
            height: item.height,
            bytes: item.bytes,
            uploadedBy: user.uid,
            createdAt: serverTimestamp(),
          });
        } catch (fsErr) {
          console.warn('Could not mirror media metadata to Firestore:', fsErr);
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'Cloudinary সার্ভারে ছবি আপলোড ব্যর্থ হয়েছে।';
        setUploadError(msg);
      }
    }

    if (assignToForm && lastUploadedUrl) {
      setPImage(lastUploadedUrl);
      notify('ছবি Cloudinary-তে আপলোড সম্পন্ন হয়েছে!');
    } else if (uploadedCount > 0) {
      notify(`${uploadedCount}টি ছবি Cloudinary-তে আপলোড হয়েছে!`);
    }

    setUploadingImage(false);
    setUploadProgress(0);
  };

  const handleDeleteMediaItem = async (item: CloudinaryMediaItem) => {
    removeCachedCloudinaryMedia(item.secureUrl);
    setMediaItems((prev) => prev.filter((m) => m.id !== item.id && m.secureUrl !== item.secureUrl));
    try {
      await deleteDoc(doc(db, 'media', item.id));
    } catch {
      // Cached-only items do not exist in Firestore
    }
    notify('ছবি মিডিয়া লাইব্রেরি থেকে সরানো হয়েছে।');
  };

  const openCreateModal = (initialImageUrl?: string) => {
    setEditingProduct(null);
    setPTitle('');
    setPSubtitle('');
    setPGender('men');
    setPCategory('mens-jackets');
    setPBrand('নিবাস উইন্টার ফ্যাশন');
    setPPrice('1850');
    setPCostPrice('1150');
    setPOriginalPrice('2200');
    setPStock('30');
    setPBadgeText('Best Selling');
    setPImage(
      initialImageUrl ??
        '/src/assets/images/product_men_puffer_jacket_1796489364623.jpg'
    );
    setPArtwork('denim-sherpa');
    setPSizes('M, L, XL, XXL');
    setPFabric('Water-resistant Shell · Warm Fleece Lining');
    setPDescription('Warm winter apparel crafted for style and comfort.');
    setUploadError(null);
    setUploadProgress(0);
    setImageDropdownOpen(false);
    setFormOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setPTitle(p.title);
    setPSubtitle(p.subtitle || '');
    setPGender(p.gender);
    setPCategory(p.category);
    setPBrand(p.brand);
    setPPrice(String(p.price));
    setPCostPrice(String(p.costPrice ?? Math.round(p.price * 0.65)));
    setPOriginalPrice(p.originalPrice ? String(p.originalPrice) : '');
    setPStock(String(p.stock));
    setPBadgeText(p.badgeText || '');
    setPImage(p.image || '');
    setPArtwork(p.artwork || 'denim-sherpa');
    setPSizes(p.sizes.join(', '));
    setPFabric(p.fabric);
    setPDescription(p.description);
    setUploadError(null);
    setUploadProgress(0);
    setImageDropdownOpen(false);
    setFormOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(1, Math.min(500000, Number(pPrice) || 0));
    const numericCost = Math.max(0, Math.min(500000, Number(pCostPrice) || 0));
    const numericOriginal = pOriginalPrice.trim()
      ? Math.max(0, Math.min(500000, Number(pOriginalPrice) || 0))
      : undefined;
    const numericStock = Math.max(0, Math.min(100000, Number(pStock) || 0));

    const categoryMeta =
      FEATURED_CATEGORIES.find((c) => c.slug === pCategory)?.label ||
      (pCategory === 'combos' ? 'Combos' : 'Winterwear');

    const parsedSizes = pSizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 8);
    if (parsedSizes.length === 0) parsedSizes.push('Free Size');

    const savePct =
      numericOriginal && numericOriginal > numericPrice
        ? Math.min(
            95,
            Math.round(((numericOriginal - numericPrice) / numericOriginal) * 100)
          )
        : undefined;

    const productId =
      editingProduct && !usingDemoFallback
        ? editingProduct.id
        : `wb-${pGender}-${Date.now()}`;

    const docPath = `products/${productId}`;
    setSavingProduct(true);
    try {
      const payload: Record<string, unknown> = {
        id: productId,
        title: pTitle.trim().slice(0, 140),
        subtitle: pSubtitle.trim().slice(0, 200),
        gender: pGender,
        category: pCategory,
        categoryLabel: categoryMeta.slice(0, 60),
        brand: (pBrand.trim() || 'নিবাস উইন্টার ফ্যাশন').slice(0, 80),
        price: numericPrice,
        costPrice: numericCost,
        isCombo: pCategory === 'combos',
        sizes: parsedSizes,
        colors: editingProduct?.colors?.length
          ? editingProduct.colors.slice(0, 8)
          : [{ name: 'Classic Black', hex: '#18181b' }],
        description: (pDescription.trim() || 'Premium winter fashion item.').slice(
          0,
          1000
        ),
        fabric: (pFabric.trim() || 'Winter Wool Blend').slice(0, 200),
        stock: numericStock,
        updatedAt: serverTimestamp(),
      };

      if (numericOriginal && numericOriginal > 0)
        payload.originalPrice = numericOriginal;
      if (pImage.trim()) payload.image = pImage.trim().slice(0, 500);
      else payload.artwork = pArtwork;
      if (pBadgeText.trim()) payload.badgeText = pBadgeText.trim().slice(0, 40);
      if (savePct) payload.savePercent = savePct;

      if (editingProduct && !usingDemoFallback) {
        const updatePayload = { ...payload };
        delete updatePayload.id;
        await updateDoc(doc(db, 'products', productId), updatePayload);
        notify(`Updated "${pTitle}"`);
      } else {
        await setDoc(doc(db, 'products', productId), {
          ...payload,
          createdBy: user.uid,
          createdAt: serverTimestamp(),
        });
        notify(`Published "${pTitle}" to storefront!`);
      }
      setFormOpen(false);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (usingDemoFallback) {
      notify('Import starter products first or add a new product to manage Firestore items.');
      return;
    }
    const docPath = `products/${product.id}`;
    try {
      await deleteDoc(doc(db, 'products', product.id));
      notify(`Deleted "${product.title}"`);
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanUid = newAdminUid.trim();
    if (!cleanUid) return;
    const docPath = `admins/${cleanUid}`;
    try {
      await setDoc(doc(db, 'admins', cleanUid), {
        uid: cleanUid,
        email: newAdminEmail.trim().slice(0, 160),
        displayName: (newAdminName.trim() || 'Admin').slice(0, 100),
        role: newAdminRole,
        addedBy: user.uid,
        createdAt: serverTimestamp(),
      });
      setNewAdminUid('');
      setNewAdminEmail('');
      setNewAdminName('');
      notify('Added admin team member!');
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, docPath);
    }
  };

  const handleRemoveAdmin = async (uid: string) => {
    const docPath = `admins/${uid}`;
    try {
      await deleteDoc(doc(db, 'admins', uid));
      notify('Removed admin access');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  };

  const marginPreview = useMemo(() => {
    const p = Number(pPrice) || 0;
    const c = Number(pCostPrice) || 0;
    const diff = p - c;
    const pct = p > 0 ? Math.round((diff / p) * 100) : 0;
    return { diff, pct };
  }, [pPrice, pCostPrice]);

  return (
    <div className="min-h-screen bg-[#f4f6f8] flex flex-col lg:flex-row text-[#1f2937]">
      {/* Left Sidebar (250px) */}
      <aside className="w-full lg:w-[250px] bg-[#062c27] text-white shrink-0 flex flex-col justify-between">
        <div>
          <div className="p-5 border-b border-white/10 flex items-center justify-between lg:block">
            <div className="bg-white rounded-lg px-3 py-2 inline-block">
              <img
                src="/assets/aistudio/___________________________1__1898ac0a.png"
                alt="নিবাস উইন্টার ফ্যাশন"
                referrerPolicy="no-referrer"
                className="h-10 w-auto object-contain"
              />
            </div>
            <div className="text-[11px] uppercase tracking-wider text-white/60 font-semibold mt-2">
              E-Commerce Admin
            </div>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {(
              [
                { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
                {
                  id: 'orders',
                  label: `Orders (${pendingOrders.length} New)`,
                  icon: ShoppingBag,
                },
                { id: 'products', label: 'Products & Stock', icon: Package },
                {
                  id: 'media',
                  label: `Cloudinary Media (${mediaItems.length})`,
                  icon: ImageIcon,
                },
                { id: 'finance', label: 'Profit & Loss', icon: BarChart3 },
                { id: 'team', label: 'Admin Team', icon: Users },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#f48221] text-white'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Admin User Info */}
        <div className="p-4 border-t border-white/10 space-y-2.5 hidden lg:block">
          <div className="text-xs">
            <div className="font-semibold text-white truncate">
              {user.displayName || 'Store Owner'}
            </div>
            <div className="text-white/60 truncate">{user.email}</div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onBackToStore}
              className="py-1.5 px-2.5 rounded bg-white/10 hover:bg-white/20 text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              Store <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => signOut(auth)}
              className="py-1.5 px-2.5 rounded bg-white/10 hover:bg-red-600/80 text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-5 lg:px-8 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="text-xs text-[#6b7280] flex items-center gap-1.5">
              <span>নিবাস উইন্টার ফ্যাশন</span>
              <span>/</span>
              <span className="capitalize font-medium text-[#111827]">
                {activeTab === 'finance'
                  ? 'Profit & Loss'
                  : activeTab === 'media'
                    ? 'Cloudinary Media'
                    : activeTab}
              </span>
            </div>
            <h1 className="text-lg font-bold text-[#111827] truncate">
              {activeTab === 'overview'
                ? 'Store Overview & Incoming Orders'
                : activeTab === 'orders'
                  ? 'Order & Return Management'
                  : activeTab === 'products'
                    ? 'Winter Catalog & Inventory'
                    : activeTab === 'media'
                      ? 'Cloudinary Image Hosting & Uploads'
                      : activeTab === 'finance'
                        ? 'Earnings, Return Cost, Profit & Loss'
                        : 'Authorized Admin Team'}
            </h1>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleSimulateIncomingOrder}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-gray-200 hover:border-[#f48221] text-xs font-semibold text-[#374151] hover:text-[#f48221] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Test Incoming Order
            </button>
            <button
              type="button"
              onClick={() => openCreateModal()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#f48221] hover:bg-[#e07115] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Add Product
            </button>
          </div>
        </header>

        <main className="p-5 lg:p-8 space-y-6 flex-1">
          {bannerMsg && (
            <div className="bg-[#062c27] text-white px-4 py-2.5 rounded-lg text-xs sm:text-sm font-medium flex items-center justify-between">
              <span>{bannerMsg}</span>
              <button
                type="button"
                onClick={() => setBannerMsg(null)}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {usingDemoFallback && (
            <div className="bg-[#fff7ef] border border-[#f48221]/30 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="text-sm font-bold text-[#111827]">
                  Storefront is currently displaying starter demo products
                </div>
                <p className="text-xs text-[#4b5563]">
                  Import 10 starter winter products into Firestore to edit prices, cost, and stock live.
                </p>
              </div>
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeedDemoCatalog}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#062c27] hover:bg-[#094039] text-white text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-60"
              >
                <Database className="w-4 h-4" />
                {seeding ? 'Importing...' : 'Import Starter Catalog'}
              </button>
            </div>
          )}

          {/* ==================== TAB 1: DASHBOARD OVERVIEW ==================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 6 Financial & Order KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="text-xs font-medium text-[#6b7280]">
                    Orders Received
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-[#111827] tabular-nums">
                    {receivedOrdersCount}
                  </div>
                  <div className="mt-1 text-[11px] text-[#6b7280] tabular-nums">
                    {pendingOrders.length} pending · {deliveredOrders.length} delivered
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="text-xs font-medium text-[#6b7280]">
                    Returned Orders
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-[#dc2626] tabular-nums">
                    {returnedOrders.length}
                  </div>
                  <div className="mt-1 text-[11px] text-[#6b7280] tabular-nums">
                    Return rate: {financeStats.returnRate}%
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="text-xs font-medium text-[#6b7280]">
                    Total Earnings
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-[#f48221] tabular-nums">
                    ৳{financeStats.grossEarnings.toLocaleString()}
                  </div>
                  <div className="mt-1 text-[11px] text-[#6b7280]">
                    Confirmed &amp; Delivered
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="text-xs font-medium text-[#6b7280]">
                    Return Cost
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-[#dc2626] tabular-nums">
                    ৳{financeStats.totalReturnCost.toLocaleString()}
                  </div>
                  <div className="mt-1 text-[11px] text-[#6b7280]">
                    Courier &amp; handling loss
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="text-xs font-medium text-[#6b7280]">
                    Product Cost (COGS)
                  </div>
                  <div className="mt-1.5 text-2xl font-bold text-[#111827] tabular-nums">
                    ৳{financeStats.totalCOGS.toLocaleString()}
                  </div>
                  <div className="mt-1 text-[11px] text-[#6b7280]">
                    Wholesale item cost
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-gray-200 p-4">
                  <div className="text-xs font-medium text-[#6b7280]">
                    {financeStats.netProfitOrLoss >= 0 ? 'Net Profit' : 'Net Loss'}
                  </div>
                  <div
                    className={`mt-1.5 text-2xl font-bold tabular-nums ${
                      financeStats.netProfitOrLoss >= 0
                        ? 'text-emerald-600'
                        : 'text-[#dc2626]'
                    }`}
                  >
                    {financeStats.netProfitOrLoss < 0 ? '-' : ''}৳
                    {Math.abs(financeStats.netProfitOrLoss).toLocaleString()}
                  </div>
                  <div
                    className={`mt-1 text-[11px] font-semibold ${
                      financeStats.netProfitOrLoss >= 0
                        ? 'text-emerald-700'
                        : 'text-[#dc2626]'
                    }`}
                  >
                    {financeStats.netProfitOrLoss >= 0
                      ? 'Profitable after returns'
                      : 'Loss exceeded gross margin'}
                  </div>
                </div>
              </div>

              {/* HIGHLIGHTED NEW INCOMING ORDERS QUEUE */}
              <div
                className={`rounded-xl border overflow-hidden transition-colors ${
                  pendingOrders.length > 0
                    ? 'bg-[#fff9f2] border-[#f48221] shadow-sm'
                    : 'bg-white border-gray-200'
                }`}
              >
                <div className="px-5 py-4 border-b border-gray-200/80 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <AlertCircle
                      className={`w-5 h-5 ${
                        pendingOrders.length > 0 ? 'text-[#f48221]' : 'text-gray-400'
                      }`}
                    />
                    <div>
                      <h2 className="text-sm font-bold text-[#111827]">
                        New Incoming Orders ({pendingOrders.length})
                      </h2>
                      <p className="text-xs text-[#6b7280]">
                        Review each new order below. Confirming or denying automatically removes it from this queue.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setOrderTab('active');
                      setActiveTab('orders');
                    }}
                    className="text-xs font-semibold text-[#f48221] hover:underline cursor-pointer"
                  >
                    Open Full Order Manager →
                  </button>
                </div>

                {pendingOrders.length === 0 ? (
                  <div className="py-10 px-5 text-center text-xs text-[#6b7280] bg-white">
                    No unreviewed incoming orders right now. New customer orders placed from the storefront will appear highlighted here.
                  </div>
                ) : (
                  <div className="divide-y divide-[#f48221]/20">
                    {pendingOrders.map((order) => {
                      const estCost =
                        order.productCost ?? Math.round((order.subtotal || 0) * 0.65);
                      const estProfit = (order.subtotal || 0) - estCost;
                      return (
                        <div
                          key={order.orderId}
                          className="p-4 sm:px-5 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#fff5eb]"
                        >
                          <div className="space-y-1 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                              <span className="font-mono font-bold text-[#111827]">
                                #{order.orderId}
                              </span>
                              <span className="font-semibold text-[#f48221]">
                                · New Order
                              </span>
                              <span className="text-gray-400">·</span>
                              <span className="font-semibold text-[#111827]">
                                {order.customerName}
                              </span>
                              <span className="text-[#4b5563] tabular-nums">
                                ({order.phone} · {order.city})
                              </span>
                            </div>
                            <div className="text-xs text-[#374151] truncate max-w-2xl">
                              {order.itemsSummary}
                            </div>
                            <div className="text-[11px] text-[#6b7280] tabular-nums">
                              Total: <strong className="text-[#111827]">৳{order.total.toLocaleString()}</strong> ·
                              Cost: ৳{estCost.toLocaleString()} · Est. Profit:{' '}
                              <strong className="text-emerald-700">৳{estProfit.toLocaleString()}</strong>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => setInspectOrder(order)}
                              className="px-3 py-1.5 rounded-lg border border-gray-300 bg-white hover:bg-gray-50 text-xs font-semibold text-gray-700 inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View
                            </button>
                            <button
                              type="button"
                              onClick={() => handleConfirmIncomingOrder(order)}
                              className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDenyIncomingOrder(order)}
                              className="px-3.5 py-1.5 rounded-lg bg-[#dc2626] hover:bg-red-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                              Deny
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* P&L Summary & Low Stock Alerts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold text-[#111827]">
                      Earnings vs Cost &amp; Return Breakdown
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('finance')}
                      className="text-xs font-semibold text-[#f48221] hover:underline cursor-pointer"
                    >
                      Full P&amp;L Ledger →
                    </button>
                  </div>

                  {[
                    {
                      label: 'Gross Earnings',
                      value: financeStats.grossEarnings,
                      color: 'bg-[#f48221]',
                    },
                    {
                      label: 'Product Cost (COGS)',
                      value: financeStats.totalCOGS,
                      color: 'bg-[#334155]',
                    },
                    {
                      label: 'Return Cost & Loss',
                      value: financeStats.totalReturnCost,
                      color: 'bg-[#dc2626]',
                    },
                    {
                      label:
                        financeStats.netProfitOrLoss >= 0
                          ? 'Net Profit'
                          : 'Net Loss',
                      value: Math.abs(financeStats.netProfitOrLoss),
                      color:
                        financeStats.netProfitOrLoss >= 0
                          ? 'bg-emerald-600'
                          : 'bg-[#dc2626]',
                    },
                  ].map((row) => {
                    const maxVal = Math.max(
                      1,
                      financeStats.grossEarnings,
                      financeStats.totalCOGS,
                      financeStats.totalReturnCost
                    );
                    const widthPct = Math.min(100, Math.round((row.value / maxVal) * 100));
                    return (
                      <div key={row.label} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="font-medium text-[#374151]">{row.label}</span>
                          <span className="font-bold text-[#111827] tabular-nums">
                            ৳{row.value.toLocaleString()}
                          </span>
                        </div>
                        <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${row.color}`}
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="lg:col-span-5 bg-white rounded-xl border border-gray-200 p-5">
                  <div className="flex items-center justify-between mb-3">
                    <h2 className="text-sm font-bold text-[#111827]">
                      Low Stock Inventory ({lowStockProducts.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('products')}
                      className="text-xs font-semibold text-[#f48221] hover:underline cursor-pointer"
                    >
                      Inventory →
                    </button>
                  </div>
                  {lowStockProducts.length === 0 ? (
                    <p className="text-xs text-[#6b7280] py-6 text-center">
                      All winter products are well stocked.
                    </p>
                  ) : (
                    <div className="divide-y divide-gray-100 text-xs">
                      {lowStockProducts.slice(0, 5).map((p) => (
                        <div
                          key={p.id}
                          className="py-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-[#111827] truncate">
                              {p.title}
                            </div>
                            <div className="text-[11px] text-[#6b7280]">
                              {p.categoryLabel}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="font-bold text-[#dc2626] tabular-nums">
                              {p.stock} left
                            </span>
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              className="text-[#f48221] font-semibold hover:underline cursor-pointer"
                            >
                              Restock
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 2: ORDER & RETURN MANAGEMENT ==================== */}
          {activeTab === 'orders' && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1 p-1 bg-gray-100 rounded-lg">
                  {(
                    [
                      { id: 'pending', label: `Incoming (${pendingOrders.length})` },
                      { id: 'active', label: `Confirmed & Shipping (${activeOrders.length})` },
                      { id: 'delivered', label: `Delivered (${deliveredOrders.length})` },
                      { id: 'returned', label: `Returned (${returnedOrders.length})` },
                      { id: 'denied', label: `Denied (${deniedOrders.length})` },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setOrderTab(t.id)}
                      className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                        orderTab === t.id
                          ? 'bg-white text-[#111827] shadow-xs'
                          : 'text-gray-600 hover:text-[#111827]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>

                <div className="relative min-w-[220px]">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search Order ID, customer, phone..."
                    className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-1.5 text-xs outline-none focus:border-[#f48221]"
                  />
                </div>
              </div>

              {filteredOrdersForTab.length === 0 ? (
                <div className="py-14 text-center text-xs text-[#6b7280]">
                  No orders in this category.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50 text-[11px] font-semibold text-[#6b7280] uppercase">
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Customer</th>
                        <th className="py-3 px-4">Items</th>
                        <th className="py-3 px-4 text-right">Amount</th>
                        <th className="py-3 px-4 text-right">
                          {orderTab === 'returned' ? 'Return Cost' : 'Est. Profit'}
                        </th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-xs">
                      {filteredOrdersForTab.map((order) => {
                        const cost =
                          order.productCost ?? Math.round((order.subtotal || 0) * 0.65);
                        const profit = (order.subtotal || 0) - cost;
                        const retCost =
                          order.returnCost ?? (order.deliveryFee || 60) * 2;
                        const isNew = order.status === 'Pending';

                        return (
                          <tr
                            key={order.orderId}
                            className={
                              isNew
                                ? 'bg-[#fff7ef] hover:bg-[#ffeedd]'
                                : 'hover:bg-gray-50/70'
                            }
                          >
                            <td className="py-3 px-4 font-mono font-bold text-[#111827]">
                              <div>#{order.orderId}</div>
                              {isNew && (
                                <span className="text-[10px] font-sans font-bold text-[#f48221]">
                                  New Incoming
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-[#111827]">
                                {order.customerName}
                              </div>
                              <div className="text-[11px] text-[#6b7280] tabular-nums">
                                {order.phone} · {order.city}
                              </div>
                            </td>
                            <td className="py-3 px-4 max-w-[240px] truncate text-[#374151]">
                              {order.itemsSummary}
                            </td>
                            <td className="py-3 px-4 text-right font-bold text-[#111827] tabular-nums">
                              ৳{order.total.toLocaleString()}
                            </td>
                            <td
                              className={`py-3 px-4 text-right font-bold tabular-nums ${
                                orderTab === 'returned'
                                  ? 'text-[#dc2626]'
                                  : 'text-emerald-700'
                              }`}
                            >
                              {orderTab === 'returned'
                                ? `-৳${retCost.toLocaleString()}`
                                : `৳${profit.toLocaleString()}`}
                            </td>
                            <td className="py-3 px-4 text-right">
                              {order.status === 'Pending' ? (
                                <div className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setInspectOrder(order)}
                                    className="px-2 py-1 rounded border border-gray-300 bg-white text-gray-700 font-semibold cursor-pointer"
                                  >
                                    View
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleConfirmIncomingOrder(order)}
                                    className="px-2.5 py-1 rounded bg-emerald-600 text-white font-semibold cursor-pointer"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleDenyIncomingOrder(order)}
                                    className="px-2.5 py-1 rounded bg-[#dc2626] text-white font-semibold cursor-pointer"
                                  >
                                    Deny
                                  </button>
                                </div>
                              ) : order.status === 'Denied' ? (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteOrder(order.orderId)}
                                  className="px-2.5 py-1 rounded border border-red-200 text-red-600 hover:bg-red-50 font-semibold cursor-pointer"
                                >
                                  Remove
                                </button>
                              ) : (
                                <div className="inline-flex items-center gap-1.5">
                                  <select
                                    value={order.status}
                                    onChange={(e) =>
                                      handleOrderStatusChange(
                                        order,
                                        e.target.value as OrderStatus
                                      )
                                    }
                                    className="border border-gray-200 rounded px-2 py-1 text-xs font-semibold text-[#111827] bg-white cursor-pointer"
                                  >
                                    {(
                                      [
                                        'Confirmed',
                                        'Packing',
                                        'On the Way',
                                        'Delivered',
                                        'Returned',
                                      ] as const
                                    ).map((st) => (
                                      <option key={st} value={st}>
                                        {st}
                                      </option>
                                    ))}
                                  </select>
                                  {order.status !== 'Returned' && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleOrderStatusChange(order, 'Returned')
                                      }
                                      title="Mark as Returned"
                                      className="p-1.5 rounded border border-red-200 text-[#dc2626] hover:bg-red-50 cursor-pointer"
                                    >
                                      <RotateCcw className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ==================== TAB 3: PRODUCTS & INVENTORY ==================== */}
          {activeTab === 'products' && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-4 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[220px] max-w-sm">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Filter by product name, category, brand..."
                    className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-xs focus:border-[#f48221] outline-none"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-lg">
                  {(['all', 'men', 'women', 'unisex', 'kids'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setGenderFilter(g)}
                      className={`px-3 py-1 rounded-md text-xs font-semibold capitalize cursor-pointer ${
                        genderFilter === g
                          ? 'bg-white text-[#111827] shadow-xs'
                          : 'text-gray-600 hover:text-[#111827]'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50 text-[11px] font-semibold text-[#6b7280] uppercase">
                      <th className="py-3 px-4">Product</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4 text-right">Cost</th>
                      <th className="py-3 px-4 text-right">Sale Price</th>
                      <th className="py-3 px-4 text-right">Unit Margin</th>
                      <th className="py-3 px-4 text-right">Stock</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-xs">
                    {filteredProducts.map((p) => {
                      const cost = p.costPrice ?? Math.round(p.price * 0.65);
                      const margin = p.price - cost;
                      return (
                        <tr key={p.id} className="hover:bg-gray-50/70">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded border border-gray-200 bg-white p-0.5 shrink-0">
                                <ProductVisual
                                  image={p.image}
                                  artwork={p.artwork}
                                  title={p.title}
                                  className="w-full h-full"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="font-semibold text-[#111827] truncate max-w-[240px]">
                                  {p.title}
                                </div>
                                <div className="text-[11px] text-[#6b7280] capitalize">
                                  {p.gender} · {p.brand}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-[#374151]">{p.categoryLabel}</td>
                          <td className="py-3 px-4 text-right text-[#6b7280] tabular-nums">
                            ৳{cost.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right font-bold text-[#f48221] tabular-nums">
                            ৳{p.price.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right font-semibold text-emerald-700 tabular-nums">
                            +৳{margin.toLocaleString()}
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums text-[#374151]">
                            {p.stock}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditModal(p)}
                                aria-label="Edit product"
                                className="p-1.5 rounded border border-gray-200 text-gray-600 hover:text-[#f48221] hover:border-[#f48221] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p)}
                                aria-label="Delete product"
                                className="p-1.5 rounded border border-gray-200 text-gray-600 hover:text-red-600 hover:border-red-300 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==================== TAB 3B: CLOUDINARY MEDIA HOSTING ==================== */}
          {activeTab === 'media' && (
            <div className="space-y-6">
              {/* Upload Dropzone & Mobile Photo Picker */}
              <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-[#111827] flex items-center gap-2">
                      <Cloud className="w-4 h-4 text-[#f48221]" />
                      Cloudinary Image Uploader
                    </h2>
                    <p className="text-xs text-[#6b7280] mt-0.5">
                      Cloud Name: <strong className="text-[#111827]">{CLOUDINARY_CLOUD_NAME}</strong> · Upload Preset:{' '}
                      <strong className="text-[#111827]">{CLOUDINARY_UPLOAD_PRESET}</strong>
                    </p>
                  </div>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingLibraryImg(true);
                  }}
                  onDragLeave={() => setIsDraggingLibraryImg(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingLibraryImg(false);
                    handleUploadFiles(e.dataTransfer.files, false);
                  }}
                  className={`rounded-xl border-2 border-dashed p-6 sm:p-8 text-center transition-colors ${
                    isDraggingLibraryImg
                      ? 'border-[#f48221] bg-[#fff7ef]'
                      : 'border-gray-300 bg-[#fafafa]'
                  }`}
                >
                  <Upload className="w-8 h-8 mx-auto text-[#f48221] mb-2" />
                  <p className="text-sm font-semibold text-[#111827]">
                    এখানে ছবি ড্র্যাগ অ্যান্ড ড্রপ করুন (Drag &amp; Drop)
                  </p>
                  <p className="text-xs text-[#6b7280] mt-1">
                    অথবা মোবাইল গ্যালারি / ক্যামেরা থেকে সরাসরি Cloudinary সার্ভারে আপলোড করুন (JPG, PNG, WEBP)
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => libraryGalleryInputRef.current?.click()}
                      className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#f48221] hover:bg-[#e07115] text-white text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
                    >
                      <Upload className="w-4 h-4" />
                      মোবাইল / গ্যালারি থেকে আপলোড
                    </button>

                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={() => libraryCameraInputRef.current?.click()}
                      className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-gray-300 bg-white hover:border-[#f48221] text-[#111827] text-xs sm:text-sm font-semibold cursor-pointer disabled:opacity-60"
                    >
                      <Camera className="w-4 h-4 text-[#f48221]" />
                      ক্যামেরা দিয়ে ছবি তুলুন
                    </button>
                  </div>

                  <input
                    ref={libraryGalleryInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      handleUploadFiles(e.target.files, false);
                      e.target.value = '';
                    }}
                  />
                  <input
                    ref={libraryCameraInputRef}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => {
                      handleUploadFiles(e.target.files, false);
                      e.target.value = '';
                    }}
                  />

                  {uploadingImage && (
                    <div className="mt-4 max-w-sm mx-auto space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold text-[#111827] tabular-nums">
                        <span>Cloudinary-তে আপলোড হচ্ছে...</span>
                        <span>{uploadProgress}%</span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#f48221] transition-all"
                          style={{ width: `${uploadProgress}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {uploadError && (
                    <div className="mt-3 text-xs font-medium text-[#dc2626] bg-red-50 border border-red-200 rounded-lg px-3 py-2 max-w-md mx-auto">
                      {uploadError}
                    </div>
                  )}
                </div>
              </div>

              {/* Uploaded Media Grid */}
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#111827]">
                    Uploaded Cloudinary Photos ({mediaItems.length})
                  </h2>
                  <span className="text-xs text-[#6b7280]">
                    Ready to use on website &amp; products
                  </span>
                </div>

                {mediaItems.length === 0 ? (
                  <div className="py-12 px-4 text-center text-xs text-[#6b7280]">
                    এখনো কোনো ছবি Cloudinary-তে আপলোড করা হয়নি। ওপরের বাটন থেকে মোবাইল বা কম্পিউটারের ছবি আপলোড করুন।
                  </div>
                ) : (
                  <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {mediaItems.map((item) => (
                      <div
                        key={item.id}
                        className="border border-gray-200 rounded-xl overflow-hidden bg-white flex flex-col"
                      >
                        <div className="aspect-square bg-[#fafafa] p-2 flex items-center justify-center border-b border-gray-100">
                          <img
                            src={item.secureUrl}
                            alt={item.fileName}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-contain"
                            loading="lazy"
                          />
                        </div>
                        <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                          <div>
                            <div className="text-xs font-semibold text-[#111827] truncate">
                              {item.fileName}
                            </div>
                            <div className="text-[11px] text-[#6b7280] tabular-nums">
                              {item.width > 0 ? `${item.width}×${item.height} · ` : ''}
                              {Math.max(1, Math.round((item.bytes || 0) / 1024))} KB ·{' '}
                              {item.format.toUpperCase()}
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <button
                              type="button"
                              onClick={() => openCreateModal(item.secureUrl)}
                              className="flex-1 py-1.5 px-2.5 rounded-md bg-[#f48221] hover:bg-[#e07115] text-white text-[11px] font-semibold cursor-pointer whitespace-nowrap"
                            >
                              Add Product
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(item.secureUrl);
                                notify('ছবির Cloudinary URL কপি করা হয়েছে!');
                              }}
                              title="Copy URL"
                              className="p-1.5 rounded-md border border-gray-200 text-gray-600 hover:text-[#111827] cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMediaItem(item)}
                              title="Remove from library"
                              className="p-1.5 rounded-md border border-gray-200 text-gray-500 hover:text-[#dc2626] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==================== TAB 4: PROFIT & LOSS ACCOUNTING ==================== */}
          {activeTab === 'finance' && (
            <div className="space-y-6">
              {/* Accounting Statement Summary */}
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100">
                  <h2 className="text-sm font-bold text-[#111827]">
                    Store Profit &amp; Loss Statement (আয়, খরচ ও লাভ-ক্ষতির হিসাব)
                  </h2>
                </div>
                <div className="divide-y divide-gray-100 text-sm">
                  <div className="px-5 py-3.5 flex justify-between">
                    <span className="text-[#374151]">
                      Total Gross Earnings (Confirmed &amp; Delivered Sales)
                    </span>
                    <span className="font-bold text-[#111827] tabular-nums">
                      ৳{financeStats.grossEarnings.toLocaleString()}
                    </span>
                  </div>
                  <div className="px-5 py-3.5 flex justify-between">
                    <span className="text-[#374151]">
                      Less: Cost of Goods Sold (Product Cost)
                    </span>
                    <span className="font-semibold text-[#4b5563] tabular-nums">
                      -৳{financeStats.totalCOGS.toLocaleString()}
                    </span>
                  </div>
                  <div className="px-5 py-3.5 flex justify-between bg-gray-50">
                    <span className="font-semibold text-[#111827]">Gross Profit</span>
                    <span className="font-bold text-[#111827] tabular-nums">
                      ৳{financeStats.grossProfit.toLocaleString()}
                    </span>
                  </div>
                  <div className="px-5 py-3.5 flex justify-between">
                    <span className="text-[#dc2626]">
                      Less: Returned Orders Logistics &amp; Handling Cost ({returnedOrders.length} returns)
                    </span>
                    <span className="font-bold text-[#dc2626] tabular-nums">
                      -৳{financeStats.totalReturnCost.toLocaleString()}
                    </span>
                  </div>
                  <div className="px-5 py-4 flex justify-between bg-[#fff7ef]">
                    <span className="font-bold text-[#111827]">
                      {financeStats.netProfitOrLoss >= 0
                        ? 'Net Profit (নিট লাভ)'
                        : 'Net Loss (নিট ক্ষতি)'}
                    </span>
                    <span
                      className={`text-lg font-extrabold tabular-nums ${
                        financeStats.netProfitOrLoss >= 0
                          ? 'text-emerald-700'
                          : 'text-[#dc2626]'
                      }`}
                    >
                      {financeStats.netProfitOrLoss < 0 ? '-' : ''}৳
                      {Math.abs(financeStats.netProfitOrLoss).toLocaleString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Order-by-Order P&L Ledger */}
              <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100">
                  <h2 className="text-sm font-bold text-[#111827]">
                    Order-by-Order Financial Ledger
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50 text-[11px] font-semibold text-[#6b7280] uppercase">
                        <th className="py-3 px-4">Order ID</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Earnings</th>
                        <th className="py-3 px-4 text-right">Product Cost</th>
                        <th className="py-3 px-4 text-right">Return Loss</th>
                        <th className="py-3 px-4 text-right">Net Impact</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-xs">
                      {orders
                        .filter((o) => o.status !== 'Denied' && o.status !== 'Pending')
                        .map((o) => {
                          const isRet = o.status === 'Returned';
                          const earning = isRet ? 0 : o.subtotal || 0;
                          const cost = isRet
                            ? 0
                            : o.productCost ?? Math.round((o.subtotal || 0) * 0.65);
                          const retLoss = isRet
                            ? o.returnCost ?? (o.deliveryFee || 60) * 2
                            : 0;
                          const net = earning - cost - retLoss;
                          return (
                            <tr key={o.orderId} className="hover:bg-gray-50/70">
                              <td className="py-3 px-4 font-mono font-bold text-[#111827]">
                                #{o.orderId}
                              </td>
                              <td className="py-3 px-4 font-medium text-[#374151]">
                                {o.status}
                              </td>
                              <td className="py-3 px-4 text-right tabular-nums">
                                ৳{earning.toLocaleString()}
                              </td>
                              <td className="py-3 px-4 text-right tabular-nums text-[#6b7280]">
                                ৳{cost.toLocaleString()}
                              </td>
                              <td className="py-3 px-4 text-right tabular-nums text-[#dc2626]">
                                {retLoss > 0 ? `-৳${retLoss.toLocaleString()}` : '৳0'}
                              </td>
                              <td
                                className={`py-3 px-4 text-right font-bold tabular-nums ${
                                  net >= 0 ? 'text-emerald-700' : 'text-[#dc2626]'
                                }`}
                              >
                                {net < 0 ? '-' : '+'}৳{Math.abs(net).toLocaleString()}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 5: ADMIN TEAM ==================== */}
          {activeTab === 'team' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white rounded-xl border border-gray-200 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <UserPlus className="w-4 h-4 text-[#f48221]" />
                  <h2 className="text-sm font-bold text-[#111827]">Add Co-Admin</h2>
                </div>
                <form onSubmit={handleAddAdmin} className="space-y-3 text-xs">
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Firebase User UID
                    </label>
                    <input
                      type="text"
                      required
                      value={newAdminUid}
                      onChange={(e) => setNewAdminUid(e.target.value)}
                      placeholder="Paste user's Firebase UID"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#f48221]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Gmail Address
                    </label>
                    <input
                      type="email"
                      required
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      placeholder="colleague@gmail.com"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#f48221]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Display Name
                    </label>
                    <input
                      type="text"
                      required
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      placeholder="Manager Name"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 outline-none focus:border-[#f48221]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-gray-700 mb-1">
                      Role
                    </label>
                    <select
                      value={newAdminRole}
                      onChange={(e) =>
                        setNewAdminRole(e.target.value as 'manager' | 'super_admin')
                      }
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-white outline-none"
                    >
                      <option value="manager">Store Manager</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-lg bg-[#f48221] hover:bg-[#e07115] text-white font-semibold cursor-pointer"
                  >
                    Grant Admin Access
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 bg-white rounded-xl border border-gray-200 overflow-hidden">
                <div className="px-5 py-4 border-b border-gray-100">
                  <h2 className="text-sm font-bold text-[#111827]">
                    Authorized Team Members
                  </h2>
                </div>
                <div className="divide-y divide-gray-100 text-xs">
                  <div className="px-5 py-3 flex items-center justify-between bg-[#fff7ef]/50">
                    <div>
                      <div className="font-bold text-[#111827]">
                        hostelzenbd@gmail.com (Primary Owner)
                      </div>
                      <div className="text-[11px] text-[#6b7280]">
                        Bootstrapped Super Admin
                      </div>
                    </div>
                    <span className="text-[11px] font-semibold text-emerald-700">
                      Active
                    </span>
                  </div>

                  {team.map((member) => (
                    <div
                      key={member.uid}
                      className="px-5 py-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-[#111827] truncate">
                          {member.displayName} ({member.email})
                        </div>
                        <div className="text-[11px] text-[#6b7280] font-mono truncate">
                          {member.uid} · {member.role}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveAdmin(member.uid)}
                        className="text-red-600 hover:underline text-xs font-semibold cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* ==================== INSPECT INCOMING ORDER MODAL ==================== */}
      {inspectOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div>
                <div className="text-xs font-semibold text-[#f48221]">
                  Incoming Order Review
                </div>
                <h3 className="text-lg font-bold text-[#111827]">
                  Order #{inspectOrder.orderId}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectOrder(null)}
                className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-xs text-[#374151]">
              <div>
                <span className="font-semibold">Customer:</span>{' '}
                {inspectOrder.customerName}
              </div>
              <div>
                <span className="font-semibold">Phone:</span> {inspectOrder.phone}
              </div>
              <div>
                <span className="font-semibold">Delivery:</span> {inspectOrder.city} —{' '}
                {inspectOrder.address}
              </div>
              <div>
                <span className="font-semibold">Items:</span>{' '}
                {inspectOrder.itemsSummary}
              </div>
              <div className="pt-2 border-t border-gray-200 flex justify-between font-bold text-sm text-[#111827] tabular-nums">
                <span>Total Cash on Delivery</span>
                <span className="text-[#f48221]">
                  ৳{inspectOrder.total.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => handleDenyIncomingOrder(inspectOrder)}
                className="py-2.5 rounded-lg bg-[#dc2626] hover:bg-red-700 text-white text-sm font-semibold cursor-pointer"
              >
                Deny Order
              </button>
              <button
                type="button"
                onClick={() => handleConfirmIncomingOrder(inspectOrder)}
                className="py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold cursor-pointer"
              >
                Confirm Order
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================== MARK ORDER RETURNED MODAL ==================== */}
      {returnTargetOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-base font-bold text-[#111827]">
                Record Returned Order #{returnTargetOrder.orderId}
              </h3>
              <button
                type="button"
                onClick={() => setReturnTargetOrder(null)}
                className="p-1 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleConfirmReturnSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Return Logistics &amp; Handling Cost (৳) *
                </label>
                <input
                  type="number"
                  required
                  min={0}
                  max={500000}
                  value={returnCostInput}
                  onChange={(e) => setReturnCostInput(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm tabular-nums outline-none focus:border-[#f48221]"
                />
                <p className="text-[11px] text-gray-500 mt-1">
                  This loss is automatically deducted from your Net Profit calculation.
                </p>
              </div>
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Return Reason
                </label>
                <input
                  type="text"
                  maxLength={200}
                  value={returnReasonInput}
                  onChange={(e) => setReturnReasonInput(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#f48221]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setReturnTargetOrder(null)}
                  className="px-4 py-2 rounded-lg border border-gray-300 font-semibold text-gray-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#dc2626] hover:bg-red-700 text-white font-semibold cursor-pointer"
                >
                  Confirm Return
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==================== ADD / EDIT PRODUCT MODAL ==================== */}
      {formOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
              <h3 className="text-lg font-bold text-[#111827]">
                {editingProduct ? 'Edit Product' : 'Add New Winter Product'}
              </h3>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block font-semibold text-gray-700 mb-1">
                    Product Title *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={140}
                    value={pTitle}
                    onChange={(e) => setPTitle(e.target.value)}
                    placeholder="e.g. Men's Thermal Puffer Jacket"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#f48221]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Audience (ছেলে / মেয়ে) *
                  </label>
                  <select
                    value={pGender}
                    onChange={(e) => setPGender(e.target.value as GenderAudience)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white outline-none"
                  >
                    <option value="men">Men&apos;s (ছেলেদের)</option>
                    <option value="women">Women&apos;s (মেয়েদের)</option>
                    <option value="unisex">Unisex (ছেলে-মেয়ে উভয়)</option>
                    <option value="kids">Kids (বাচ্চাদের)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    value={pCategory}
                    onChange={(e) => setPCategory(e.target.value as CategorySlug)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white outline-none"
                  >
                    {FEATURED_CATEGORIES.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.label}
                      </option>
                    ))}
                    <option value="combos">Exclusive Combos</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Unit Cost Price (ক্রয়মূল্য ৳) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={500000}
                    value={pCostPrice}
                    onChange={(e) => setPCostPrice(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#f48221] tabular-nums"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Sale Price (বিক্রয়মূল্য ৳) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={500000}
                    value={pPrice}
                    onChange={(e) => setPPrice(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#f48221] tabular-nums"
                  />
                  <div className="mt-1 text-[11px] font-medium text-emerald-700 tabular-nums">
                    Estimated Profit: ৳{marginPreview.diff.toLocaleString()} ({marginPreview.pct}%)
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Original Price (৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={500000}
                    value={pOriginalPrice}
                    onChange={(e) => setPOriginalPrice(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#f48221] tabular-nums"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    max={100000}
                    value={pStock}
                    onChange={(e) => setPStock(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#f48221] tabular-nums"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={pBrand}
                    onChange={(e) => setPBrand(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#f48221]"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Sizes (comma separated)
                  </label>
                  <input
                    type="text"
                    value={pSizes}
                    onChange={(e) => setPSizes(e.target.value)}
                    placeholder="M, L, XL, XXL"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#f48221]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-gray-700 mb-1">
                    Badge Label (optional)
                  </label>
                  <select
                    value={pBadgeText}
                    onChange={(e) => setPBadgeText(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white outline-none"
                  >
                    <option value="">None</option>
                    <option value="Best Selling">Best Selling</option>
                    <option value="Free Delivery">Free Delivery</option>
                    <option value="Offered Items">Offered Items</option>
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <label className="block font-semibold text-gray-700">
                      প্রোডাক্টের ছবি (Cloudinary Hosting: {CLOUDINARY_CLOUD_NAME})
                    </label>
                    {pImage.trim() && (
                      <button
                        type="button"
                        onClick={() => setPImage('')}
                        className="text-[11px] font-semibold text-[#dc2626] hover:underline cursor-pointer"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>

                  {/* Live Preview */}
                  {pImage.trim() && (
                    <div className="flex items-center gap-3 p-2.5 rounded-lg border border-gray-200 bg-[#fafafa]">
                      <div className="w-16 h-16 rounded-md border border-gray-200 bg-white p-1 shrink-0">
                        <ProductVisual
                          image={pImage}
                          artwork={pArtwork}
                          title={pTitle || 'Preview'}
                          className="w-full h-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-semibold text-[#111827]">
                          {isCloudinaryUrl(pImage)
                            ? 'Cloudinary Hosted Image'
                            : 'Selected Image'}
                        </div>
                        <div className="text-[11px] text-[#6b7280] truncate">
                          {pImage}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Drag & Drop + Direct Mobile Upload */}
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingProductImg(true);
                    }}
                    onDragLeave={() => setIsDraggingProductImg(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingProductImg(false);
                      handleUploadFiles(e.dataTransfer.files, true);
                    }}
                    className={`rounded-xl border-2 border-dashed p-4 text-center transition-colors ${
                      isDraggingProductImg
                        ? 'border-[#f48221] bg-[#fff7ef]'
                        : 'border-gray-300 bg-[#fafafa]'
                    }`}
                  >
                    <p className="text-xs font-semibold text-[#111827]">
                      ছবি ড্র্যাগ করে এখানে ছাড়ুন অথবা মোবাইল/ফোন থেকে আপলোড করুন
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        disabled={uploadingImage}
                        onClick={() => productGalleryInputRef.current?.click()}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#f48221] hover:bg-[#e07115] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        গ্যালারি / ফাইল থেকে আপলোড
                      </button>
                      <button
                        type="button"
                        disabled={uploadingImage}
                        onClick={() => productCameraInputRef.current?.click()}
                        className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-gray-300 bg-white hover:border-[#f48221] text-[#111827] text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        <Camera className="w-3.5 h-3.5 text-[#f48221]" />
                        ক্যামেরা দিয়ে তুলুন
                      </button>
                    </div>

                    <input
                      ref={productGalleryInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handleUploadFiles(e.target.files, true);
                        e.target.value = '';
                      }}
                    />
                    <input
                      ref={productCameraInputRef}
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      onChange={(e) => {
                        handleUploadFiles(e.target.files, true);
                        e.target.value = '';
                      }}
                    />

                    {uploadingImage && (
                      <div className="mt-3 max-w-xs mx-auto space-y-1">
                        <div className="flex justify-between text-[11px] font-semibold text-[#111827] tabular-nums">
                          <span>Uploading to Cloudinary...</span>
                          <span>{uploadProgress}%</span>
                        </div>
                        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#f48221] transition-all"
                            style={{ width: `${uploadProgress}%` }}
                          />
                        </div>
                      </div>
                    )}

                    {uploadError && (
                      <div className="mt-2.5 text-[11px] font-medium text-[#dc2626] bg-red-50 border border-red-200 rounded px-2.5 py-1.5">
                        {uploadError}
                      </div>
                    )}
                  </div>

                  {/* Collapsible Dropdown for Uploaded Cloudinary Gallery, Studio Presets, & Manual URL */}
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setImageDropdownOpen((v) => !v)}
                      className="w-full px-3 py-2 bg-gray-50 hover:bg-gray-100 flex items-center justify-between text-xs font-semibold text-[#374151] cursor-pointer"
                    >
                      <span>
                        ড্রপডাউন: আপলোড করা Cloudinary ছবি বা URL নির্বাচন করুন ({mediaItems.length})
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          imageDropdownOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {imageDropdownOpen && (
                      <div className="p-3 space-y-2.5 bg-white border-t border-gray-100">
                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            Select from Cloudinary / Studio Dropdown
                          </label>
                          <select
                            value={pImage}
                            onChange={(e) => setPImage(e.target.value)}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs bg-white outline-none focus:border-[#f48221]"
                          >
                            <option value="">-- Vector Artwork (No Photo) --</option>
                            {mediaItems.length > 0 && (
                              <optgroup label="Uploaded to Cloudinary">
                                {mediaItems.map((m) => (
                                  <option key={m.id} value={m.secureUrl}>
                                    {m.fileName} ({m.format.toUpperCase()})
                                  </option>
                                ))}
                              </optgroup>
                            )}
                            <optgroup label="Studio Winter Presets">
                              {STUDIO_IMAGES.map((img) => (
                                <option key={img.url} value={img.url}>
                                  {img.label}
                                </option>
                              ))}
                            </optgroup>
                          </select>
                        </div>

                        <div>
                          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                            Or Paste Direct Image URL
                          </label>
                          <input
                            type="text"
                            maxLength={500}
                            value={pImage}
                            onChange={(e) => setPImage(e.target.value)}
                            placeholder="https://res.cloudinary.com/mvjiktnm/..."
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-xs outline-none focus:border-[#f48221]"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {!pImage.trim() && (
                  <div className="sm:col-span-2">
                    <label className="block font-semibold text-gray-700 mb-1">
                      Fallback Winter Illustration
                    </label>
                    <select
                      value={pArtwork}
                      onChange={(e) => setPArtwork(e.target.value as ArtworkVariant)}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white outline-none"
                    >
                      {ARTWORK_OPTIONS.map((art) => (
                        <option key={art} value={art}>
                          {art}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="block font-semibold text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    value={pDescription}
                    onChange={(e) => setPDescription(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-[#f48221]"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="px-5 py-2 rounded-lg bg-[#f48221] hover:bg-[#e07115] text-white font-semibold cursor-pointer disabled:opacity-60"
                >
                  {savingProduct
                    ? 'Saving...'
                    : editingProduct
                      ? 'Save Changes'
                      : 'Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
