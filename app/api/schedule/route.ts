import { NextResponse } from 'next/server';
import { seedChannels, seedPrograms } from '@/lib/seed';
import { sortPrograms } from '@/lib/schedule';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const channelParam = url.searchParams.get('channel');
  const dateParam = url.searchParams.get('date');
  const channels = seedChannels();
  let programs = seedPrograms();
  if (channelParam) {
    const n = Number(channelParam);
    const ch = channels.find(c => c.number === n);
    if (ch) programs = programs.filter(p => p.channel_id === ch.id);
  }
  if (dateParam) programs = programs.filter(p => p.start_at.slice(0, 10) === dateParam);
  return NextResponse.json({ count: programs.length, programs: sortPrograms(programs) }, { headers: { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=60' } });
}
