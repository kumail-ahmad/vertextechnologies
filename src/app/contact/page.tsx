import React from 'react';
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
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
        Need help checking product availability, bulk quantities, or order status? Reach our {STORE_INFO.shortAddress} store directly.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <MapPin className="h-5 w-5 text-orange-600" />
          <h2 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">Store Address</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{STORE_INFO.address}</p>
          <a
            href={STORE_INFO.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-orange-600 hover:text-orange-700"
          >
            Open in Google Maps <ExternalLink className="h-3 w-3" />
          </a>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <Phone className="h-5 w-5 text-orange-600" />
          <h2 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">Phone &amp; WhatsApp</h2>
          <a
            href={STORE_INFO.phoneHref}
            className="mt-1 block text-sm font-semibold text-zinc-900 hover:text-orange-600 dark:text-zinc-100"
          >
            {STORE_INFO.phone}
          </a>
          <a
            href={STORE_INFO.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-orange-600 hover:text-orange-700"
          >
            <MessageCircle className="h-3.5 w-3.5" /> Message on WhatsApp
          </a>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <Mail className="h-5 w-5 text-orange-600" />
          <h2 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">Email</h2>
          <a
            href={STORE_INFO.emailHref}
            className="mt-1 block text-sm font-semibold text-zinc-700 hover:text-orange-600 dark:text-zinc-300"
          >
            {STORE_INFO.email}
          </a>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900/50">
          <Clock className="h-5 w-5 text-orange-600" />
          <h2 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">Business Hours</h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{STORE_INFO.hours}</p>
        </div>
      </div>
    </div>
  );
}
