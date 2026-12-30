import React from 'react';
import { getCategories, getProducts } from '@/lib/catalog';
import { ShopClient } from '@/components/ShopClient';


interface ShopPageProps {
  searchParams: Promise<{ category?: string; q?: string }>;
}

export default async function ShopPage({ searchParams }: ShopPageProps) {
  const params = await searchParams;
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return (
    <ShopClient
      initialProducts={products}
      categories={categories}
      initialCategory={params.category || 'all'}
      initialQuery={params.q || ''}
    />
  );
}
