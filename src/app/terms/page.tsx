import React from 'react';
import { STORE_INFO } from '@/lib/constants';

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
        Legal
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
        Terms &amp; Conditions
      </h1>
      <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
        Effective Date: December 30, 2026 • {STORE_INFO.name} ({STORE_INFO.shortAddress})
      </p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            1. Acceptance of Terms
          </h2>
          <p className="mt-2">
            By accessing or purchasing from {STORE_INFO.name} (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;), located at {STORE_INFO.address}, you agree to be bound by these Terms &amp; Conditions and our Privacy, Shipping, and Refund policies.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            2. Scope of Business (Products Only)
          </h2>
          <p className="mt-2">
            {STORE_INFO.name} operates exclusively as a retail and online supplier of physical electronic components, microcontroller boards, sensors, tools, computer hardware, and accessories. We do not provide repair, assembly, or installation services through this website.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            3. Pricing, Taxes &amp; Dual-Currency Display
          </h2>
          <p className="mt-2">
            All product prices are anchored in Indian Rupees (INR) and include applicable GST unless stated otherwise. The USD ($) toggle is provided as an approximate reference for convenience; all Razorpay transactions are settled in INR at the authoritative server-side database price at the time of checkout.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            4. Order Acceptance &amp; Stock Reservation
          </h2>
          <p className="mt-2">
            Placing an item in your cart does not reserve inventory. An order is confirmed and stock is deducted only after Razorpay payment verification succeeds. In the rare event of a stock discrepancy, we will notify you and issue a full refund to your original payment method.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            5. Manufacturer Warranty &amp; ESD Responsibility
          </h2>
          <p className="mt-2">
            Branded computer hardware (such as monitors, SSDs, RAM, routers, and peripherals) carries the respective manufacturer&apos;s warranty as per their Indian warranty terms. We do not claim to be an authorised dealer for any brand unless explicitly stated. Open-frame development boards, ICs, MOSFETs, and sensors must be handled with proper ESD precautions and correct voltage limits; damage caused by reverse polarity, over-voltage, short circuits, or soldering is not covered.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            6. Governing Law &amp; Jurisdiction
          </h2>
          <p className="mt-2">
            These terms are governed by the laws of India. Any disputes arising from orders or use of this website shall be subject to the exclusive jurisdiction of the courts in Srinagar, Jammu &amp; Kashmir.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            7. Contact &amp; Grievance Officer
          </h2>
          <p className="mt-2">
            {STORE_INFO.name}, {STORE_INFO.address}
            <br />
            Phone: {STORE_INFO.phone} • Email: {STORE_INFO.email} • Grievance: {STORE_INFO.grievanceEmail}
          </p>
        </section>
      </div>
    </div>
  );
}
