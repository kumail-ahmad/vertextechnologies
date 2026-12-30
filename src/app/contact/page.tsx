import React from 'react';
import { Clock, FileText, Mail, MapPin, Phone } from 'lucide-react';
import { STORE_INFO } from '@/lib/constants';

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
        Contact
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl dark:text-white">
        Visit or Reach Us
      </h1>
      <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300">
        Need help checking stock, placing a bulk component order, or tracking a shipment? Reach our Sonwar, Srinagar counter directly.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <MapPin className="h-5 w-5 text-orange-600" />
          <h2 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">Store Address</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{STORE_INFO.address}</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <Phone className="h-5 w-5 text-orange-600" />
          <h2 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">Phone &amp; WhatsApp</h2>
          <p className="mt-1 text-sm font-semibold text-zinc-900 dark:text-zinc-100">{STORE_INFO.phone}</p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Landline: {STORE_INFO.altPhone}</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <Mail className="h-5 w-5 text-orange-600" />
          <h2 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">Email</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">Support: {STORE_INFO.email}</p>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">Grievance: {STORE_INFO.grievanceEmail}</p>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <Clock className="h-5 w-5 text-orange-600" />
          <h2 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">Business Hours</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{STORE_INFO.hours}</p>
          <p className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            <FileText className="h-3.5 w-3.5" /> GSTIN: {STORE_INFO.gstin}
          </p>
        </div>
      </div>
    </div>
  );
}
