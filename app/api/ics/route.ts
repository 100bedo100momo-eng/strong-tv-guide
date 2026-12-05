import { NextResponse } from 'next/server';
import { seedChannels, seedPrograms } from '@/lib/seed';

export const dynamic = 'force-dynamic';

function esc(s: string) { return s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n'); }
function fmt(iso: string) { return new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }

export async function GET(req: Request) {
  const url = new URL(req.url);
  const channelParam = url.searchParams.get('channel');
  const channels = seedChannels();
  let programs = seedPrograms();
  let title = 'Strong TV Guide';
  if (channelParam) {
    const ch = channels.find(c => c.number === Number(channelParam));
    if (ch) { programs = programs.filter(p => p.channel_id === ch.id); title = ch.name_en; }
  }
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Strong TV Guide//EN', `X-WR-CALNAME:${esc(title)}`,
    ...programs.map(p => [
      'BEGIN:VEVENT',
      `UID:${p.id}@strong.tv`,
      `DTSTAMP:${fmt(new Date().toISOString())}`,
      `DTSTART:${fmt(p.start_at)}`,
      `DTEND:${fmt(p.end_at)}`,
      `SUMMARY:${esc(p.title_en)}`,
      `DESCRIPTION:${esc(p.description || '')}`,
      'END:VEVENT',
    ].join('\r\n')),
    'END:VCALENDAR',
  ];
  return new NextResponse(lines.join('\r\n'), { headers: { 'Content-Type': 'text/calendar; charset=utf-8', 'Cache-Control': 'public, max-age=300' } });
}
