'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Category, Product } from '@/lib/types';
import { ProductCard } from './ProductCard';

interface HomeShowcaseClientProps {
  categories: Category[];
  products: Product[];
}

export function HomeShowcaseClient({ categories, products }: HomeShowcaseClientProps) {
  const [activeTab, setActiveTab] = useState<string>('featured');

  const visibleProducts = useMemo(() => {
    if (activeTab === 'featured') {
      return products.filter((p) => p.is_featured).slice(0, 8);
    }
    return products.filter((p) => p.category_slug === activeTab).slice(0, 8);
  }, [activeTab, products]);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-orange-600">
            Interactive Catalogue
          </span>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
            Explore Hardware &amp; Parts
          </h2>
        </div>

        <Link
          href={activeTab === 'featured' ? '/shop' : `/shop?category=${activeTab}`}
          className="inline-flex items-center gap-1 text-sm font-bold text-orange-600 hover:text-orange-700"
        >
          View all in {activeTab === 'featured' ? 'shop' : activeTab.replace(/-/g, ' ')}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Interactive Category Tabs */}
      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('featured')}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all ${
            activeTab === 'featured'
              ? 'bg-zinc-900 text-white dark:bg-orange-600'
              : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
          }`}
        >
          Featured Picks
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveTab(cat.slug)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all ${
              activeTab === cat.slug
                ? 'bg-zinc-900 text-white dark:bg-orange-600'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {visibleProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
