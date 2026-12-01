import React from 'react';
import {
  Droplets,
  LayoutDashboard,
  ShoppingBag,
  Users,
  Wrench,
  Package,
  Bot,
  Moon,
  Sun,
  LogOut,
  Database,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export type NavTab =
  | 'overview'
  | 'orders'
  | 'dealers'
  | 'service'
  | 'catalog'
  | 'automation';

interface SidebarProps {
  activeTab: NavTab;
  onSelect: (tab: NavTab) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, onSelect }) => {
  const {
    orders,
    dealers,
    services,
    darkMode,
    toggleDarkMode,
    logout,
    adminEmail,
    isLiveFirebase,
  } = useAdmin();

  const pendingOrders = orders.filter((o) => o.status === 'Pending').length;
  const pendingDealers = dealers.filter(
    (d) => d.dealerStatus === 'pending'
  ).length;
  const openTickets = services.filter((s) => s.status === 'Open').length;

  const items: Array<{
    id: NavTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    {
      id: 'overview',
      label: 'Overview',
      icon: <LayoutDashboard className="w-5 h-5" />,
    },
    {
      id: 'orders',
      label: 'Orders',
      icon: <ShoppingBag className="w-5 h-5" />,
      badge: pendingOrders,
    },
    {
      id: 'dealers',
      label: 'Dealer Approvals',
      icon: <Users className="w-5 h-5" />,
      badge: pendingDealers,
    },
    {
      id: 'service',
      label: 'Service Desk',
      icon: <Wrench className="w-5 h-5" />,
      badge: openTickets,
    },
    {
      id: 'catalog',
      label: 'Product Catalog',
      icon: <Package className="w-5 h-5" />,
    },
    {
      id: 'automation',
      label: 'AI Social Bot',
      icon: <Bot className="w-5 h-5" />,
    },
  ];

  return (
    <aside className="w-64 shrink-0 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col h-screen sticky top-0">
      <div className="p-5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-cyan-600 flex items-center justify-center text-white shadow-lg shadow-brand-500/25">
          <Droplets className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-lg tracking-tight leading-none">
            Califnco
          </h1>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Admin Console
          </span>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active
                  ? 'bg-brand-600 text-white shadow-md shadow-brand-600/25'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span className="flex items-center gap-3">
                {item.icon}
                {item.label}
              </span>
              {item.badge ? (
                <span
                  className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                  }`}
                >
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
        <div
          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
            isLiveFirebase
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400'
              : 'bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300'
          }`}
        >
          <Database className="w-3.5 h-3.5 shrink-0" />
          <span>{isLiveFirebase ? 'Firebase Live Sync' : 'Demo Preview Mode'}</span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            onClick={toggleDarkMode}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            {darkMode ? (
              <>
                <Sun className="w-4 h-4 text-amber-400" /> Light
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-slate-600" /> Dark
              </>
            )}
          </button>
          <button
            onClick={logout}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[11px] text-slate-400 truncate px-1">{adminEmail}</p>
      </div>
    </aside>
  );
};
