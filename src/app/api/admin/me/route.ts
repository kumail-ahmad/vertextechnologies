import { NextResponse } from 'next/server';
import { createServerSupabase, createAdminSupabase } from '@/lib/supabase/server';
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
    if (admin) {
      return NextResponse.json({
        authenticated: true,
        isAdmin: true,
        userId: user.id,
        email: user.email,
      });
    }

    // Collect diagnostics if not recognized as admin
    let serviceErr: string | null = null;
    let rlsErr: string | null = null;

    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      const { error } = await createAdminSupabase()
        .from('admin_users')
        .select('user_id')
        .eq('user_id', user.id)
        .maybeSingle();
      if (error) serviceErr = error.message;
    }

    const { error: userErr } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();
    if (userErr) rlsErr = userErr.message;

    return NextResponse.json({
      authenticated: true,
      isAdmin: false,
      userId: user.id,
      email: user.email,
      hasServiceKey: Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY),
      serviceErr,
      rlsErr,
    });
  } catch (err) {
    return NextResponse.json(
      { authenticated: false, isAdmin: false, error: err instanceof Error ? err.message : 'Unknown' },
      { status: 500 }
    );
  }
}
