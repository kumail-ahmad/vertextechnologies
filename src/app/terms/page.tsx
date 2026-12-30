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
            By accessing or purchasing from {STORE_INFO.name} (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;), located at {STORE_INFO.address}, you agree to these Terms &amp; Conditions and our Privacy, Shipping, and Cancellations &amp; Refunds policies.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            2. Products Only &amp; Transparent Invoicing
          </h2>
          <p className="mt-2">
            {STORE_INFO.name} supplies physical electronic components, microcontroller boards, sensors, tools, 3D printers, computer hardware, and accessories. Every completed purchase automatically generates a full itemized tax invoice listing each product, SKU, quantity, unit price, shipping, taxes, and billing/shipping addresses — suitable for individual, educational, institutional, and nonprofit/charity grant accounting.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            3. Pricing, Taxes &amp; Currency Settlement
          </h2>
          <p className="mt-2">
            All prices are transparent with no hidden fees. Product prices are anchored in Indian Rupees (INR) and include applicable taxes. The USD ($) view is provided for convenience; all Razorpay transactions settle in INR at the exact server-verified price. Separate US and international billing addresses are supported at checkout.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            4. Order Confirmation &amp; Availability
          </h2>
          <p className="mt-2">
            Orders are confirmed and stock is reserved upon payment verification. If an item is unexpectedly unavailable after payment, we will notify you promptly and issue a full 100% refund to your original payment method.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            5. Manufacturer Warranty &amp; Brand Independence
          </h2>
          <p className="mt-2">
            Branded hardware carries the respective manufacturer&apos;s warranty as per their terms. {STORE_INFO.name} operates as an independent hardware retailer and does not claim to be an authorised dealer for any third-party brand unless explicitly stated.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            6. Governing Law &amp; Contact
          </h2>
          <p className="mt-2">
            These terms are governed by the laws of India, with jurisdiction in Srinagar, Jammu &amp; Kashmir.
            <br />
            {STORE_INFO.name}, {STORE_INFO.address}
            <br />
            Phone: {STORE_INFO.phone} • Email: {STORE_INFO.email}
          </p>
        </section>
      </div>
    </div>
  );
}
