import React, { useState } from 'react';
import {
  MapPin,
  Search,
  CreditCard,
  ExternalLink,
  Package,
  X,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import type { Order, OrderStatus } from '../data/types';

const STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Packed',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const STATUS_COLORS: Record<OrderStatus, string> = {
  Pending: 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300',
  Confirmed: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300',
  Packed: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-500/20 dark:text-indigo-300',
  Shipped: 'bg-purple-100 text-purple-800 dark:bg-purple-500/20 dark:text-purple-300',
  Delivered:
    'bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300',
  Cancelled: 'bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300',
};

export const OrdersPage: React.FC = () => {
  const { orders, updateOrderStatus } = useAdmin();
  const [roleFilter, setRoleFilter] = useState<'all' | 'customer' | 'dealer'>('all');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Order | null>(null);

  const filtered = orders.filter((o) => {
    if (roleFilter !== 'all' && o.userRole !== roleFilter) return false;
    if (statusFilter !== 'All' && o.status !== statusFilter) return false;
    if (query.trim()) {
      const q = query.toLowerCase();
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.userName.toLowerCase().includes(q) ||
        (o.businessName || '').toLowerCase().includes(q) ||
        o.address.city.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Order Management</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage Customer retail orders & Dealer bulk orders. Updating status triggers Push, EmailJS & TextBee SMS alerts.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order #, buyer, business, city..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
          {(['all', 'customer', 'dealer'] as const).map((r) => (
            <button
              key={r}
              onClick={() => setRoleFilter(r)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                roleFilter === r
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {r === 'all' ? 'All Roles' : r === 'dealer' ? 'Dealer Bulk' : 'Customer'}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | OrderStatus)}
          className="px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs font-semibold outline-none"
        >
          <option value="All">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Buyer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition"
                >
                  <td className="px-4 py-3.5">
                    <div className="font-bold">{order.orderNumber}</div>
                    <div className="text-xs text-slate-400">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-semibold">
                      {order.businessName || order.userName}
                    </div>
                    <div className="text-xs text-slate-500">
                      {order.userPhone} · {order.address.city}
                    </div>
                    <span
                      className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        order.userRole === 'dealer'
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300'
                          : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                      }`}
                    >
                      {order.isBulkOrder ? 'Dealer Bulk' : 'Customer'}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    {order.items.reduce((acc, i) => acc + i.quantity, 0)} unit(s)
                    <div className="text-slate-400 truncate max-w-[200px]">
                      {order.items[0]?.name}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-bold">
                    ₹{order.totalAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="px-4 py-3.5 text-xs">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <CreditCard className="w-3.5 h-3.5 text-brand-500" />
                      {order.paymentMethod}
                    </span>
                    <div className="text-[11px] text-emerald-600 font-mono">
                      {order.razorpayPaymentId || order.paymentStatus}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={order.status}
                      onChange={(e) =>
                        updateOrderStatus(order, e.target.value as OrderStatus)
                      }
                      className={`px-2.5 py-1.5 rounded-lg text-xs font-bold outline-none cursor-pointer ${
                        STATUS_COLORS[order.status]
                      }`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s} className="bg-white text-slate-900">
                          {s}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => setSelected(order)}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Inspect
                    </button>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    No matching orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold">
                  Order {selected.orderNumber}
                </h3>
                <p className="text-xs text-slate-500">
                  {selected.businessName || selected.userName} · {selected.userEmail} ·{' '}
                  {selected.userPhone}
                </p>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
                <Package className="w-4 h-4" /> Line Items
              </h4>
              {selected.items.map((item) => (
                <div
                  key={item.productId}
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={item.imageUrl || `/products/${item.imageFile}`}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover bg-white"
                    />
                    <div>
                      <div className="font-semibold text-sm">{item.name}</div>
                      <div className="text-xs text-slate-500">
                        ₹{item.unitPrice.toLocaleString('en-IN')} × {item.quantity}
                      </div>
                    </div>
                  </div>
                  <div className="font-bold text-sm">
                    ₹{item.subtotal.toLocaleString('en-IN')}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm bg-slate-50 dark:bg-slate-800/60 p-4 rounded-xl">
              <div>
                <div className="text-xs text-slate-500 mb-1 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-brand-500" /> Delivery Address
                </div>
                <p className="font-medium">{selected.address.fullAddress}</p>
                <p className="text-xs text-slate-500">
                  {selected.address.city}, {selected.address.state} -{' '}
                  {selected.address.pincode}
                </p>
                <a
                  href={`https://www.openstreetmap.org/?mlat=${selected.address.lat}&mlon=${selected.address.lng}#map=15/${selected.address.lat}/${selected.address.lng}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 mt-2 text-xs font-semibold text-brand-600 hover:underline"
                >
                  Open in OpenStreetMap <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="space-y-1 text-right">
                <div className="text-xs text-slate-500">
                  Subtotal: ₹{selected.subtotal.toLocaleString('en-IN')}
                </div>
                <div className="text-xs text-slate-500">
                  GST (18%): ₹{selected.gstAmount.toLocaleString('en-IN')}
                </div>
                {selected.discount > 0 && (
                  <div className="text-xs text-emerald-600">
                    Discount: -₹{selected.discount.toLocaleString('en-IN')}
                  </div>
                )}
                <div className="text-base font-extrabold pt-1 border-t border-slate-200 dark:border-slate-700">
                  Total: ₹{selected.totalAmount.toLocaleString('en-IN')}
                </div>
              </div>
            </div>

            <iframe
              title="Delivery Location OSM"
              className="w-full h-48 rounded-xl border border-slate-200 dark:border-slate-700"
              src={`https://www.openstreetmap.org/export/embed.html?bbox=${selected.address.lng - 0.015}%2C${selected.address.lat - 0.012}%2C${selected.address.lng + 0.015}%2C${selected.address.lat + 0.012}&layer=mapnik&marker=${selected.address.lat}%2C${selected.address.lng}`}
            />
          </div>
        </div>
      )}
    </div>
  );
};
