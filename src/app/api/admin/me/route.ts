import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabase/server';
import { getAuthenticatedAdmin } from '@/lib/admin-auth';

export async function GET() {
  try {
    const supabase = await createServerSupabase();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ authenticated: false, isAdmin: false }, { status: 401 });
    }

    const admin = await getAuthenticatedAdmin();
    return NextResponse.json({
      authenticated: true,
      isAdmin: Boolean(admin),
      userId: user.id,
      email: user.email,
    });
  } catch {
    return NextResponse.json({ authenticated: false, isAdmin: false }, { status: 500 });
  }
}
