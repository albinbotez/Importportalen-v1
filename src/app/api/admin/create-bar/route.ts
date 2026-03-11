import { createClient } from '@/lib/supabase/server';
import { createClient as createAdminClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  // Verify the requester is a superadmin
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: 'Ikke autentisert' }, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'superadmin') {
    return NextResponse.json({ error: 'Ikke autorisert' }, { status: 403 });
  }

  const { name, orgNumber, contactPerson, email, password } = await request.json();

  // Use service role key to create user
  const adminSupabase = createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  // Create the bar
  const { data: bar, error: barError } = await adminSupabase
    .from('bars')
    .insert({
      name,
      org_number: orgNumber,
      contact_person: contactPerson,
      email,
      is_active: true,
    })
    .select()
    .single();

  if (barError) {
    return NextResponse.json({ error: barError.message }, { status: 400 });
  }

  // Create the auth user
  const { data: authUser, error: authError } = await adminSupabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
  });

  if (authError) {
    // Rollback bar creation
    await adminSupabase.from('bars').delete().eq('id', bar.id);
    return NextResponse.json({ error: authError.message }, { status: 400 });
  }

  // Create profile linking user to bar
  const { error: profileError } = await adminSupabase.from('profiles').insert({
    id: authUser.user.id,
    email,
    role: 'baradmin',
    bar_id: bar.id,
    full_name: contactPerson,
  });

  if (profileError) {
    await adminSupabase.from('bars').delete().eq('id', bar.id);
    await adminSupabase.auth.admin.deleteUser(authUser.user.id);
    return NextResponse.json({ error: profileError.message }, { status: 400 });
  }

  return NextResponse.json({ success: true, barId: bar.id });
}
