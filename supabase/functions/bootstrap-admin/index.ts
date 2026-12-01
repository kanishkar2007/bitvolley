import { createClient } from 'npm:@supabase/supabase-js@2';
import { corsHeaders } from 'jsr:@supabase/supabase-js@2/cors';

const toAuthEmail = (username: string) => {
  const clean = username.trim().toLowerCase();
  return clean.includes('@') ? clean : `${clean}@bitvolley.app`;
};

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // Only allow bootstrapping when ZERO admin accounts exist in the database
    const { count, error: countErr } = await adminClient
      .from('profiles')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'admin');

    if (countErr) {
      return jsonResponse({ error: countErr.message }, 500);
    }

    if ((count ?? 0) > 0) {
      return jsonResponse(
        { error: 'Master Admin already exists. Only logged-in Admins can create additional accounts.' },
        403
      );
    }

    const { full_name, username, password_plain, phone } = await req.json();
    const cleanUsername = String(username || '').trim().toLowerCase();
    const cleanPassword = String(password_plain || '').trim();
    const cleanName = String(full_name || '').trim();

    if (!cleanUsername || !cleanPassword || !cleanName) {
      return jsonResponse({ error: 'Name, username, and password are required.' }, 400);
    }

    const email = toAuthEmail(cleanUsername);
    const { data: createdAuth, error: createAuthErr } = await adminClient.auth.admin.createUser({
      email,
      password: cleanPassword,
      email_confirm: true,
      app_metadata: { role: 'admin' },
      user_metadata: { username: cleanUsername, full_name: cleanName },
    });

    if (createAuthErr || !createdAuth.user) {
      return jsonResponse({ error: createAuthErr?.message || 'Could not create admin auth account' }, 400);
    }

    const newAdminProfile = {
      id: createdAuth.user.id,
      username: cleanUsername,
      password_plain: cleanPassword,
      full_name: cleanName,
      role: 'admin',
      jersey_number: 0,
      position: 'Coach',
      phone: phone ? String(phone).trim() : '',
      is_active: true,
    };

    const { data: insertedProfile, error: profileErr } = await adminClient
      .from('profiles')
      .insert([newAdminProfile])
      .select()
      .single();

    if (profileErr) {
      await adminClient.auth.admin.deleteUser(createdAuth.user.id);
      return jsonResponse({ error: profileErr.message }, 400);
    }

    return jsonResponse({ profile: insertedProfile }, 200);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return jsonResponse({ error: message }, 500);
  }
});
