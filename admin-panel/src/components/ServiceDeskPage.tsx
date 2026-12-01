import React, { useState } from 'react';
import {
  Wrench,
  Calendar,
  MapPin,
  UserCheck,
  ExternalLink,
} from 'lucide-react';
import { useAdmin } from '../context/AdminContext';
import type { ServiceBooking, ServiceStatus } from '../data/types';

const SERVICE_STATUSES: ServiceStatus[] = [
  'Open',
  'Assigned',
  'In Progress',
  'Resolved',
  'Cancelled',
];

export const ServiceDeskPage: React.FC = () => {
  const { services, updateServiceTicket } = useAdmin();
  const [techInputs, setTechInputs] = useState<
    Record<string, { name: string; phone: string }>
  >({});

  const getTech = (ticket: ServiceBooking) =>
    techInputs[ticket.id] || {
      name: ticket.technicianName || '',
      phone: ticket.technicianPhone || '',
    };

  const handleSave = (ticket: ServiceBooking, status: ServiceStatus) => {
    const t = getTech(ticket);
    updateServiceTicket(ticket, {
      status,
      technicianName: t.name || ticket.technicianName,
      technicianPhone: t.phone || ticket.technicianPhone,
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Service Desk</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Assign certified RO technicians to installation, filter replacement, repair & AMC bookings.
        </p>
      </div>

      <div className="space-y-4">
        {services.map((ticket) => {
          const tech = getTech(ticket);
          return (
            <div
              key={ticket.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm grid grid-cols-1 lg:grid-cols-3 gap-5"
            >
              <div className="lg:col-span-2 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="p-2 rounded-xl bg-brand-50 dark:bg-brand-500/10 text-brand-600">
                      <Wrench className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="font-bold text-base">
                        {ticket.ticketNumber} · {ticket.serviceType}
                      </div>
                      <div className="text-xs text-slate-500">
                        Model: {ticket.productModel}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-bold ${
                      ticket.status === 'Resolved'
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300'
                        : ticket.status === 'Open'
                          ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                          : 'bg-sky-100 text-sky-700 dark:bg-sky-500/20 dark:text-sky-300'
                    }`}
                  >
                    {ticket.status}
                  </span>
                </div>

                <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-xl">
                  {ticket.issueNotes || 'Standard service request.'}
                </p>

                <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-brand-500" />
                    {ticket.preferredDate} ({ticket.preferredSlot})
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-brand-500" />
                    {ticket.userName} ({ticket.userPhone}) —{' '}
                    {ticket.address.fullAddress}, {ticket.address.city}
                  </span>
                  <a
                    href={`https://www.openstreetmap.org/?mlat=${ticket.address.lat}&mlon=${ticket.address.lng}#map=15/${ticket.address.lat}/${ticket.address.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:underline"
                  >
                    Map Pin <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="bg-slate-50 dark:bg-slate-800/50 rounded-xl p-4 space-y-3 border border-slate-200/70 dark:border-slate-700/60">
                <div className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-brand-500" /> Assign &
                  Update
                </div>
                <input
                  placeholder="Technician Name (e.g., Ramesh Kumar)"
                  value={tech.name}
                  onChange={(e) =>
                    setTechInputs((prev) => ({
                      ...prev,
                      [ticket.id]: { ...tech, name: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none"
                />
                <input
                  placeholder="Technician Phone"
                  value={tech.phone}
                  onChange={(e) =>
                    setTechInputs((prev) => ({
                      ...prev,
                      [ticket.id]: { ...tech, phone: e.target.value },
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none"
                />
                <div className="flex gap-2">
                  <select
                    value={ticket.status}
                    onChange={(e) =>
                      handleSave(ticket, e.target.value as ServiceStatus)
                    }
                    className="flex-1 px-2.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold outline-none"
                  >
                    {SERVICE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    onClick={() =>
                      handleSave(
                        ticket,
                        ticket.status === 'Open' ? 'Assigned' : ticket.status
                      )
                    }
                    className="px-3.5 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
                  >
                    Notify
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
