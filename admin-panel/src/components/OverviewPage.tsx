import React from 'react';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  Wrench,
  TrendingUp,
  Package,
  UploadCloud,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
  CartesianGrid,
} from 'recharts';
import { useAdmin } from '../context/AdminContext';

const REVENUE_TREND = [
  { day: 'Nov 25', retail: 28500, wholesale: 84000 },
  { day: 'Nov 26', retail: 34200, wholesale: 62000 },
  { day: 'Nov 27', retail: 41800, wholesale: 112000 },
  { day: 'Nov 28', retail: 39400, wholesale: 95000 },
  { day: 'Nov 29', retail: 52100, wholesale: 138000 },
  { day: 'Nov 30', retail: 48900, wholesale: 118000 },
  { day: 'Dec 01', retail: 64300, wholesale: 152000 },
];

export const OverviewPage: React.FC = () => {
  const {
    products,
    orders,
    dealers,
    services,
    seedCatalogToFirestore,
    isLiveFirebase,
  } = useAdmin();

  const totalRevenue = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalAmount, 0);
  const bulkOrders = orders.filter((o) => o.isBulkOrder).length;
  const pendingDealers = dealers.filter(
    (d) => d.dealerStatus === 'pending'
  ).length;
  const openTickets = services.filter((s) => s.status !== 'Resolved').length;

  const categoryCounts = ['Purifiers', 'Dispensers', 'Pumps', 'Filters', 'Spares'].map(
    (cat) => ({
      category: cat,
      count: products.filter((p) => p.category === cat).length,
    })
  );

  const stats = [
    {
      label: 'Total Order Value',
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      sub: `${orders.length} orders (${bulkOrders} wholesale bulk)`,
      icon: <IndianRupee className="w-5 h-5 text-brand-600" />,
      bg: 'bg-brand-50 dark:bg-brand-500/10',
    },
    {
      label: 'Catalog SKUs',
      value: `${products.length} Items`,
      sub: 'Across 5 water care categories',
      icon: <Package className="w-5 h-5 text-cyan-600" />,
      bg: 'bg-cyan-50 dark:bg-cyan-500/10',
    },
    {
      label: 'Dealer Network',
      value: `${dealers.filter((d) => d.dealerStatus === 'approved').length} Active`,
      sub: `${pendingDealers} pending approval`,
      icon: <Users className="w-5 h-5 text-emerald-600" />,
      bg: 'bg-emerald-50 dark:bg-emerald-500/10',
    },
    {
      label: 'Service Desk',
      value: `${openTickets} Active`,
      sub: `${services.length} total installation & AMC jobs`,
      icon: <Wrench className="w-5 h-5 text-amber-600" />,
      bg: 'bg-amber-50 dark:bg-amber-500/10',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Operations Overview
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Real-time snapshot of Customer retail orders, B2B Dealer bulk orders & Service Desk.
          </p>
        </div>

        <button
          onClick={seedCatalogToFirestore}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold shadow-md shadow-brand-600/20 transition"
        >
          <UploadCloud className="w-4 h-4" />
          {isLiveFirebase
            ? 'Sync 56 Products & Sample Data to Firestore'
            : 'Firestore Seeder (Connect .env)'}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm"
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {s.label}
              </span>
              <div className={`p-2.5 rounded-xl ${s.bg}`}>{s.icon}</div>
            </div>
            <div className="text-2xl font-extrabold tracking-tight">{s.value}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
              {s.sub}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base">
                Retail vs Wholesale Revenue (₹)
              </h3>
              <p className="text-xs text-slate-500">Last 7 days performance</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-brand-600" />
                Dealer Wholesale
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400" />
                Customer Retail
              </span>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_TREND}>
                <defs>
                  <linearGradient id="wsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0b82f5" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0b82f5" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="rtGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="wholesale"
                  stroke="#0b82f5"
                  strokeWidth={2.5}
                  fill="url(#wsGrad)"
                />
                <Area
                  type="monotone"
                  dataKey="retail"
                  stroke="#06b6d4"
                  strokeWidth={2.5}
                  fill="url(#rtGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h3 className="font-bold text-base mb-1">Catalog Distribution</h3>
          <p className="text-xs text-slate-500 mb-4">
            {products.length} SKUs across 5 lines
          </p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryCounts} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.15} />
                <XAxis type="number" tick={{ fontSize: 12 }} />
                <YAxis
                  dataKey="category"
                  type="category"
                  width={75}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip />
                <Bar dataKey="count" fill="#0b82f5" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <ShoppingBag className="w-5 h-5 text-brand-600" />
          <h3 className="font-bold text-base">Recent Orders</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-left text-xs uppercase text-slate-500">
                <th className="py-2.5 pr-4">Order #</th>
                <th className="py-2.5 pr-4">Buyer</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5 pr-4">Payment</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {orders.slice(0, 5).map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-4 font-semibold">{o.orderNumber}</td>
                  <td className="py-3 pr-4">
                    <div className="font-medium">{o.businessName || o.userName}</div>
                    <div className="text-xs text-slate-400">{o.address.city}</div>
                  </td>
                  <td className="py-3 pr-4">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        o.userRole === 'dealer'
                          ? 'bg-purple-100 text-purple-700 dark:bg-purple-500/20 dark:text-purple-300'
                          : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                      }`}
                    >
                      {o.userRole === 'dealer' ? 'Dealer Bulk' : 'Customer'}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-bold">
                    ₹{o.totalAmount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 pr-4 text-xs">
                    {o.paymentMethod}{' '}
                    {o.razorpayPaymentId && (
                      <span className="text-emerald-600 block font-mono">
                        {o.razorpayPaymentId}
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800">
                      {o.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
