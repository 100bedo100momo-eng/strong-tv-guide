'use client';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { formatRange, progress } from '@/lib/time';
import type { Channel, Program } from '@/lib/types';

export default function NowCard({ channel, current, next, onSelect }: { channel: Channel; current: Program | null; next: Program | null; onSelect: (p: Program) => void }) {
  const { lang, favorites, toggleFavorite } = useStore();
  const t = getDict(lang);
  const isFav = favorites.includes(channel.id);
  const title = current ? (lang === 'ar' ? current.title_ar : current.title_en) : t.noSchedule;
  const nextTitle = next ? (lang === 'ar' ? next.title_ar : next.title_en) : '—';
  const p = current ? progress(current.start_at, current.end_at) : 0;
  const live = !!current?.is_live;
  return (
    <article className={`rounded-lg bg-surface-container-lowest border p-4 flex flex-col gap-3 ${live ? 'border-brand-red/50 shadow-live' : 'border-outline-variant'}`}>
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-md bg-sports-container text-on-sports-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">{String(channel.number).padStart(2, '0')}</div>
          <div>
            <h2 className="font-label text-label-lg text-on-surface" dir="ltr">{channel.name_en}</h2>
            {current && <p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{formatRange(current.start_at, current.end_at, lang)}</p>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {live && <span className="px-2.5 py-1 rounded-full bg-live-container text-on-live-container font-caption text-caption-sm inline-flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-brand-red live-dot" />{t.live}</span>}
          <button onClick={() => toggleFavorite(channel.id)} aria-label={t.favorites} aria-pressed={isFav} className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center text-on-surface-variant">
            <span className={`material-symbols-outlined text-[22px] ${isFav ? 'filled text-brand-red' : ''}`}>favorite</span>
          </button>
        </div>
      </header>
      <button onClick={() => current && onSelect(current)} className="text-start" disabled={!current}>
        <p className="font-title text-title-lg text-on-surface">{title}</p>
        {current && <div className="w-full h-1.5 rounded-full bg-surface-container mt-2 overflow-hidden"><div className="h-full rounded-full bg-brand-red" style={{ width: `${p * 100}%` }} /></div>}
      </button>
      <div className="pt-2 border-t border-outline-variant flex items-center justify-between gap-2">
        <span className="font-caption text-caption-sm text-on-surface-variant truncate">{t.next}: {nextTitle}</span>
        {next && <span className="font-caption text-caption-sm text-on-surface-variant tabular-nums shrink-0">{formatRange(next.start_at, next.end_at, lang)}</span>}
      </div>
    </article>
  );
}
