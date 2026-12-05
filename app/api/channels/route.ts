import { NextResponse } from 'next/server';
import { seedChannels } from '@/lib/seed';
import { getServerSupabaseAnon } from '@/lib/supabaseServer';

export const dynamic = 'force-dynamic';

export async function GET() {
  const sb = getServerSupabaseAnon();
  if (sb) {
    const { data } = await sb.from('channels').select('*').eq('is_active', true).order('number', { ascending: true });
    if (data && data.length > 0) {
      return NextResponse.json({ count: data.length, channels: data }, { headers: { 'Cache-Control': 'public, max-age=30, stale-while-revalidate=60' } });
    }
  }
  const channels = seedChannels();
  return NextResponse.json({ count: channels.length, channels }, { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=120' } });
}
