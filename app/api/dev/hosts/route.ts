import { NextResponse } from 'next/server';
import { getServerSupabaseAdmin } from '@/lib/supabaseServer';
import { normalizeDigits } from '@/lib/quickadd';

export const dynamic = 'force-dynamic';

async function verifySuperAdmin(req: Request) {
  const admin = getServerSupabaseAdmin();
  if (!admin) return { admin: null, caller: null, error: 'not-configured' };
  const authHeader = req.headers.get('authorization') || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
  if (!token) return { admin, caller: null, error: 'unauthorized' };

  const { data: userData, error: userErr } = await admin.auth.getUser(token);
  if (userErr || !userData?.user) return { admin, caller: null, error: 'unauthorized' };

  const { data: profile } = await admin
    .from('host_profiles')
    .select('user_id, dev_number, role, is_active')
    .eq('user_id', userData.user.id)
    .maybeSingle();

  if (!profile || !profile.is_active || profile.role !== 'super_admin') {
    return { admin, caller: null, error: 'forbidden' };
  }
  return { admin, caller: profile, error: null };
}

export async function POST(req: Request) {
  const { admin, caller, error } = await verifySuperAdmin(req);
  if (!admin || !caller) {
    return NextResponse.json({ ok: false, error }, { status: error === 'forbidden' ? 403 : 401 });
  }

  const body = await req.json();
  const devNumber = normalizeDigits(String(body?.devNumber || '')).trim();
  const password = String(body?.password || '');
  const name = String(body?.name || '').trim();
  const assigned: number[] = Array.isArray(body?.assignedChannels)
    ? body.assignedChannels.map((n: unknown) => Number(n)).filter((n: number) => n >= 1 && n <= 44)
    : [];

  if (!devNumber || password.length < 6 || !name) {
    return NextResponse.json({ ok: false, error: 'invalid-input' }, { status: 400 });
  }

  const internalEmail = `dev-${devNumber}@strong.internal`;
  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email: internalEmail,
    password,
    email_confirm: true,
  });
  if (createErr || !created?.user) {
    return NextResponse.json({ ok: false, error: createErr?.message || 'create-failed' }, { status: 400 });
  }

  const row = {
    user_id: created.user.id,
    dev_number: devNumber,
    name,
    email: internalEmail,
    role: 'host' as const,
    assigned_channels: assigned,
    is_active: true,
  };

  const { data: inserted, error: insErr } = await admin
    .from('host_profiles')
    .insert(row)
    .select('user_id, dev_number, name, email, role, assigned_channels, is_active')
    .single();

  if (insErr) {
    await admin.auth.admin.deleteUser(created.user.id);
    return NextResponse.json({ ok: false, error: insErr.message }, { status: 400 });
  }

  await admin.from('audit_log').insert({
    actor: caller.user_id,
    actor_email: `dev#${caller.dev_number}`,
    action: 'create-host',
    entity: 'host',
    entity_id: devNumber,
    after_data: { dev_number: devNumber, assigned_channels: assigned },
  });

  return NextResponse.json({ ok: true, host: inserted });
}

export async function PATCH(req: Request) {
  const { admin, caller, error } = await verifySuperAdmin(req);
  if (!admin || !caller) {
    return NextResponse.json({ ok: false, error }, { status: error === 'forbidden' ? 403 : 401 });
  }

  const body = await req.json();
  const userId = String(body?.userId || '');
  if (!userId) return NextResponse.json({ ok: false, error: 'missing-user' }, { status: 400 });

  if (typeof body?.newPassword === 'string' && body.newPassword.length >= 6) {
    const { error: pwErr } = await admin.auth.admin.updateUserById(userId, { password: body.newPassword });
    if (pwErr) return NextResponse.json({ ok: false, error: pwErr.message }, { status: 400 });
  }

  const patch: Record<string, unknown> = {};
  if (typeof body?.isActive === 'boolean') patch.is_active = body.isActive;
  if (Array.isArray(body?.assignedChannels)) {
    patch.assigned_channels = body.assignedChannels.map((n: unknown) => Number(n)).filter((n: number) => n >= 1 && n <= 44);
  }

  if (Object.keys(patch).length > 0) {
    const { error: upErr } = await admin.from('host_profiles').update(patch).eq('user_id', userId);
    if (upErr) return NextResponse.json({ ok: false, error: upErr.message }, { status: 400 });
  }

  await admin.from('audit_log').insert({
    actor: caller.user_id,
    actor_email: `dev#${caller.dev_number}`,
    action: 'update-host',
    entity: 'host',
    entity_id: userId,
    after_data: { ...patch, password_changed: Boolean(body?.newPassword) },
  });

  return NextResponse.json({ ok: true });
}
