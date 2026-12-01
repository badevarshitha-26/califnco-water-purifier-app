export type UserRole = 'customer' | 'dealer' | 'admin';

export type DealerApprovalStatus = 'pending' | 'approved' | 'rejected';

export type ProductCategory =
  | 'Purifiers'
  | 'Dispensers'
  | 'Pumps'
  | 'Filters'
  | 'Spares';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  subCategory: string;
  mrp: number;
  retailPrice: number;
  wholesalePrice: number;
  moq: number; // Minimum Order Quantity for dealers
  stock: number;
  rating: number;
  reviewCount: number;
  imageFile: string; // e.g., "purifier-wall-white.png"
  imageUrl?: string; // Full public URL once deployed/uploaded
  gallery?: string[];
  shortDescription: string;
  description: string;
  specs: Record<string, string>;
  warranty: string;
  featured?: boolean;
  bestseller?: boolean;
  tag?: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  phone: string;
  role: UserRole;
  dealerStatus?: DealerApprovalStatus;
  businessName?: string;
  gstin?: string;
  city?: string;
  address?: DeliveryAddress;
  referralCode: string;
  referredBy?: string;
  walletBalance: number;
  fcmToken?: string;
  createdAt: string;
}

export interface DeliveryAddress {
  label?: string;
  fullAddress: string;
  city: string;
  state: string;
  pincode: string;
  lat: number;
  lng: number;
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  imageFile: string;
  imageUrl?: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Packed'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  userRole: 'customer' | 'dealer';
  businessName?: string;
  isBulkOrder: boolean;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  gstAmount: number;
  deliveryCharge: number;
  totalAmount: number;
  paymentMethod: 'Razorpay' | 'COD';
  paymentStatus: 'Paid' | 'Pending' | 'Failed';
  razorpayPaymentId?: string;
  status: OrderStatus;
  address: DeliveryAddress;
  createdAt: string;
  updatedAt: string;
}

export type ServiceType =
  | 'New Installation'
  | 'Filter Replacement'
  | 'RO Repair & Troubleshooting'
  | 'Annual Maintenance Contract (AMC)'
  | 'TDS & Water Quality Check';

export type ServiceStatus =
  | 'Open'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Cancelled';

export interface ServiceBooking {
  id: string;
  ticketNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  userPhone: string;
  serviceType: ServiceType;
  productModel: string;
  preferredDate: string;
  preferredSlot: string;
  issueNotes: string;
  address: DeliveryAddress;
  status: ServiceStatus;
  technicianName?: string;
  technicianPhone?: string;
  estimatedCharge: number;
  createdAt: string;
  updatedAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'order' | 'service' | 'dealer' | 'promo';
  read: boolean;
  createdAt: string;
}

export interface AutomationLog {
  id: string;
  productId: string;
  productName: string;
  imageUrl: string;
  caption: string;
  hashtags: string[];
  instagramStatus: 'Posted' | 'Simulated' | 'Failed';
  instagramPostId?: string;
  whatsappStatus: 'Posted' | 'Skipped' | 'Failed';
  executedAt: string;
}
