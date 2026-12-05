import { NextResponse } from 'next/server';
import { seedChannels } from '@/lib/seed';

export const dynamic = 'force-dynamic';

export async function GET() {
  const channels = seedChannels();
  return NextResponse.json({ count: channels.length, channels }, { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=120' } });
}
