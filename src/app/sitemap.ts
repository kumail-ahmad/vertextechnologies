import type { MetadataRoute } from 'next';
import { getProducts } from '@/lib/catalog';
import { SITE_URL } from '@/lib/constants';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes = [
    '',
    '/shop',
    '/wishlist',
    '/about',
    '/contact',
    '/shipping-policy',
    '/cancellations-and-refunds',
    '/refund-policy',
    '/privacy-policy',
    '/privacy',
    '/terms-and-conditions',
    '/terms',
  ].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: now,
    changeFrequency: route === '' || route === '/shop' ? ('daily' as const) : ('monthly' as const),
    priority: route === '' ? 1 : route === '/shop' ? 0.9 : 0.6,
  }));

  const products = await getProducts();
  const productRoutes = products.map((product) => ({
    url: `${SITE_URL}/products/${product.slug}`,
    lastModified: product.created_at ? new Date(product.created_at) : now,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...productRoutes];
}
