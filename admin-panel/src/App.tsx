import React, { useState } from 'react';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { Sidebar, type NavTab } from './components/Sidebar';
import { LoginPage } from './components/LoginPage';
import { OverviewPage } from './components/OverviewPage';
import { OrdersPage } from './components/OrdersPage';
import { DealersPage } from './components/DealersPage';
import { ServiceDeskPage } from './components/ServiceDeskPage';
import { CatalogPage } from './components/CatalogPage';
import { AutomationPage } from './components/AutomationPage';

const AdminShell: React.FC = () => {
  const { isAuthenticated, loading, toast } = useAdmin();
  const [activeTab, setActiveTab] = useState<NavTab>('overview');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-500">
        Loading Califnco Admin...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <Sidebar activeTab={activeTab} onSelect={setActiveTab} />
      <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
        {activeTab === 'overview' && <OverviewPage />}
        {activeTab === 'orders' && <OrdersPage />}
        {activeTab === 'dealers' && <DealersPage />}
        {activeTab === 'service' && <ServiceDeskPage />}
        {activeTab === 'catalog' && <CatalogPage />}
        {activeTab === 'automation' && <AutomationPage />}
      </main>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-4 py-3 rounded-xl shadow-2xl text-xs font-semibold max-w-md border border-slate-700 dark:border-slate-200">
          {toast}
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <AdminProvider>
      <AdminShell />
    </AdminProvider>
  );
}
