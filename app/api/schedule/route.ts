import { NextResponse } from 'next/server';
import { seedChannels, seedPrograms } from '@/lib/seed';
import { sortPrograms } from '@/lib/schedule';
import { getServerSupabaseAnon } from '@/lib/supabaseServer';
import type { Channel, Program } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const channelParam = url.searchParams.get('channel');
  const dateParam = url.searchParams.get('date');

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

  if (channelParam) {
    const n = Number(channelParam);
    const ch = channels.find(c => c.number === n);
    if (ch) programs = programs.filter(p => p.channel_id === ch.id || p.channel_number === n);
  }
  if (dateParam) programs = programs.filter(p => p.start_at.slice(0, 10) === dateParam);
  return NextResponse.json({ count: programs.length, programs: sortPrograms(programs) }, { headers: { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=60' } });
}
