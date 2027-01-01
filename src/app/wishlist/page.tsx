import React from 'react';
import type { Metadata } from 'next';
import { getProducts } from '@/lib/catalog';
import { WishlistClient } from '@/components/WishlistClient';

export const metadata: Metadata = {
  title: 'Saved Wishlist',
  description: 'View and manage your saved electronics and computer hardware items at Vertex Technologies.',
};

export default async function WishlistPage() {
  const products = await getProducts();
  return <WishlistClient allProducts={products} />;
}
