'use client';
import { useMemo, useState } from 'react';
import { useParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { formatRange, todayCairo, addDays, dayStartISO } from '@/lib/time';
import { sortPrograms, getNowAndNext } from '@/lib/schedule';
import ProgramSheet from '@/components/ProgramSheet';
import type { Program } from '@/lib/types';

export default function ChannelPage() {
  const params = useParams();
  const id = String(params.id);
  const { lang, channels, programs, favorites, toggleFavorite } = useStore();
  const t = getDict(lang);
  const [dateStr, setDateStr] = useState(todayCairo());
  const [selected, setSelected] = useState<Program | null>(null);
  const ch = channels.find(c => c.id === id || String(c.number) === id);
  const list = useMemo(() => {
    if (!ch) return [];
    const sMs = new Date(dayStartISO(dateStr)).getTime();
    const eMs = sMs + 24 * 3600 * 1000;
    return sortPrograms(programs.filter(p => (p.channel_id === ch.id || p.channel_number === ch.number) && new Date(p.end_at).getTime() > sMs && new Date(p.start_at).getTime() < eMs));
  }, [programs, ch, dateStr]);
  const { now, next } = useMemo(() => getNowAndNext(programs.filter(p => p.channel_id === ch?.id || p.channel_number === ch?.number)), [programs, ch]);
  if (!ch) return <main className="flex-1 p-4"><p className="text-center font-body text-body-md text-on-surface-variant py-10">{t.noResults}</p></main>;
  const isFav = favorites.includes(ch.id);
  const days = [0, 1, 2, 3, 4, 5, 6].map(n => addDays(todayCairo(), n));
  return (
    <>
      <div className="px-4 pt-4 pb-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-md bg-sports-container text-on-sports-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">{String(ch.number).padStart(2, '0')}</div>
          <div>
            <h1 className="font-title text-title-lg text-on-surface" dir="ltr">{ch.name_en}</h1>
            <p className="font-caption text-caption-sm text-on-surface-variant">{t.channelNumber(ch.number)}</p>
          </div>
        </div>
        <button onClick={() => toggleFavorite(ch.id)} aria-pressed={isFav} aria-label={t.favorites} className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center text-on-surface-variant"><span className={`material-symbols-outlined text-[24px] ${isFav ? 'filled text-brand-red' : ''}`}>favorite</span></button>
      </div>
      <div className="px-4 flex gap-1.5 overflow-x-auto no-scrollbar pb-2">
        {days.map(d => <button key={d} onClick={() => setDateStr(d)} aria-pressed={d === dateStr} className={`min-h-[36px] px-3 rounded-full font-caption text-caption-sm whitespace-nowrap ${d === dateStr ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface-variant border border-outline-variant'}`}>{d === todayCairo() ? t.today : d === addDays(todayCairo(), 1) ? t.tomorrow : d}</button>)}
      </div>
      <main className="flex-1 p-4 flex flex-col gap-2">
        {now && <button onClick={() => setSelected(now)} className="rounded-lg bg-surface-container-lowest border border-brand-red/50 shadow-live p-4 text-start"><p className="font-caption text-caption-sm text-brand-red font-bold">{t.onNow}</p><p className="font-title text-title-lg text-on-surface">{lang === 'ar' ? now.title_ar : now.title_en}</p><p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{formatRange(now.start_at, now.end_at, lang)}</p></button>}
        {next && <button onClick={() => setSelected(next)} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 text-start"><p className="font-caption text-caption-sm text-on-surface-variant">{t.next}</p><p className="font-label text-label-lg text-on-surface">{lang === 'ar' ? next.title_ar : next.title_en}</p><p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{formatRange(next.start_at, next.end_at, lang)}</p></button>}
        <h2 className="font-label text-label-lg text-on-surface mt-2">{t.fullSchedule}</h2>
        {list.length === 0 && <p className="font-body text-body-md text-on-surface-variant py-6 text-center">{t.noSchedule}</p>}
        {list.map(p => (
          <button key={p.id} onClick={() => setSelected(p)} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex items-center justify-between gap-3 text-start">
            <div className="min-w-0"><p className="font-label text-label-lg text-on-surface truncate">{lang === 'ar' ? p.title_ar : p.title_en}</p><p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{formatRange(p.start_at, p.end_at, lang)}</p></div>
            {p.is_live && <span className="px-2 py-0.5 rounded-full bg-live-container text-on-live-container font-caption text-caption-sm shrink-0">{t.live}</span>}
          </button>
        ))}
      </main>
      <ProgramSheet program={selected} channelName={ch.name_en} channelNumber={ch.number} onClose={() => setSelected(null)} />
    </>
  );
}
