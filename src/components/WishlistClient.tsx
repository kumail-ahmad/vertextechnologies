'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { ArrowRight, Heart } from 'lucide-react';
import { Product } from '@/lib/types';
import { useWishlist } from './providers/WishlistProvider';
import { ProductCard } from './ProductCard';

export function WishlistClient({ allProducts }: { allProducts: Product[] }) {
  const { savedIds } = useWishlist();

  const savedProducts = useMemo(
    () => allProducts.filter((p) => savedIds.includes(p.id)),
    [allProducts, savedIds]
  );

  if (savedProducts.length === 0) {
    return (
      <div className="mx-auto flex max-w-2xl flex-col items-center justify-center px-4 py-20 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-50 text-orange-600 dark:bg-orange-950/50">
          <Heart className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-white">
          Your wishlist is empty
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Tap the heart icon on any product to save it here for later.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-700"
        >
          Explore Catalogue <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between border-b border-zinc-200 pb-5 dark:border-zinc-800">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl dark:text-white">
            Saved Wishlist
          </h1>
          <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
            {savedProducts.length} saved {savedProducts.length === 1 ? 'item' : 'items'}
          </p>
        </div>
        <Link
          href="/shop"
          className="text-sm font-semibold text-orange-600 hover:text-orange-700"
        >
          Browse More →
        </Link>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {savedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
