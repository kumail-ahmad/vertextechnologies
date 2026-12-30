import React from 'react';
import { STORE_INFO } from '@/lib/constants';

export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
        Store Policy
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
        Cancellations &amp; Refunds Policy
      </h1>
      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
        {STORE_INFO.name} • {STORE_INFO.shortAddress}
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            1. Order Cancellation Policy
          </h2>
          <p className="mt-2">
            Orders can be cancelled before dispatch (typically within 2 hours of placing the order or before 3:00 PM IST on business days) by emailing {STORE_INFO.email} or calling {STORE_INFO.phone} with your order number. Once an order has been packed and handed over to the courier, it cannot be cancelled.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            2. 7-Day Dead-on-Arrival (DOA) Replacement &amp; Returns
          </h2>
          <p className="mt-2">
            If you receive a damaged, incorrect, or defective product, please contact us at {STORE_INFO.email} or {STORE_INFO.phone} within 7 days of delivery with your order number and a clear unboxing video/photos.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            3. Conditions for Return
          </h2>
          <p className="mt-2">
            Returned items must be unused, un-soldered, and in their original anti-static/retail packaging with all accessories and manuals intact. Products showing burn marks, bent pins from improper insertion, or solder residue are not eligible for return or refund.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            4. Refund Processing Timeline
          </h2>
          <p className="mt-2">
            For approved cancellations or returned items that pass inspection at our Sonwar, Srinagar store, refunds are initiated back to your original Razorpay payment method within 5–7 business days.
          </p>
        </section>
      </div>
    </div>
  );
}
