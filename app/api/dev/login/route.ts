import { NextResponse } from 'next/server';
import { getServerSupabaseAdmin, getServerSupabaseAnon } from '@/lib/supabaseServer';
import { normalizeDigits } from '@/lib/quickadd';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const devNumber = normalizeDigits(String(body?.devNumber || '')).trim();
    const password = String(body?.password || '');

    if (!devNumber || !password) {
      return NextResponse.json({ ok: false, error: 'missing-credentials' }, { status: 400 });
    }

    const admin = getServerSupabaseAdmin();
    const anon = getServerSupabaseAnon();
    if (!admin || !anon) {
      return NextResponse.json({ ok: false, mode: 'demo' }, { status: 200 });
    }

    // Bootstrap initial Super Developer on first run if no super_admin exists yet
    const initNum = normalizeDigits(String(process.env.INITIAL_DEV_NUMBER || '')).trim();
    const initPass = String(process.env.INITIAL_DEV_PASSWORD || '');
    if (initNum && initPass) {
      const { count } = await admin
        .from('host_profiles')
        .select('user_id', { count: 'exact', head: true })
        .eq('role', 'super_admin');

      if ((count ?? 0) === 0) {
        const internalEmail = `dev-${initNum}@strong.internal`;
        const { data: created, error: createErr } = await admin.auth.admin.createUser({
          email: internalEmail,
          password: initPass,
          email_confirm: true,
        });
        let userId = created?.user?.id;
        if (createErr && !userId) {
          const { data: listed } = await admin.auth.admin.listUsers({ perPage: 200 });
          const existing = listed?.users?.find(u => u.email?.toLowerCase() === internalEmail.toLowerCase());
          if (existing) {
            userId = existing.id;
            await admin.auth.admin.updateUserById(userId, { password: initPass, email_confirm: true });
          }
        }
        if (userId) {
          await admin.from('host_profiles').upsert({
            user_id: userId,
            dev_number: initNum,
            name: 'المطور الرئيسي (Owner)',
            email: internalEmail,
            role: 'super_admin',
            assigned_channels: [],
            is_active: true,
          });
        }
      }
    }

    const { data: profile, error: profErr } = await admin
      .from('host_profiles')
      .select('user_id, dev_number, name, email, role, assigned_channels, is_active')
      .eq('dev_number', devNumber)
      .maybeSingle();

    if (profErr || !profile || !profile.is_active) {
      return NextResponse.json({ ok: false, error: 'invalid-credentials' }, { status: 401 });
    }

    const { data: authData, error: signErr } = await anon.auth.signInWithPassword({
      email: profile.email,
      password,
    });

    if (signErr || !authData.session) {
      return NextResponse.json({ ok: false, error: 'invalid-credentials' }, { status: 401 });
    }

    await admin.from('audit_log').insert({
      actor: profile.user_id,
      actor_email: `dev#${profile.dev_number}`,
      action: 'login',
      entity: 'host',
      entity_id: profile.dev_number,
      after_data: { dev_number: profile.dev_number, role: profile.role },
    });

    return NextResponse.json({
      ok: true,
      session: {
        access_token: authData.session.access_token,
        refresh_token: authData.session.refresh_token,
      },
      profile,
    });
  } catch {
    return NextResponse.json({ ok: false, error: 'server-error' }, { status: 500 });
  }
}
