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
        Effective Date: January 1, 2027 • {STORE_INFO.name} ({STORE_INFO.shortAddress})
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
            2. Products Only &amp; Itemized Invoicing
          </h2>
          <p className="mt-2">
            {STORE_INFO.name} supplies physical electronic components, microcontroller boards, sensors, tools, 3D printers, computer hardware, and accessories. We do not provide repair or installation services through this website. Every completed purchase generates an itemized invoice listing each product, SKU, quantity, unit price, shipping, and billing/shipping addresses.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            3. Pricing &amp; Currency Settlement
          </h2>
          <p className="mt-2">
            All prices are transparent with no hidden fees. Product prices are anchored in Indian Rupees (INR). The USD ($) display toggle is provided for informational reference only; all online payments settle in INR at the authoritative server-side price at checkout. Separate US and international billing addresses are supported for invoicing while physical shipping is within India.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            4. Order Confirmation &amp; Availability
          </h2>
          <p className="mt-2">
            Orders are confirmed and stock is deducted only upon successful payment verification. If an item becomes unavailable after payment due to an inventory discrepancy, we will notify you promptly and issue a full 100% refund to your original payment method.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            5. Manufacturer Warranty &amp; Brand Independence
          </h2>
          <p className="mt-2">
            Branded computer hardware and peripherals carry the respective manufacturer&apos;s warranty as per their terms. {STORE_INFO.name} operates as an independent hardware retailer and does not claim to be an authorised dealer for any third-party brand.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-zinc-900 dark:text-white">
            6. Governing Law &amp; Contact
          </h2>
          <p className="mt-2">
            These terms are governed by the laws of India, with jurisdiction in Srinagar, Jammu &amp; Kashmir.
            <br />
            {STORE_INFO.address}
            <br />
            Phone:{' '}
            <a href={STORE_INFO.phoneHref} className="font-semibold text-orange-600 hover:underline">
              {STORE_INFO.phone}
            </a>{' '}
            • Email:{' '}
            <a href={STORE_INFO.emailHref} className="font-semibold text-orange-600 hover:underline">
              {STORE_INFO.email}
            </a>
          </p>
        </section>
      </div>
    </div>
  );
}
