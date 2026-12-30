import { createServerSupabase, createAdminSupabase, isSupabaseConfigured } from './supabase/server';

export async function getAuthenticatedAdmin(): Promise<{
  userId: string;
  email: string;
} | null> {
  if (!isSupabaseConfigured()) return null;

  try {
    const supabase = await createServerSupabase();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) return null;

    // 1. Try service_role client if configured
    if (process.env.SUPABASE_SERVICE_ROLE_KEY) {
      try {
        const adminSupabase = createAdminSupabase();
        const { data: adminRow } = await adminSupabase
          .from('admin_users')
          .select('user_id, email')
          .eq('user_id', user.id)
          .maybeSingle();

        if (adminRow) {
          return { userId: adminRow.user_id, email: adminRow.email };
        }
      } catch {
        // Fall through to RLS-scoped client
      }
    }

    // 2. Fallback to RLS-scoped user client ("Admins read admin_users" policy)
    const { data: userAdminRow } = await supabase
      .from('admin_users')
      .select('user_id, email')
      .eq('user_id', user.id)
      .maybeSingle();

    if (userAdminRow) {
      return { userId: userAdminRow.user_id, email: userAdminRow.email };
    }

    return null;
  } catch {
    return null;
  }
}
