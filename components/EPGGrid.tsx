'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { formatTime, progress, isFinished, dayStartISO, addDays, todayCairo } from '@/lib/time';
import { sortPrograms } from '@/lib/schedule';
import type { Channel, Program, CategoryKey } from '@/lib/types';

const PX_PER_MIN = 2.2; // 24h = 3168px wide
const CHANNEL_COL = 88;

function catContainerClass(key: CategoryKey | null, dark: boolean): string {
  if (!key) return 'bg-surface-container text-on-surface';
  const map: Record<CategoryKey, string> = {
    sports: 'bg-sports-container text-on-sports-container',
    movies: 'bg-movies-container text-on-movies-container',
    series: 'bg-series-container text-on-series-container',
    kids: 'bg-kids-container text-on-kids-container',
  };
  return map[key];
}
function catBarClass(key: CategoryKey | null): string {
  if (!key) return 'bg-brand-red';
  return { sports: 'bg-sports', movies: 'bg-movies', series: 'bg-series', kids: 'bg-kids' }[key];
}

export default function EPGGrid({ dateStr, categoryFilter, onSelectProgram, editMode = false, onEditProgram, onAddAt }: {
  dateStr: string; categoryFilter: CategoryKey | 'all';
  onSelectProgram: (p: Program, ch: Channel) => void;
  editMode?: boolean; onEditProgram?: (p: Program, ch: Channel) => void;
  onAddAt?: (ch: Channel, startISO: string) => void;
}) {
  const { channels, programs, lang } = useStore();
  const t = getDict(lang);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const id = setInterval(() => setNow(new Date()), 60000); return () => clearInterval(id); }, []);

  const dayStart = useMemo(() => new Date(dayStartISO(dateStr)).getTime(), [dateStr]);
  const dayEnd = dayStart + 24 * 3600 * 1000;
  const nowX = ((now.getTime() - dayStart) / 60000) * PX_PER_MIN;
  const isToday = dateStr === todayCairo();

  const visibleChannels = useMemo(() => {
    const sorted = [...channels].sort((a, b) => a.number - b.number);
    if (categoryFilter === 'all') return sorted;
    return sorted.filter(c => c.category_key === categoryFilter);
  }, [channels, categoryFilter]);

  const byChannel = useMemo(() => {
    const map = new Map<string, Program[]>();
    const numToId = new Map<number, string>();
    for (const ch of visibleChannels) {
      map.set(ch.id, []);
      numToId.set(ch.number, ch.id);
    }
    for (const p of programs) {
      const targetId = map.has(p.channel_id) ? p.channel_id : (p.channel_number ? numToId.get(p.channel_number) : undefined);
      if (!targetId) continue;
      const s = new Date(p.start_at).getTime(), e = new Date(p.end_at).getTime();
      if (e <= dayStart || s >= dayEnd) continue;
      map.get(targetId)!.push(p);
    }
    for (const [k, v] of map) map.set(k, sortPrograms(v));
    return map;
  }, [programs, visibleChannels, dayStart, dayEnd]);

  // Auto-scroll to now (today only)
  useEffect(() => {
    if (!isToday || !scrollRef.current) return;
    const el = scrollRef.current;
    el.scrollLeft = Math.max(0, nowX - el.clientWidth / 2 + CHANNEL_COL);
  }, [isToday, nowX]);

  const hourTicks = Array.from({ length: 25 }, (_, h) => h);

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden">
      <div ref={scrollRef} className="epg-scroll overflow-x-auto overflow-y-auto flex-1 relative" data-testid="epg-scroll">
        <div style={{ width: CHANNEL_COL + 24 * 60 * PX_PER_MIN }} className="relative">
          {/* Sticky time axis */}
          <div className="sticky top-0 z-20 grid bg-surface-container-low border-b border-outline-variant" style={{ gridTemplateColumns: `${CHANNEL_COL}px 1fr` }}>
            <div className="px-3 py-2.5 flex items-center justify-center border-e border-outline-variant sticky start-0 bg-surface-container-low z-30">
              <span className="font-caption text-caption-sm text-on-surface-variant">{t.channel}</span>
            </div>
            <div className="relative h-10">
              {hourTicks.map(h => (
                <span key={h} className="absolute top-2.5 font-caption text-caption-sm text-on-surface-variant tabular-nums" style={{ left: h * 60 * PX_PER_MIN }}>
                  {formatTime(new Date(dayStart + h * 3600 * 1000).toISOString(), lang)}
                </span>
              ))}
              {isToday && (
                <span className="absolute top-2.5 font-caption text-caption-sm text-primary tabular-nums font-bold" style={{ left: nowX }}>
                  {t.nowLine} {formatTime(now.toISOString(), lang)}
                </span>
              )}
            </div>
          </div>

          {/* Now line */}
          {isToday && nowX >= 0 && nowX <= 24 * 60 * PX_PER_MIN && (
            <div className="absolute top-10 bottom-0 w-0.5 bg-brand-red z-10 shadow-live-strong pointer-events-none" style={{ left: CHANNEL_COL + nowX }}>
              <div className="w-2.5 h-2.5 rounded-full bg-brand-red -translate-x-[4px] -translate-y-1" />
            </div>
          )}

          {/* Rows */}
          <div className="flex flex-col divide-y divide-outline-variant">
            {visibleChannels.map(ch => {
              const list = byChannel.get(ch.id) || [];
              return (
                <div key={ch.id} data-channel-row={ch.number} className="grid min-h-[84px]" style={{ gridTemplateColumns: `${CHANNEL_COL}px 1fr` }}>
                  <Link href={`/channel/${ch.number}`} className="bg-surface-container-low border-e border-outline-variant p-2 flex flex-col items-center justify-center gap-1 text-center sticky start-0 z-10 hover:bg-surface-container transition-colors">
                    <div className={`w-10 h-10 rounded-md font-en font-bold text-label-lg tabular-nums flex items-center justify-center ${catContainerClass(ch.category_key, true)}`}>{String(ch.number).padStart(2, '0')}</div>
                    <span className="font-caption text-caption-sm text-on-surface leading-tight" dir="ltr">{ch.name_en}</span>
                  </Link>
                  <div className="relative h-[84px] bg-surface" onClick={(e) => {
                    if (!editMode || !onAddAt) return;
                    const rect = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
                    const x = e.clientX - rect.left;
                    const mins = Math.max(0, Math.min(24 * 60, Math.round(x / PX_PER_MIN / 5) * 5));
                    onAddAt(ch, new Date(dayStart + mins * 60000).toISOString());
                  }}>
                    {/* hour gridlines */}
                    {hourTicks.map(h => <div key={h} className="absolute top-0 bottom-0 w-px bg-outline-variant/40" style={{ left: h * 60 * PX_PER_MIN }} />)}
                    {list.map(p => {
                      const s = Math.max(dayStart, new Date(p.start_at).getTime());
                      const e = Math.min(dayEnd, new Date(p.end_at).getTime());
                      const left = ((s - dayStart) / 60000) * PX_PER_MIN;
                      const width = Math.max(8, ((e - s) / 60000) * PX_PER_MIN);
                      const live = new Date(p.start_at).getTime() <= now.getTime() && now.getTime() < new Date(p.end_at).getTime();
                      const finished = isFinished(p, now);
                      const pr = progress(p.start_at, p.end_at, now);
                      const title = lang === 'ar' ? p.title_ar : p.title_en;
                      return (
                        <button
                          key={p.id}
                          onClick={(ev) => { ev.stopPropagation(); (editMode && onEditProgram ? onEditProgram(p, ch) : onSelectProgram(p, ch)); }}
                          className={`absolute top-2 bottom-2 rounded-md p-2.5 flex flex-col justify-between text-start overflow-hidden transition-duration-120 ${live ? 'bg-surface-container-high border border-brand-red/60 shadow-live' : 'bg-surface-container-high border border-outline-variant'} ${finished ? 'opacity-60' : ''}`}
                          style={{ left, width, minWidth: 44 }}
                          aria-label={`${title} ${formatTime(p.start_at, lang)}`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <p className="font-label text-label-lg text-on-surface truncate">{title}</p>
                            {live && <span className="px-2 py-0.5 rounded-full bg-live-container text-on-live-container font-caption text-caption-sm shrink-0 inline-flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-brand-red live-dot" />{t.live}</span>}
                          </div>
                          <span className="font-caption text-caption-sm text-on-surface-variant tabular-nums truncate">{formatTime(p.start_at, lang)} - {formatTime(p.end_at, lang)}</span>
                          <div className="absolute bottom-0 inset-x-0 h-1 bg-surface-container-highest">
                            <div className={`h-full ${live ? 'bg-brand-red' : catBarClass(ch.category_key)}`} style={{ width: `${pr * 100}%` }} />
                          </div>
                        </button>
                      );
                    })}
                    {list.length === 0 && (
                      <span className="absolute inset-0 flex items-center justify-center font-caption text-caption-sm text-on-surface-variant/60">{t.noSchedule}</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

export function DayPicker({ dateStr, onChange }: { dateStr: string; onChange: (d: string) => void }) {
  const { lang } = useStore();
  const t = getDict(lang);
  const today = todayCairo();
  const opts = [0, 1, 2, 3, 4, 5, 6].map(n => addDays(today, n));
  const label = (d: string) => {
    if (d === today) return t.today;
    if (d === addDays(today, 1)) return t.tomorrow;
    const dt = new Date(d + 'T12:00:00Z');
    return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).format(dt);
  };
  return (
    <div className="flex items-center gap-1.5 bg-surface-container rounded-full p-1 border border-outline-variant overflow-x-auto no-scrollbar">
      {opts.map(d => (
        <button key={d} onClick={() => onChange(d)} className={`min-h-[36px] px-3 rounded-full font-caption text-caption-sm whitespace-nowrap ${d === dateStr ? 'bg-primary-container text-on-primary-container' : 'text-on-surface-variant'}`} aria-pressed={d === dateStr}>
          {label(d)}
        </button>
      ))}
    </div>
  );
}

export function CategoryChips({ value, onChange }: { value: CategoryKey | 'all'; onChange: (v: CategoryKey | 'all') => void }) {
  const { lang } = useStore();
  const t = getDict(lang);
  const items: Array<{ key: CategoryKey | 'all'; label: string; dot?: string }> = [
    { key: 'all', label: t.all },
    { key: 'sports', label: t.sports, dot: 'bg-sports' },
    { key: 'movies', label: t.movies, dot: 'bg-movies' },
    { key: 'series', label: t.series, dot: 'bg-series' },
    { key: 'kids', label: t.kids, dot: 'bg-kids' },
  ];
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist" aria-label={t.filterByCategory}>
      {items.map(it => (
        <button key={it.key} onClick={() => onChange(it.key)} aria-pressed={value === it.key}
          className={`min-h-[44px] px-4 rounded-full font-label text-label-lg shrink-0 inline-flex items-center gap-2 ${value === it.key ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container-high text-on-surface border border-outline-variant'}`}>
          {it.dot && <span className={`w-2.5 h-2.5 rounded-full ${it.dot}`} aria-hidden="true" />}
          {it.label}
        </button>
      ))}
    </div>
  );
}
