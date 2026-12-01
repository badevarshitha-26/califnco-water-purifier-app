import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import rawProducts from '../data/products.json';
import type {
  AppNotification,
  DeliveryAddress,
  Order,
  OrderItem,
  Product,
  ServiceBooking,
  ServiceType,
  UserProfile,
} from '../data/types';
import { auth, db, isFirebaseConfigured } from '../services/firebase';
import {
  registerForPushNotificationsAsync,
  sendOrderEmailAndSms,
  triggerLocalPushNotification,
} from '../services/notifications';
import { DARK_THEME, LIGHT_THEME, type AppTheme } from '../theme/theme';

export interface CartEntry {
  product: Product;
  quantity: number;
}

interface SignupInput {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: 'customer' | 'dealer';
  businessName?: string;
  gstin?: string;
  city?: string;
  referredBy?: string;
}

interface AppContextValue {
  user: UserProfile | null;
  loadingAuth: boolean;
  isLiveFirebase: boolean;
  darkMode: boolean;
  theme: AppTheme;
  toggleDarkMode: () => void;
  products: Product[];
  cart: CartEntry[];
  wishlist: string[];
  orders: Order[];
  services: ServiceBooking[];
  notifications: AppNotification[];
  unreadCount: number;
  isApprovedDealer: boolean;
  getEffectivePrice: (product: Product) => number;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  signupWithEmail: (input: SignupInput) => Promise<void>;
  loginDemoUser: (mode: 'customer' | 'dealer_approved' | 'dealer_pending') => Promise<void>;
  logout: () => Promise<void>;
  addToCart: (product: Product, qty?: number) => void;
  updateCartQty: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  placeOrder: (params: {
    address: DeliveryAddress;
    paymentMethod: 'Razorpay' | 'COD';
    razorpayPaymentId?: string;
    useWalletDiscount: boolean;
  }) => Promise<Order>;
  bookService: (params: {
    serviceType: ServiceType;
    productModel: string;
    preferredDate: string;
    preferredSlot: string;
    issueNotes: string;
    address: DeliveryAddress;
  }) => Promise<ServiceBooking>;
  markAllNotificationsRead: () => Promise<void>;
  updateSavedAddress: (address: DeliveryAddress) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

const LOCAL_PRODUCTS = rawProducts as unknown as Product[];

function generateReferralCode(name: string) {
  const clean = name.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 4) || 'AQUA';
  return `CLF-${clean}${Math.floor(10 + Math.random() * 89)}`;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [darkMode, setDarkMode] = useState(false);

  const [products, setProducts] = useState<Product[]>(LOCAL_PRODUCTS);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [wishlist, setWishlist] = useState<string[]>(['clf-pur-002', 'clf-dis-001']);
  const [orders, setOrders] = useState<Order[]>([]);
  const [services, setServices] = useState<ServiceBooking[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const theme = useMemo(() => (darkMode ? DARK_THEME : LIGHT_THEME), [darkMode]);

  const isApprovedDealer =
    user?.role === 'dealer' && user?.dealerStatus === 'approved';

  const getEffectivePrice = (product: Product) =>
    isApprovedDealer ? product.wholesalePrice : product.retailPrice;

  // Load persisted theme, cart, and demo session
  useEffect(() => {
    (async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('califnco_theme');
        if (savedTheme === 'dark') setDarkMode(true);

        const savedCart = await AsyncStorage.getItem('califnco_cart');
        if (savedCart) setCart(JSON.parse(savedCart));

        const savedUser = await AsyncStorage.getItem('califnco_demo_user');
        if (!isFirebaseConfigured && savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch {
        // ignore storage errors
      } finally {
        if (!isFirebaseConfigured) setLoadingAuth(false);
      }
    })();
  }, []);

  useEffect(() => {
    AsyncStorage.setItem('califnco_cart', JSON.stringify(cart)).catch(() => {});
  }, [cart]);

  const toggleDarkMode = () => {
    setDarkMode((prev) => {
      const next = !prev;
      AsyncStorage.setItem('califnco_theme', next ? 'dark' : 'light').catch(() => {});
      return next;
    });
  };

  // Firebase Auth listener
  useEffect(() => {
    if (!isFirebaseConfigured || !auth || !db) return;
    const firestore = db;

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        const savedDemo = await AsyncStorage.getItem('califnco_demo_user');
        if (savedDemo) {
          setUser(JSON.parse(savedDemo));
        } else {
          setUser(null);
        }
        setLoadingAuth(false);
        return;
      }

      try {
        const snap = await getDoc(doc(firestore, 'users', fbUser.uid));
        if (snap.exists()) {
          setUser({ uid: fbUser.uid, ...(snap.data() as Omit<UserProfile, 'uid'>) });
        } else {
          const fallbackProfile: UserProfile = {
            uid: fbUser.uid,
            email: fbUser.email || '',
            name: fbUser.displayName || 'Califnco User',
            phone: '+91 98480 00000',
            role: 'customer',
            referralCode: generateReferralCode(fbUser.email || 'USER'),
            walletBalance: 500,
            createdAt: new Date().toISOString(),
          };
          await setDoc(doc(firestore, 'users', fbUser.uid), fallbackProfile);
          setUser(fallbackProfile);
        }
      } catch (err) {
        console.warn('Error loading user profile:', err);
      } finally {
        setLoadingAuth(false);
      }
    });

    return () => unsub();
  }, []);

  // Register push notifications + sync user profile, products, orders, services, notifications
  useEffect(() => {
    if (!user) return;

    registerForPushNotificationsAsync().then((token) => {
      if (token && isFirebaseConfigured && db && !user.uid.startsWith('demo-')) {
        updateDoc(doc(db, 'users', user.uid), { fcmToken: token }).catch(() => {});
      }
    });

    if (!isFirebaseConfigured || !db || user.uid.startsWith('demo-')) {
      // Seed clean welcome notification in demo mode
      setNotifications((prev) =>
        prev.length > 0
          ? prev
          : [
              {
                id: 'notif-welcome',
                userId: user.uid,
                title:
                  user.role === 'dealer'
                    ? 'Welcome to Califnco B2B Dealer Portal'
                    : 'Welcome to Califnco Pure Water!',
                body:
                  user.role === 'dealer'
                    ? user.dealerStatus === 'approved'
                      ? 'Wholesale pricing & bulk ordering are unlocked on all 56 SKUs.'
                      : 'Your dealer application is pending verification by Califnco Admin.'
                    : '₹500 referral reward credited to your wallet. Explore 56+ purifiers, filters & spares!',
                type: user.role === 'dealer' ? 'dealer' : 'promo',
                read: false,
                createdAt: new Date().toISOString(),
              },
            ]
      );
      return;
    }

    const unsubProfile = onSnapshot(doc(db, 'users', user.uid), (snap) => {
      if (snap.exists()) {
        setUser({ uid: snap.id, ...(snap.data() as Omit<UserProfile, 'uid'>) });
      }
    });

    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      if (!snap.empty) {
        setProducts(
          snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) }))
        );
      }
    });

    const unsubOrders = onSnapshot(
      query(collection(db, 'orders'), where('userId', '==', user.uid)),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setOrders(list);
      }
    );

    const unsubServices = onSnapshot(
      query(collection(db, 'service_bookings'), where('userId', '==', user.uid)),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceBooking, 'id'>) }))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setServices(list);
      }
    );

    const unsubNotifs = onSnapshot(
      query(collection(db, 'notifications'), where('userId', '==', user.uid)),
      (snap) => {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<AppNotification, 'id'>) }))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setNotifications(list);
        if (list[0] && !list[0].read) {
          triggerLocalPushNotification(list[0].title, list[0].body);
        }
      }
    );

    return () => {
      unsubProfile();
      unsubProducts();
      unsubOrders();
      unsubServices();
      unsubNotifs();
    };
  }, [user?.uid]);

  const loginWithEmail = async (email: string, password: string) => {
    if (isFirebaseConfigured && auth) {
      await AsyncStorage.removeItem('califnco_demo_user');
      await signInWithEmailAndPassword(auth, email.trim(), password);
      return;
    }
    // Demo mode login
    const isDealer = email.toLowerCase().includes('dealer');
    await loginDemoUser(isDealer ? 'dealer_approved' : 'customer');
  };

  const signupWithEmail = async (input: SignupInput) => {
    const profile: Omit<UserProfile, 'uid'> = {
      email: input.email.trim(),
      name: input.name.trim(),
      phone: input.phone.trim(),
      role: input.role,
      ...(input.role === 'dealer'
        ? {
            dealerStatus: 'pending' as const,
            businessName: input.businessName?.trim() || `${input.name} Traders`,
            gstin: input.gstin?.trim() || '36AABCC1234F1Z5',
            city: input.city?.trim() || 'Hyderabad',
          }
        : {}),
      referralCode: generateReferralCode(input.name),
      referredBy: input.referredBy?.trim() || undefined,
      walletBalance: input.referredBy?.trim() ? 500 : 250,
      createdAt: new Date().toISOString(),
    };

    if (isFirebaseConfigured && auth && db) {
      await AsyncStorage.removeItem('califnco_demo_user');
      const cred = await createUserWithEmailAndPassword(
        auth,
        input.email.trim(),
        input.password
      );
      await setDoc(doc(db, 'users', cred.user.uid), profile);
      setUser({ uid: cred.user.uid, ...profile });
      await triggerLocalPushNotification(
        input.role === 'dealer' ? 'Dealer Application Submitted' : 'Welcome to Califnco!',
        input.role === 'dealer'
          ? 'Our admin team will verify your GSTIN and approve wholesale pricing shortly.'
          : 'Your account is ready! Enjoy ₹250–₹500 welcome wallet credits.'
      );
      return;
    }

    const demoUser: UserProfile = {
      uid: `demo-${Date.now()}`,
      ...profile,
    };
    await AsyncStorage.setItem('califnco_demo_user', JSON.stringify(demoUser));
    setUser(demoUser);
  };

  const loginDemoUser = async (
    mode: 'customer' | 'dealer_approved' | 'dealer_pending'
  ) => {
    const profiles: Record<typeof mode, UserProfile> = {
      customer: {
        uid: 'demo-customer-001',
        email: 'priya.menon@gmail.com',
        name: 'Priya Menon',
        phone: '+91 98482 33190',
        role: 'customer',
        referralCode: 'CLF-PRYA42',
        walletBalance: 500,
        address: {
          label: 'Home',
          fullAddress: 'Flat 402, Jubilee Enclave, Madhapur',
          city: 'Hyderabad',
          state: 'Telangana',
          pincode: '500081',
          lat: 17.4483,
          lng: 78.3915,
        },
        createdAt: new Date().toISOString(),
      },
      dealer_approved: {
        uid: 'demo-dealer-002',
        email: 'suresh@pureflowtraders.in',
        name: 'Suresh Reddy',
        phone: '+91 99491 55023',
        role: 'dealer',
        dealerStatus: 'approved',
        businessName: 'PureFlow Water Solutions',
        gstin: '37BBDCP4412M1Z2',
        city: 'Vijayawada',
        referralCode: 'CLF-SURE88',
        walletBalance: 1500,
        address: {
          label: 'Warehouse',
          fullAddress: 'Plot 14, Auto Nagar Industrial Estate',
          city: 'Vijayawada',
          state: 'Andhra Pradesh',
          pincode: '520007',
          lat: 16.5062,
          lng: 80.648,
        },
        createdAt: new Date().toISOString(),
      },
      dealer_pending: {
        uid: 'demo-dealer-003',
        email: 'rajesh@aquacarehyderabad.in',
        name: 'Rajesh Sharma',
        phone: '+91 98480 22114',
        role: 'dealer',
        dealerStatus: 'pending',
        businessName: 'AquaCare Distributors Hyderabad',
        gstin: '36AABCA8942K1Z5',
        city: 'Hyderabad',
        referralCode: 'CLF-RAJE24',
        walletBalance: 0,
        createdAt: new Date().toISOString(),
      },
    };

    const chosen = profiles[mode];
    await AsyncStorage.setItem('califnco_demo_user', JSON.stringify(chosen));
    setCart([]);
    setUser(chosen);
  };

  const logout = async () => {
    await AsyncStorage.removeItem('califnco_demo_user');
    if (isFirebaseConfigured && auth) {
      await signOut(auth).catch(() => {});
    }
    setUser(null);
    setCart([]);
  };

  const addToCart = (product: Product, qty?: number) => {
    const minQty = isApprovedDealer ? product.moq : 1;
    const addQty = qty ?? minQty;
    setCart((prev) => {
      const existing = prev.find((c) => c.product.id === product.id);
      if (existing) {
        return prev.map((c) =>
          c.product.id === product.id
            ? { ...c, quantity: c.quantity + addQty }
            : c
        );
      }
      return [...prev, { product, quantity: Math.max(addQty, minQty) }];
    });
  };

  const updateCartQty = (productId: string, qty: number) => {
    setCart((prev) => {
      const target = prev.find((c) => c.product.id === productId);
      if (!target) return prev;
      const minQty = isApprovedDealer ? target.product.moq : 1;
      if (qty < minQty) {
        return prev.filter((c) => c.product.id !== productId);
      }
      return prev.map((c) =>
        c.product.id === productId ? { ...c, quantity: qty } : c
      );
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((c) => c.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const placeOrder: AppContextValue['placeOrder'] = async ({
    address,
    paymentMethod,
    razorpayPaymentId,
    useWalletDiscount,
  }) => {
    if (!user) throw new Error('Please sign in first.');

    const items: OrderItem[] = cart.map((entry) => {
      const unitPrice = getEffectivePrice(entry.product);
      return {
        productId: entry.product.id,
        sku: entry.product.sku,
        name: entry.product.name,
        imageFile: entry.product.imageFile,
        imageUrl: entry.product.imageUrl,
        unitPrice,
        quantity: entry.quantity,
        subtotal: unitPrice * entry.quantity,
      };
    });

    const subtotal = items.reduce((s, i) => s + i.subtotal, 0);
    const discount = useWalletDiscount
      ? Math.min(user.walletBalance, Math.round(subtotal * 0.15))
      : 0;
    const taxable = Math.max(0, subtotal - discount);
    const gstAmount = Math.round(taxable * 0.18);
    const deliveryCharge = subtotal >= 2000 ? 0 : 149;
    const totalAmount = taxable + gstAmount + deliveryCharge;
    const now = new Date().toISOString();

    const orderPayload: Omit<Order, 'id'> = {
      orderNumber: `CLF-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      userId: user.uid,
      userName: user.name,
      userEmail: user.email,
      userPhone: user.phone,
      userRole: user.role === 'dealer' ? 'dealer' : 'customer',
      businessName: user.businessName,
      isBulkOrder: isApprovedDealer,
      items,
      subtotal,
      discount,
      gstAmount,
      deliveryCharge,
      totalAmount,
      paymentMethod,
      paymentStatus: paymentMethod === 'Razorpay' ? 'Paid' : 'Pending',
      razorpayPaymentId,
      status: 'Pending',
      address,
      createdAt: now,
      updatedAt: now,
    };

    let orderId = `ord-${Date.now()}`;
    if (isFirebaseConfigured && db && !user.uid.startsWith('demo-')) {
      const ref = await addDoc(collection(db, 'orders'), orderPayload);
      orderId = ref.id;
      if (discount > 0) {
        await updateDoc(doc(db, 'users', user.uid), {
          walletBalance: Math.max(0, user.walletBalance - discount),
          address,
        });
      }
    } else {
      setOrders((prev) => [{ id: orderId, ...orderPayload }, ...prev]);
      if (discount > 0) {
        setUser({ ...user, walletBalance: Math.max(0, user.walletBalance - discount), address });
      }
    }

    const fullOrder: Order = { id: orderId, ...orderPayload };
    clearCart();

    const notifTitle = `Order ${fullOrder.orderNumber} Confirmed!`;
    const notifBody = `Amount ₹${totalAmount.toLocaleString('en-IN')} via ${paymentMethod}. Delivery to ${address.city}.`;
    await triggerLocalPushNotification(notifTitle, notifBody);
    await sendOrderEmailAndSms({
      email: user.email,
      phone: user.phone,
      name: user.name,
      subject: notifTitle,
      message: notifBody,
    });

    if (!isFirebaseConfigured || user.uid.startsWith('demo-')) {
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          userId: user.uid,
          title: notifTitle,
          body: notifBody,
          type: 'order',
          read: false,
          createdAt: now,
        },
        ...prev,
      ]);
    }

    return fullOrder;
  };

  const bookService: AppContextValue['bookService'] = async (params) => {
    if (!user) throw new Error('Please sign in first.');
    const now = new Date().toISOString();
    const chargeMap: Record<ServiceType, number> = {
      'New Installation': 0,
      'Filter Replacement': 1999,
      'RO Repair & Troubleshooting': 499,
      'Annual Maintenance Contract (AMC)': 3499,
      'TDS & Water Quality Check': 199,
    };

    const payload: Omit<ServiceBooking, 'id'> = {
      ticketNumber: `SRV-2026-${Math.floor(100 + Math.random() * 899)}`,
      userId: user.uid,
      userName: user.name,
      userEmail: user.email,
      userPhone: user.phone,
      serviceType: params.serviceType,
      productModel: params.productModel,
      preferredDate: params.preferredDate,
      preferredSlot: params.preferredSlot,
      issueNotes: params.issueNotes,
      address: params.address,
      status: 'Open',
      estimatedCharge: chargeMap[params.serviceType],
      createdAt: now,
      updatedAt: now,
    };

    let id = `srv-${Date.now()}`;
    if (isFirebaseConfigured && db && !user.uid.startsWith('demo-')) {
      const ref = await addDoc(collection(db, 'service_bookings'), payload);
      id = ref.id;
    } else {
      setServices((prev) => [{ id, ...payload }, ...prev]);
    }

    const title = `Service Booked: ${payload.ticketNumber}`;
    const body = `${params.serviceType} scheduled for ${params.preferredDate} (${params.preferredSlot}).`;
    await triggerLocalPushNotification(title, body);
    await sendOrderEmailAndSms({
      email: user.email,
      phone: user.phone,
      name: user.name,
      subject: title,
      message: body,
    });

    if (!isFirebaseConfigured || user.uid.startsWith('demo-')) {
      setNotifications((prev) => [
        {
          id: `notif-srv-${Date.now()}`,
          userId: user.uid,
          title,
          body,
          type: 'service',
          read: false,
          createdAt: now,
        },
        ...prev,
      ]);
    }

    return { id, ...payload };
  };

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    if (isFirebaseConfigured && db && user && !user.uid.startsWith('demo-')) {
      for (const n of notifications.filter((x) => !x.read)) {
        updateDoc(doc(db, 'notifications', n.id), { read: true }).catch(() => {});
      }
    }
  };

  const updateSavedAddress = async (address: DeliveryAddress) => {
    if (!user) return;
    const updated = { ...user, address };
    setUser(updated);
    if (isFirebaseConfigured && db && !user.uid.startsWith('demo-')) {
      await updateDoc(doc(db, 'users', user.uid), { address });
    } else {
      await AsyncStorage.setItem('califnco_demo_user', JSON.stringify(updated));
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <AppContext.Provider
      value={{
        user,
        loadingAuth,
        isLiveFirebase: isFirebaseConfigured,
        darkMode,
        theme,
        toggleDarkMode,
        products,
        cart,
        wishlist,
        orders,
        services,
        notifications,
        unreadCount,
        isApprovedDealer,
        getEffectivePrice,
        loginWithEmail,
        signupWithEmail,
        loginDemoUser,
        logout,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        placeOrder,
        bookService,
        markAllNotificationsRead,
        updateSavedAddress,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
