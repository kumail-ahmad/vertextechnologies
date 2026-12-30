import { NextRequest, NextResponse } from 'next/server';
import { getAuthenticatedAdmin } from '@/lib/admin-auth';
import { createAdminSupabase } from '@/lib/supabase/server';

export async function POST(req: NextRequest) {
  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const supabase = createAdminSupabase();

    const { data, error } = await supabase
      .from('products')
      .insert({
        name: body.name,
        slug: body.slug,
        sku: body.sku,
        brand: body.brand || null,
        category_id: body.category_id,
        description: body.description || '',
        specs: body.specs || null,
        price_inr: Number(body.price_inr),
        compare_at_price_inr: body.compare_at_price_inr
          ? Number(body.compare_at_price_inr)
          : null,
        stock: Number(body.stock ?? 0),
        low_stock_threshold: Number(body.low_stock_threshold ?? 5),
        image_url: body.image_url || null,
        is_active: body.is_active ?? true,
        is_featured: body.is_featured ?? false,
      })
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ product: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
  }
}
