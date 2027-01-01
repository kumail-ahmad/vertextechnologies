import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Box,
  Cpu,
  FileText,
  HardDrive,
  Headphones,
  Layers,
  Radio,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';
import { getCategories, getProducts } from '@/lib/catalog';
import { COMING_SOON_BRANDS, STORE_INFO } from '@/lib/constants';
import { HomeShowcaseClient } from '@/components/HomeShowcaseClient';

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'project-boards': Cpu,
  'sensors-and-modules': Radio,
  components: Layers,
  tools: Wrench,
  computer: HardDrive,
  accessories: Headphones,
  '3d-printers-and-filaments': Box,
};

const CATEGORY_THUMBS: Record<string, string> = {
  'project-boards': '/images/products/project-boards.jpg',
  'sensors-and-modules': '/images/products/sensors-modules.jpg',
  components: '/images/products/components.jpg',
  tools: '/images/products/tools.jpg',
  computer: '/images/products/computer.jpg',
  accessories: '/images/products/accessories.jpg',
  '3d-printers-and-filaments': '/images/products/3d-printers.jpg',
};

export default async function HomePage() {
  const [categories, allProducts] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-zinc-200 bg-stone-50 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-18 lg:px-8 lg:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700 dark:border-orange-900/60 dark:bg-orange-950/60 dark:text-orange-300">
                <Zap className="h-3.5 w-3.5" />
                {STORE_INFO.shortAddress}
              </span>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-zinc-900 sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08] dark:text-white">
                Built for Makers, Engineers &amp; PC Builders.
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg dark:text-zinc-300">
                Arduino, ESP32, Raspberry Pi, sensors, soldering tools, 3D printers, SSDs, and RAM — stocked in Barbar Shah, Srinagar with transparent INR &amp; USD reference pricing.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/shop"
                  className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-all hover:bg-orange-700 active:scale-[0.98]"
                >
                  Shop Catalogue
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/shop?category=computer"
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-6 py-3.5 text-sm font-bold text-zinc-800 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
                >
                  Computer Parts
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-semibold text-zinc-500 dark:text-zinc-400">
                <span className="flex items-center gap-1.5">
                  <Truck className="h-4 w-4 text-orange-600" />
                  Shipping Across India
                </span>
                <span className="flex items-center gap-1.5">
                  <FileText className="h-4 w-4 text-orange-600" />
                  Itemized Order Invoices
                </span>
              </div>
            </div>

            {/* Hero Visual Mosaic */}
            <div className="lg:col-span-6">
              <div className="grid grid-cols-2 gap-3.5">
                <Link
                  href="/shop?category=project-boards"
                  className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-2 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-xl">
                    <img
                      src="/images/products/project-boards.jpg"
                      alt="Arduino and ESP32 Project Boards"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2 px-1 text-xs font-bold text-zinc-900 dark:text-white">
                    Project Boards →
                  </p>
                </Link>
                <Link
                  href="/shop?category=computer"
                  className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-2 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-xl">
                    <img
                      src="/images/products/computer.jpg"
                      alt="Computer Hardware, SSD, RAM, Keyboards"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2 px-1 text-xs font-bold text-zinc-900 dark:text-white">
                    Computer Hardware →
                  </p>
                </Link>
                <Link
                  href="/shop?category=tools"
                  className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-2 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-xl">
                    <img
                      src="/images/products/tools.jpg"
                      alt="Soldering Irons and Multimeters"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2 px-1 text-xs font-bold text-zinc-900 dark:text-white">
                    Bench Tools →
                  </p>
                </Link>
                <Link
                  href="/shop?category=accessories"
                  className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-2 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900"
                >
                  <div className="aspect-[4/3] overflow-hidden rounded-xl">
                    <img
                      src="/images/products/accessories.jpg"
                      alt="Routers, Power Banks and USB Drives"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-2 px-1 text-xs font-bold text-zinc-900 dark:text-white">
                    Accessories →
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Category Tiles */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 sm:text-2xl dark:text-white">
              Shop by Category
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
              Seven core departments stocked for electronics builds, 3D printing, and PC upgrades.
            </p>
          </div>
          <Link
            href="/shop"
            className="hidden items-center gap-1 text-sm font-bold text-orange-600 hover:text-orange-700 sm:inline-flex"
          >
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7">
          {categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.slug] || Cpu;
            const thumb = CATEGORY_THUMBS[cat.slug];
            return (
              <Link
                key={cat.id}
                href={`/shop?category=${cat.slug}`}
                className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white transition-all duration-200 hover:-translate-y-1 hover:border-orange-600 hover:shadow-md dark:border-zinc-800 dark:bg-zinc-900/60 dark:hover:border-orange-500"
              >
                {thumb && (
                  <div className="aspect-[16/10] w-full overflow-hidden border-b border-zinc-100 bg-stone-50 dark:border-zinc-800">
                    <img
                      src={thumb}
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="p-3.5">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-orange-600" />
                    <h3 className="text-sm font-bold text-zinc-900 dark:text-white">
                      {cat.name}
                    </h3>
                  </div>
                  <p className="mt-1 line-clamp-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                    {cat.description}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Interactive Category Tabs + Product Grid */}
      <HomeShowcaseClient categories={categories} products={allProducts} />

      {/* Brands Coming Soon (Text Names Only, No Authorised Dealer Claim) */}
      <section className="border-t border-zinc-200 bg-stone-50 dark:border-zinc-800 dark:bg-zinc-900/30">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-orange-600 dark:text-orange-400">
              Expanding Catalogue
            </span>
            <h2 className="mt-1.5 text-xl font-extrabold text-zinc-900 sm:text-2xl dark:text-white">
              Brands Coming Soon
            </h2>
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              Upcoming hardware and component lines we are working to stock at {STORE_INFO.shortAddress}.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {COMING_SOON_BRANDS.map((brandName) => (
              <div
                key={brandName}
                className="flex items-center justify-center rounded-xl border border-zinc-200 bg-white px-4 py-3.5 text-sm font-bold tracking-wide text-zinc-700 transition-colors hover:border-orange-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                {brandName}
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
