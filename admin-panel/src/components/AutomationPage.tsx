import React from 'react';
import {
  Bot,
  Instagram,
  MessageCircle,
  Sparkles,
  CalendarClock,
  CheckCircle2,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';

export const AutomationPage: React.FC = () => {
  const { automationLogs } = useAdmin();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">
          AI Daily Social Automation
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Scheduled 10:00 AM IST workflow generating 1 AI product image + AI caption + hashtags daily and publishing to Instagram (Meta Graph API) & WhatsApp Status (WAHA).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-brand-600 font-bold text-sm mb-1">
            <CalendarClock className="w-4 h-4" /> Daily Schedule
          </div>
          <p className="text-xs text-slate-500">
            Automated via GitHub Actions Cron (₹0 cloud) + n8n Docker workflow (`0 10 * * *` IST).
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-pink-600 font-bold text-sm mb-1">
            <Instagram className="w-4 h-4" /> Instagram Auto-Post
          </div>
          <p className="text-xs text-slate-500">
            Gemini / Groq caption + Hugging Face FLUX / Pollinations image + ImgBB hosting + Meta Graph API.
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm mb-1">
            <MessageCircle className="w-4 h-4" /> WhatsApp Status (Bonus)
          </div>
          <p className="text-xs text-slate-500">
            Cross-posts daily creative automatically to WhatsApp Status via WAHA Docker container.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-base flex items-center gap-2">
          <Bot className="w-5 h-5 text-brand-500" /> Published Post History
        </h3>
        {automationLogs.map((log) => (
          <div
            key={log.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-5 shadow-sm"
          >
            <img
              src={log.imageUrl}
              alt={log.productName}
              className="w-full aspect-square rounded-xl object-cover bg-slate-100"
            />
            <div className="md:col-span-3 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-bold text-base">{log.productName}</h4>
                  <span className="text-xs text-slate-400">
                    {new Date(log.executedAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300">
                    <CheckCircle2 className="w-3.5 h-3.5" /> IG:{' '}
                    {log.instagramStatus}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                    <CheckCircle2 className="w-3.5 h-3.5" /> WAHA:{' '}
                    {log.whatsappStatus}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-brand-600 mb-1">
                  <Sparkles className="w-3.5 h-3.5" /> AI-Generated Caption
                </div>
                {log.caption}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {log.hashtags.map((tag) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 rounded-lg bg-brand-50 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300 text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
