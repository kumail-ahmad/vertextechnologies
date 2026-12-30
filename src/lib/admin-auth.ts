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

    const adminSupabase = createAdminSupabase();
    const { data: adminRow } = await adminSupabase
      .from('admin_users')
      .select('user_id, email')
      .eq('user_id', user.id)
      .single();

    if (!adminRow) return null;

    return { userId: adminRow.user_id, email: adminRow.email };
  } catch {
    return null;
  }
}
