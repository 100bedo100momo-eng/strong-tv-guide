import type { Program } from './types';

export const NETWORK_TZ = 'Africa/Cairo';

export function toCairoDate(d: Date): Date {
  // Use Intl to get Cairo wall time as a Date for display purposes.
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: NETWORK_TZ, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).formatToParts(d);
  const get = (t: string) => Number(parts.find(p => p.type === t)?.value || 0);
  return new Date(get('year'), get('month') - 1, get('day'), get('hour') % 24, get('minute'), get('second'));
}

export function formatTime(iso: string, lang: 'ar' | 'en' = 'ar'): string {
  const d = new Date(iso);
  const cairo = toCairoDate(d);
  let h = cairo.getHours(); const m = cairo.getMinutes();
  const period = h >= 12 ? (lang === 'ar' ? 'م' : 'PM') : (lang === 'ar' ? 'ص' : 'AM');
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatRange(startIso: string, endIso: string, lang: 'ar' | 'en' = 'ar'): string {
  return `${formatTime(startIso, lang)} - ${formatTime(endIso, lang)}`;
}

export function progress(startIso: string, endIso: string, now = new Date()): number {
  const s = new Date(startIso).getTime(), e = new Date(endIso).getTime(), n = now.getTime();
  if (e <= s) return 0;
  return Math.min(1, Math.max(0, (n - s) / (e - s)));
}

export function durationLabel(startIso: string, endIso: string, lang: 'ar' | 'en' = 'ar'): string {
  const mins = Math.round((new Date(endIso).getTime() - new Date(startIso).getTime()) / 60000);
  if (mins < 60) return lang === 'ar' ? `${mins} دقيقة` : `${mins} min`;
  const h = Math.floor(mins / 60), m = mins % 60;
  if (m === 0) return lang === 'ar' ? (h === 1 ? 'ساعة' : h === 2 ? 'ساعتان' : `${h} ساعات`) : `${h}h`;
  return lang === 'ar' ? `${h} ساعة و ${m} دقيقة` : `${h}h ${m}m`;
}

export function isLive(p: Program, now = new Date()): boolean {
  return new Date(p.start_at).getTime() <= now.getTime() && now.getTime() < new Date(p.end_at).getTime();
}
export function isFinished(p: Program, now = new Date()): boolean {
  return new Date(p.end_at).getTime() <= now.getTime();
}
export function dayStartISO(dateStr: string): string {
  // dateStr YYYY-MM-DD in Cairo -> ISO UTC start of day Cairo
  // Cairo is UTC+2 (UTC+3 DST). Use Intl trick: construct via Date.UTC then adjust.
  // Simpler: treat as local and convert using offset lookup.
  const [y, m, d] = dateStr.split('-').map(Number);
  // Find UTC instant whose Cairo wall time is y-m-d 00:00
  // Iterate: guess UTC = Date.UTC(y,m-1,d) - 2h, then verify.
  let guess = Date.UTC(y, m - 1, d, 0, 0, 0);
  for (let i = 0; i < 3; i++) {
    const cairo = toCairoDate(new Date(guess));
    const diff = Date.UTC(y, m - 1, d, 0, 0, 0) - Date.UTC(cairo.getFullYear(), cairo.getMonth(), cairo.getDate(), cairo.getHours(), cairo.getMinutes(), 0);
    if (diff === 0) break;
    guess += diff;
  }
  return new Date(guess).toISOString();
}
export function addDays(dateStr: string, n: number): string {
  const d = new Date(dateStr + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
export function todayCairo(): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: NETWORK_TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
}
export function snap5(date: Date): Date {
  const d = new Date(date);
  d.setMinutes(Math.round(d.getMinutes() / 5) * 5, 0, 0);
  return d;
}
