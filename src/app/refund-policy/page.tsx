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
            Orders may be cancelled at any time before dispatch by emailing {STORE_INFO.email} or calling {STORE_INFO.phone} with your order number. Full 100% refunds are issued with zero cancellation or restocking fees.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            2. 14-Day Return, Replacement &amp; DOA Policy
          </h2>
          <p className="mt-2">
            Unopened items in original packaging, as well as any item received damaged, incorrect, or defective on arrival (DOA), may be returned or replaced within 14 days of delivery. Contact {STORE_INFO.email} or {STORE_INFO.phone} with your itemized invoice or order number.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            3. Condition Guidelines
          </h2>
          <p className="mt-2">
            For standard non-defective returns, items must be unused and un-soldered in their original packaging. Defective or damaged-in-transit items are replaced or refunded in full regardless of packaging condition.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            4. Refund Processing &amp; Documentation
          </h2>
          <p className="mt-2">
            Approved refunds are processed back to the original payment method within 5–7 business days, with zero hidden deductions. Updated itemized credit/refund documentation is available upon request for personal, educational, or nonprofit/charity accounting.
          </p>
        </section>
      </div>
    </div>
  );
}
