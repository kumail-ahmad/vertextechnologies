import React from 'react';
import { MapPin, Cpu, ShieldCheck, Package } from 'lucide-react';
import { STORE_INFO } from '@/lib/constants';

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
        About Us
      </span>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-4xl dark:text-white">
        {STORE_INFO.name}
      </h1>
      <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
        Located at {STORE_INFO.address}, {STORE_INFO.name} is a dedicated retail and online storefront for electronics components, microcontroller project boards, sensors, bench tools, computer hardware, and accessories.
      </p>
      <p className="mt-3 text-base leading-relaxed text-zinc-600 dark:text-zinc-300">
        We operate strictly as a <strong>products-only</strong> hardware store — supplying students, makers, engineers, and PC builders across Srinagar and India with reliable components at transparent prices.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
          <Cpu className="h-6 w-6 text-orange-600" />
          <h2 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">Maker &amp; IoT Stock</h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Arduino, ESP32, Raspberry Pi, STM32, sensors, and breadboard kits ready for your next prototype.
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
          <Package className="h-6 w-6 text-orange-600" />
          <h2 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">PC Parts &amp; Tools</h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            SSDs, RAM, power supplies, soldering stations, multimeters, and network crimping gear.
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800">
          <ShieldCheck className="h-6 w-6 text-orange-600" />
          <h2 className="mt-3 text-sm font-bold text-zinc-900 dark:text-white">Verified Payments</h2>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
            Secure online checkout powered by Razorpay with transparent INR and USD pricing.
          </p>
        </div>
      </div>

      <div className="mt-10 flex items-start gap-3 rounded-2xl bg-stone-100 p-6 dark:bg-zinc-900/60">
        <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
        <div className="text-sm">
          <p className="font-bold text-zinc-900 dark:text-white">Store Address</p>
          <p className="mt-1 text-zinc-600 dark:text-zinc-300">{STORE_INFO.address}</p>
          <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">{STORE_INFO.hours} • {STORE_INFO.phone}</p>
        </div>
      </div>
    </div>
  );
}
