import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  Phone,
  Mail,
  FileText,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import type { DealerApprovalStatus } from '../data/types';

export const DealersPage: React.FC = () => {
  const { dealers, updateDealerStatus } = useAdmin();
  const [filter, setFilter] = useState<'all' | DealerApprovalStatus>('all');

  const filtered = dealers.filter((d) =>
    filter === 'all' ? true : d.dealerStatus === filter
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Dealer Approval Console
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Verify GSTIN & approve B2B distributors to unlock wholesale catalog pricing & bulk ordering in the mobile app.
          </p>
        </div>

        <div className="flex rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                filter === tab
                  ? 'bg-brand-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((dealer) => (
          <div
            key={dealer.uid}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-brand-50 dark:bg-brand-500/10 flex items-center justify-center text-brand-600">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base">
                      {dealer.businessName || dealer.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Contact: {dealer.name} · {dealer.city || 'India'}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                    dealer.dealerStatus === 'approved'
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                      : dealer.dealerStatus === 'rejected'
                        ? 'bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300'
                        : 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                  }`}
                >
                  {dealer.dealerStatus === 'approved' && (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  {dealer.dealerStatus === 'rejected' && (
                    <XCircle className="w-3.5 h-3.5" />
                  )}
                  {dealer.dealerStatus === 'pending' && (
                    <Clock className="w-3.5 h-3.5" />
                  )}
                  {dealer.dealerStatus || 'pending'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-xl">
                <div className="flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-brand-500" />
                  <span>
                    GSTIN:{' '}
                    <strong className="font-mono">
                      {dealer.gstin || 'Not Provided'}
                    </strong>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-brand-500" />
                  <span>{dealer.phone}</span>
                </div>
                <div className="flex items-center gap-2 sm:col-span-2">
                  <Mail className="w-3.5 h-3.5 text-brand-500" />
                  <span>{dealer.email}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              {dealer.dealerStatus !== 'approved' && (
                <button
                  onClick={() => updateDealerStatus(dealer, 'approved')}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <CheckCircle2 className="w-4 h-4" /> Approve Dealer
                </button>
              )}
              {dealer.dealerStatus !== 'rejected' && (
                <button
                  onClick={() => updateDealerStatus(dealer, 'rejected')}
                  className="flex-1 py-2.5 rounded-xl border border-rose-200 dark:border-rose-500/30 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 text-xs font-bold flex items-center justify-center gap-1.5 transition"
                >
                  <XCircle className="w-4 h-4" /> Reject
                </button>
              )}
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800">
            No dealers in this filter.
          </div>
        )}
      </div>
    </div>
  );
};
