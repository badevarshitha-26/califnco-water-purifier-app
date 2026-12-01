import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp } from '../admin-panel/node_modules/firebase/app/dist/index.mjs';
import {
  getFirestore,
  doc,
  writeBatch,
  setDoc,
} from '../admin-panel/node_modules/firebase/firestore/dist/index.mjs';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from '../admin-panel/node_modules/firebase/auth/dist/index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const products = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'products.json'), 'utf8')
);

const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY || 'AIzaSyBC-GvQTPfaL-I9bwAx61z1d6bScuSPkMo',
  authDomain: 'califnco-water-purifier-a7503.firebaseapp.com',
  projectId: 'califnco-water-purifier-a7503',
  storageBucket: 'califnco-water-purifier-a7503.firebasestorage.app',
  messagingSenderId: '566036393842',
  appId: '1:566036393842:web:71872769603a9d4d8ef7eb',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

async function ensureAuthUser(email, password, profileData) {
  try {
    let uid;
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      uid = cred.user.uid;
      console.log(`Created Auth user: ${email}`);
    } catch (err) {
      if (err.code === 'auth/email-already-in-use') {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        uid = cred.user.uid;
        console.log(`Existing Auth user verified: ${email}`);
      } else {
        throw err;
      }
    }
    await setDoc(doc(db, 'users', uid), { uid, email, ...profileData }, { merge: true });
    return uid;
  } catch (err) {
    console.warn(`Auth user ${email} skipped (${err.code || err.message})`);
    return null;
  }
}

async function main() {
  console.log('Seeding 56 products into live Firestore...');
  const batch = writeBatch(db);
  for (const p of products) {
    batch.set(
      doc(db, 'products', p.id),
      { ...p, imageUrl: `/products/${p.imageFile}` },
      { merge: true }
    );
  }
  await batch.commit();
  console.log(`Seeded ${products.length} products successfully!`);

  // Create real Firebase Auth demo accounts (if Email/Password auth is enabled)
  const adminUid = await ensureAuthUser('admin@califnco.com', 'Admin@123', {
    name: 'Califnco Admin',
    phone: '+91 90000 11111',
    role: 'admin',
    referralCode: 'CLF-ADMIN',
    walletBalance: 0,
    createdAt: new Date().toISOString(),
  });

  const custUid = await ensureAuthUser('customer@califnco.com', 'Customer@123', {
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
  });

  const dealerUid = await ensureAuthUser('dealer@califnco.com', 'Dealer@123', {
    name: 'Suresh Reddy',
    phone: '+91 99491 55023',
    role: 'dealer',
    dealerStatus: 'approved',
    businessName: 'PureFlow Water Solutions',
    gstin: '37BBDCP4412M1Z2',
    city: 'Vijayawada',
    referralCode: 'CLF-SURE88',
    walletBalance: 1500,
    createdAt: new Date().toISOString(),
  });

  const pendingUid = await ensureAuthUser('pendingdealer@califnco.com', 'Dealer@123', {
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
  });

  // Seed initial orders & service bookings linked to real UIDs
  const sampleOrders = [
    {
      id: 'ord-1001',
      orderNumber: 'CLF-2026-8412',
      userId: custUid || 'cust-001',
      userName: 'Priya Menon',
      userEmail: 'customer@califnco.com',
      userPhone: '+91 98482 33190',
      userRole: 'customer',
      isBulkOrder: false,
      items: [
        {
          productId: 'clf-pur-002',
          sku: 'CLF-RO-102',
          name: 'Califnco CopperGuard Black Alkaline RO+UV',
          imageFile: 'purifier-copper-black.jpg',
          imageUrl: '/products/purifier-copper-black.jpg',
          unitPrice: 17999,
          quantity: 1,
          subtotal: 17999,
        },
      ],
      subtotal: 17999,
      discount: 500,
      gstAmount: 3150,
      deliveryCharge: 0,
      totalAmount: 20649,
      paymentMethod: 'Razorpay',
      paymentStatus: 'Paid',
      razorpayPaymentId: 'pay_Q7kLm9x2N4vR1P',
      status: 'Confirmed',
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
      updatedAt: new Date().toISOString(),
    },
    {
      id: 'ord-1002',
      orderNumber: 'CLF-2026-8415',
      userId: dealerUid || 'dlr-002',
      userName: 'Suresh Reddy',
      userEmail: 'dealer@califnco.com',
      userPhone: '+91 99491 55023',
      userRole: 'dealer',
      businessName: 'PureFlow Water Solutions',
      isBulkOrder: true,
      items: [
        {
          productId: 'clf-pur-001',
          sku: 'CLF-RO-101',
          name: 'Califnco AquaPure Pro 12L RO+UV+UF+TDS',
          imageFile: 'purifier-wall-white.jpg',
          imageUrl: '/products/purifier-wall-white.jpg',
          unitPrice: 9450,
          quantity: 10,
          subtotal: 94500,
        },
      ],
      subtotal: 94500,
      discount: 0,
      gstAmount: 17010,
      deliveryCharge: 0,
      totalAmount: 111510,
      paymentMethod: 'Razorpay',
      paymentStatus: 'Paid',
      razorpayPaymentId: 'pay_Q7mNp3w8K2zT9A',
      status: 'Pending',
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
      updatedAt: new Date().toISOString(),
    },
  ];

  for (const o of sampleOrders) {
    await setDoc(doc(db, 'orders', o.id), o, { merge: true });
  }

  await setDoc(
    doc(db, 'service_bookings', 'srv-501'),
    {
      id: 'srv-501',
      ticketNumber: 'SRV-2026-309',
      userId: custUid || 'cust-001',
      userName: 'Priya Menon',
      userEmail: 'customer@califnco.com',
      userPhone: '+91 98482 33190',
      serviceType: 'New Installation',
      productModel: 'Califnco CopperGuard Black Alkaline RO+UV',
      preferredDate: '2026-12-03',
      preferredSlot: '10:00 AM - 01:00 PM',
      issueNotes: 'Need wall-mount installation near kitchen sink.',
      address: {
        label: 'Home',
        fullAddress: 'Flat 402, Jubilee Enclave, Madhapur',
        city: 'Hyderabad',
        state: 'Telangana',
        pincode: '500081',
        lat: 17.4483,
        lng: 78.3915,
      },
      status: 'Open',
      estimatedCharge: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    { merge: true }
  );

  console.log('Done! Admin:', !!adminUid, '| Customer:', !!custUid, '| Dealer:', !!dealerUid, '| PendingDealer:', !!pendingUid);
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed error:', err);
  process.exit(1);
});
