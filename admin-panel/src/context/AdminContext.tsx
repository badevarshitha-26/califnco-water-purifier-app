import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import { dispatchCustomerNotification } from '../lib/notifications';
import type {
  AutomationLog,
  DealerApprovalStatus,
  Order,
  OrderStatus,
  Product,
  ServiceBooking,
  ServiceStatus,
  UserProfile,
} from '../data/types';
import {
  INITIAL_AUTOMATION_LOGS,
  INITIAL_DEALERS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_SERVICES,
} from '../data/demoData';

interface AdminContextValue {
  isAuthenticated: boolean;
  adminEmail: string;
  isLiveFirebase: boolean;
  loading: boolean;
  darkMode: boolean;
  toggleDarkMode: () => void;
  login: (email: string, password: string) => Promise<void>;
  loginDemo: () => void;
  logout: () => Promise<void>;
  products: Product[];
  orders: Order[];
  dealers: UserProfile[];
  services: ServiceBooking[];
  automationLogs: AutomationLog[];
  toast: string | null;
  showToast: (msg: string) => void;
  updateOrderStatus: (order: Order, status: OrderStatus) => Promise<void>;
  updateDealerStatus: (
    dealer: UserProfile,
    status: DealerApprovalStatus
  ) => Promise<void>;
  updateServiceTicket: (
    ticket: ServiceBooking,
    updates: {
      status: ServiceStatus;
      technicianName?: string;
      technicianPhone?: string;
    }
  ) => Promise<void>;
  saveProduct: (product: Product) => Promise<void>;
  seedCatalogToFirestore: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [adminEmail, setAdminEmail] = useState('admin@califnco.com');
  const [loading, setLoading] = useState(true);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('califnco_admin_theme') === 'dark';
  });

  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [dealers, setDealers] = useState<UserProfile[]>(INITIAL_DEALERS);
  const [services, setServices] = useState<ServiceBooking[]>(INITIAL_SERVICES);
  const [automationLogs, setAutomationLogs] = useState<AutomationLog[]>(
    INITIAL_AUTOMATION_LOGS
  );
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('califnco_admin_theme', darkMode ? 'dark' : 'light');
  }, [darkMode]);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      if (localStorage.getItem('califnco_demo_auth') === 'true') {
        setIsAuthenticated(true);
      }
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        setIsAuthenticated(true);
        setAdminEmail(user.email || 'admin@califnco.com');
      } else if (localStorage.getItem('califnco_demo_auth') === 'true') {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  // Subscribe to Firestore collections in real time when configured
  useEffect(() => {
    if (!isFirebaseConfigured || !db || !isAuthenticated) return;

    const unsubProducts = onSnapshot(collection(db, 'products'), (snap) => {
      if (!snap.empty) {
        setProducts(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Product, 'id'>) })));
      }
    });

    const unsubOrders = onSnapshot(collection(db, 'orders'), (snap) => {
      if (!snap.empty) {
        const list = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Order, 'id'>) }))
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        setOrders(list);
      }
    });

    const unsubUsers = onSnapshot(collection(db, 'users'), (snap) => {
      const list = snap.docs
        .map((d) => ({ uid: d.id, ...(d.data() as Omit<UserProfile, 'uid'>) }))
        .filter((u) => u.role === 'dealer');
      if (list.length > 0) setDealers(list);
    });

    const unsubServices = onSnapshot(
      collection(db, 'service_bookings'),
      (snap) => {
        if (!snap.empty) {
          const list = snap.docs
            .map((d) => ({
              id: d.id,
              ...(d.data() as Omit<ServiceBooking, 'id'>),
            }))
            .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
          setServices(list);
        }
      }
    );

    const unsubLogs = onSnapshot(collection(db, 'automation_logs'), (snap) => {
      if (!snap.empty) {
        const list = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as Omit<AutomationLog, 'id'>),
          }))
          .sort((a, b) => b.executedAt.localeCompare(a.executedAt));
        setAutomationLogs(list);
      }
    });

    return () => {
      unsubProducts();
      unsubOrders();
      unsubUsers();
      unsubServices();
      unsubLogs();
    };
  }, [isAuthenticated]);

  const login = async (email: string, password: string) => {
    if (isFirebaseConfigured && auth) {
      await signInWithEmailAndPassword(auth, email, password);
      setIsAuthenticated(true);
      setAdminEmail(email);
      return;
    }
    if (email === 'admin@califnco.com' && password === 'Admin@123') {
      localStorage.setItem('califnco_demo_auth', 'true');
      setIsAuthenticated(true);
      setAdminEmail(email);
      return;
    }
    throw new Error('Invalid credentials. Use admin@califnco.com / Admin@123');
  };

  const loginDemo = () => {
    localStorage.setItem('califnco_demo_auth', 'true');
    setIsAuthenticated(true);
    setAdminEmail('admin@califnco.com');
  };

  const logout = async () => {
    localStorage.removeItem('califnco_demo_auth');
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    setIsAuthenticated(false);
  };

  const updateOrderStatus = async (order: Order, status: OrderStatus) => {
    const updatedAt = new Date().toISOString();
    setOrders((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status, updatedAt } : o))
    );

    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'orders', order.id), { status, updatedAt });
    }

    const res = await dispatchCustomerNotification({
      userId: order.userId,
      toEmail: order.userEmail,
      toPhone: order.userPhone,
      toName: order.userName,
      title: `Order ${order.orderNumber} is ${status}`,
      message: `Your Califnco order (${order.orderNumber}) status has been updated to ${status}.`,
      type: 'order',
    });

    showToast(
      `Order ${order.orderNumber} -> ${status} (Alert: ${res.firestore ? 'Push' : 'Local'}${res.email === 'sent' ? ' + Email' : ''}${res.sms === 'sent' ? ' + SMS' : ''})`
    );
  };

  const updateDealerStatus = async (
    dealer: UserProfile,
    status: DealerApprovalStatus
  ) => {
    setDealers((prev) =>
      prev.map((d) =>
        d.uid === dealer.uid ? { ...d, dealerStatus: status } : d
      )
    );

    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'users', dealer.uid), { dealerStatus: status });
    }

    await dispatchCustomerNotification({
      userId: dealer.uid,
      toEmail: dealer.email,
      toPhone: dealer.phone,
      toName: dealer.name,
      title:
        status === 'approved'
          ? 'Dealer Account Approved!'
          : 'Dealer Application Update',
      message:
        status === 'approved'
          ? `Congratulations ${dealer.businessName || dealer.name}! Wholesale dealer pricing & bulk ordering are now active.`
          : `Your dealer application status was updated to ${status}. Contact Califnco support for details.`,
      type: 'dealer',
    });

    showToast(
      `${dealer.businessName || dealer.name} marked as ${status.toUpperCase()}`
    );
  };

  const updateServiceTicket = async (
    ticket: ServiceBooking,
    updates: {
      status: ServiceStatus;
      technicianName?: string;
      technicianPhone?: string;
    }
  ) => {
    const updatedAt = new Date().toISOString();
    setServices((prev) =>
      prev.map((s) =>
        s.id === ticket.id ? { ...s, ...updates, updatedAt } : s
      )
    );

    if (isFirebaseConfigured && db) {
      await updateDoc(doc(db, 'service_bookings', ticket.id), {
        ...updates,
        updatedAt,
      });
    }

    await dispatchCustomerNotification({
      userId: ticket.userId,
      toEmail: ticket.userEmail,
      toPhone: ticket.userPhone,
      toName: ticket.userName,
      title: `Service Ticket ${ticket.ticketNumber}: ${updates.status}`,
      message: updates.technicianName
        ? `Technician ${updates.technicianName} (${updates.technicianPhone || 'assigned'}) is scheduled for your ${ticket.serviceType}.`
        : `Your ${ticket.serviceType} request status is now ${updates.status}.`,
      type: 'service',
    });

    showToast(`Ticket ${ticket.ticketNumber} updated to ${updates.status}`);
  };

  const saveProduct = async (product: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === product.id);
      return exists
        ? prev.map((p) => (p.id === product.id ? product : p))
        : [product, ...prev];
    });

    if (isFirebaseConfigured && db) {
      await setDoc(doc(db, 'products', product.id), product, { merge: true });
    }
    showToast(`Saved product: ${product.name}`);
  };

  const seedCatalogToFirestore = async () => {
    if (!isFirebaseConfigured || !db) {
      showToast('Configure Firebase .env first to seed live Firestore.');
      return;
    }
    const baseUrl = window.location.origin;
    const batch = writeBatch(db);
    for (const p of INITIAL_PRODUCTS) {
      batch.set(
        doc(db, 'products', p.id),
        { ...p, imageUrl: `${baseUrl}/products/${p.imageFile}` },
        { merge: true }
      );
    }
    for (const d of INITIAL_DEALERS) {
      batch.set(doc(db, 'users', d.uid), d, { merge: true });
    }
    for (const o of INITIAL_ORDERS) {
      batch.set(doc(db, 'orders', o.id), o, { merge: true });
    }
    for (const s of INITIAL_SERVICES) {
      batch.set(doc(db, 'service_bookings', s.id), s, { merge: true });
    }
    for (const l of INITIAL_AUTOMATION_LOGS) {
      batch.set(
        doc(db, 'automation_logs', l.id),
        { ...l, imageUrl: `${baseUrl}${l.imageUrl}` },
        { merge: true }
      );
    }
    await batch.commit();
    showToast(
      `Seeded ${INITIAL_PRODUCTS.length} products + sample orders, dealers & tickets to Firestore!`
    );
  };

  return (
    <AdminContext.Provider
      value={{
        isAuthenticated,
        adminEmail,
        isLiveFirebase: isFirebaseConfigured,
        loading,
        darkMode,
        toggleDarkMode: () => setDarkMode((d) => !d),
        login,
        loginDemo,
        logout,
        products,
        orders,
        dealers,
        services,
        automationLogs,
        toast,
        showToast,
        updateOrderStatus,
        updateDealerStatus,
        updateServiceTicket,
        saveProduct,
        seedCatalogToFirestore,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used within AdminProvider');
  return ctx;
}
