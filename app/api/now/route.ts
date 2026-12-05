import { NextResponse } from 'next/server';
import { seedChannels, seedPrograms } from '@/lib/seed';
import { getNowAndNext } from '@/lib/schedule';

export const dynamic = 'force-dynamic';

export async function GET() {
  const channels = seedChannels();
  const programs = seedPrograms();
  const now = new Date();
  const rows = channels.map(ch => {
    const list = programs.filter(p => p.channel_id === ch.id);
    const { now: cur, next } = getNowAndNext(list, now);
    return { channel: ch, now: cur, next };
  });
  return NextResponse.json({ at: now.toISOString(), rows }, { headers: { 'Cache-Control': 'public, max-age=15, stale-while-revalidate=30' } });
}
