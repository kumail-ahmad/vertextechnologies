import { NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/admin-auth';
import { createAdminSupabase } from '@/lib/supabase/server';
import { SEED_CATEGORIES, SEED_PRODUCTS } from '@/lib/seed-data';

export async function POST() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = createAdminSupabase();

    // Upsert categories by slug
    for (const cat of SEED_CATEGORIES) {
      await supabase.from('categories').upsert(
        {
          name: cat.name,
          slug: cat.slug,
          description: cat.description,
          sort_order: cat.sort_order,
          is_active: cat.is_active,
        },
        { onConflict: 'slug' }
      );
    }

    const { data: dbCategories } = await supabase
      .from('categories')
      .select('id, slug');

    const slugToId = new Map((dbCategories || []).map((c) => [c.slug, c.id]));

    for (const prod of SEED_PRODUCTS) {
      const catId = slugToId.get(prod.category_slug || '');
      if (!catId) continue;

      await supabase.from('products').upsert(
        {
          name: prod.name,
          slug: prod.slug,
          sku: prod.sku,
          brand: prod.brand,
          category_id: catId,
          description: prod.description,
          specs: prod.specs,
          price_inr: prod.price_inr,
          compare_at_price_inr: prod.compare_at_price_inr,
          stock: prod.stock,
          low_stock_threshold: prod.low_stock_threshold,
          image_url: prod.image_url,
          is_active: prod.is_active,
          is_featured: prod.is_featured,
        },
        { onConflict: 'slug' }
      );
    }

    return NextResponse.json({
      seeded: true,
      categories: SEED_CATEGORIES.length,
      products: SEED_PRODUCTS.length,
    });
  } catch (err) {
    console.error('seed error:', err);
    return NextResponse.json({ error: 'Seeding failed.' }, { status: 500 });
  }
}
