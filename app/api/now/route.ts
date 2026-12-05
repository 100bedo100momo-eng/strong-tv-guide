import { NextResponse } from 'next/server';
import { seedChannels, seedPrograms } from '@/lib/seed';
import { getNowAndNext } from '@/lib/schedule';
import { getServerSupabaseAnon } from '@/lib/supabaseServer';
import type { Channel, Program } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  const sb = getServerSupabaseAnon();
  let channels: Channel[] = [];
  let programs: Program[] = [];

  if (sb) {
    const [{ data: chData }, { data: prData }] = await Promise.all([
      sb.from('channels').select('*').eq('is_active', true).order('number', { ascending: true }),
      sb.from('programs').select('*').eq('status', 'published'),
    ]);
    if (chData?.length) channels = chData as Channel[];
    if (prData) programs = prData as Program[];
  }
  if (!channels.length) {
    channels = seedChannels();
    programs = seedPrograms();
  }

  const now = new Date();
  const rows = channels.map(ch => {
    const list = programs.filter(p => p.channel_id === ch.id || p.channel_number === ch.number);
    const { now: cur, next } = getNowAndNext(list, now);
    return { channel: ch, now: cur, next };
  });
  return NextResponse.json({ at: now.toISOString(), rows }, { headers: { 'Cache-Control': 'public, max-age=15, stale-while-revalidate=30' } });
}
