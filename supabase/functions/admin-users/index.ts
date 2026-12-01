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

    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse({ error: 'Missing Authorization header' }, 401);
    }

    const token = authHeader.replace('Bearer ', '').trim();
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const {
      data: { user: caller },
      error: authError,
    } = await adminClient.auth.getUser(token);

    if (authError || !caller) {
      return jsonResponse({ error: 'Unauthorized session' }, 401);
    }

    // Verify caller is an admin via app_metadata or profiles table
    let isAdmin = caller.app_metadata?.role === 'admin';
    if (!isAdmin) {
      const { data: callerProfile } = await adminClient
        .from('profiles')
        .select('role')
        .eq('id', caller.id)
        .single();
      isAdmin = callerProfile?.role === 'admin';
    }

    if (!isAdmin) {
      return jsonResponse({ error: 'Forbidden: Admin privileges required' }, 403);
    }

    const payload = await req.json();
    const { action } = payload;

    if (action === 'create') {
      const { profile } = payload;
      const username = String(profile.username || '').trim().toLowerCase();
      const password = String(profile.password_plain || '').trim();
      const role = profile.role === 'admin' ? 'admin' : 'player';

      if (!username || !password || !profile.full_name) {
        return jsonResponse({ error: 'Username, password, and full_name are required' }, 400);
      }

      const email = toAuthEmail(username);
      const { data: createdAuth, error: createAuthErr } = await adminClient.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        app_metadata: { role },
        user_metadata: { username, full_name: String(profile.full_name).trim() },
      });

      if (createAuthErr || !createdAuth.user) {
        return jsonResponse({ error: createAuthErr?.message || 'Failed to create auth user' }, 400);
      }

      const newProfile = {
        id: createdAuth.user.id,
        username,
        password_plain: password,
        full_name: String(profile.full_name).trim(),
        role,
        jersey_number: role === 'player' ? (profile.jersey_number ?? null) : 0,
        position: role === 'admin' ? 'Coach' : profile.position || 'Outside Hitter',
        phone: profile.phone || '',
        height_cm: role === 'player' ? (profile.height_cm ?? null) : null,
        is_active: true,
      };

      const { data: insertedProfile, error: profileErr } = await adminClient
        .from('profiles')
        .insert([newProfile])
        .select()
        .single();

      if (profileErr) {
        await adminClient.auth.admin.deleteUser(createdAuth.user.id);
        return jsonResponse({ error: profileErr.message }, 400);
      }

      return jsonResponse({ profile: insertedProfile }, 200);
    }

    if (action === 'update') {
      const { id, updates } = payload;
      if (!id) {
        return jsonResponse({ error: 'Missing user id' }, 400);
      }

      const authUpdates: {
        email?: string;
        password?: string;
        app_metadata?: { role: string };
        user_metadata?: { username?: string; full_name?: string };
      } = {};

      if (updates.username) {
        authUpdates.email = toAuthEmail(String(updates.username));
      }
      if (updates.password_plain) {
        authUpdates.password = String(updates.password_plain).trim();
      }
      if (updates.role) {
        authUpdates.app_metadata = { role: updates.role === 'admin' ? 'admin' : 'player' };
      }
      if (updates.username || updates.full_name) {
        authUpdates.user_metadata = {
          ...(updates.username ? { username: String(updates.username).trim().toLowerCase() } : {}),
          ...(updates.full_name ? { full_name: String(updates.full_name).trim() } : {}),
        };
      }

      if (Object.keys(authUpdates).length > 0) {
        const { error: authUpdateErr } = await adminClient.auth.admin.updateUserById(id, authUpdates);
        if (authUpdateErr) {
          return jsonResponse({ error: authUpdateErr.message }, 400);
        }
      }

      const { data: updatedProfile, error: profileUpdateErr } = await adminClient
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();

      if (profileUpdateErr) {
        return jsonResponse({ error: profileUpdateErr.message }, 400);
      }

      return jsonResponse({ profile: updatedProfile }, 200);
    }

    if (action === 'delete') {
      const { id } = payload;
      if (!id) {
        return jsonResponse({ error: 'Missing user id' }, 400);
      }
      if (id === caller.id) {
        return jsonResponse({ error: 'You cannot delete your own active admin account' }, 400);
      }

      await adminClient.from('profiles').delete().eq('id', id);
      const { error: delAuthErr } = await adminClient.auth.admin.deleteUser(id);
      if (delAuthErr) {
        return jsonResponse({ error: delAuthErr.message }, 400);
      }

      return jsonResponse({ success: true }, 200);
    }

    return jsonResponse({ error: 'Unsupported action' }, 400);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected server error';
    return jsonResponse({ error: message }, 500);
  }
});
