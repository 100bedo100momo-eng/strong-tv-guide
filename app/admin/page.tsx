'use client';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { getNowAndNext, findGaps, findOverlaps } from '@/lib/schedule';
import { todayCairo, addDays, dayStartISO, formatTime } from '@/lib/time';
import { matchesQuery } from '@/lib/normalize';
import type { CategoryKey } from '@/lib/types';
import Link from 'next/link';

export default function AdminDashboard() {
  const { lang, channels, programs, user, canEditChannel, updateChannel } = useStore();
  const t = getDict(lang);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<CategoryKey | 'all'>('all');
  const tomorrow = addDays(todayCairo(), 1);
  const tomorrowStart = dayStartISO(tomorrow), tomorrowEnd = dayStartISO(addDays(tomorrow, 1));

  const missingTomorrow = useMemo(() => channels.filter(ch => {
    const list = programs.filter(p => p.channel_id === ch.id && new Date(p.start_at).getTime() >= new Date(tomorrowStart).getTime() && new Date(p.start_at).getTime() < new Date(tomorrowEnd).getTime());
    return list.length === 0;
  }), [channels, programs, tomorrowStart, tomorrowEnd]);

  const rows = useMemo(() => {
    return [...channels].sort((a, b) => a.number - b.number)
      .filter(c => cat === 'all' || c.category_key === cat)
      .filter(c => matchesQuery(c.name_en, q))
      .map(ch => {
        const list = programs.filter(p => p.channel_id === ch.id);
        const { now, next } = getNowAndNext(list);
        const gaps = findGaps(list.filter(p => new Date(p.start_at).getTime() >= new Date(dayStartISO(todayCairo())).getTime() && new Date(p.start_at).getTime() < new Date(dayStartISO(addDays(todayCairo(), 1))).getTime()), dayStartISO(todayCairo()), dayStartISO(addDays(todayCairo(), 1)));
        const overlaps = findOverlaps(list);
        const status = now ? (now.is_live ? 'live' : 'scheduled') : gaps.length ? 'gap' : 'scheduled';
        return { ch, now, next, status, gaps: gaps.length, overlaps: overlaps.length, editable: canEditChannel(ch.number) };
      });
  }, [channels, programs, q, cat, canEditChannel]);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <h1 className="font-title text-title-lg text-on-surface">{t.dashboard}</h1>
        <span className="font-caption text-caption-sm text-on-surface-variant">{t.welcomeAdmin} — {user?.email}</span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4"><p className="font-caption text-caption-sm text-on-surface-variant">{t.totalChannels}</p><p className="font-display text-display-lg text-on-surface tabular-nums">{channels.length}</p></div>
        <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4"><p className="font-caption text-caption-sm text-on-surface-variant">{t.channelsNoSchedule}</p><p className="font-display text-display-lg text-on-surface tabular-nums">{missingTomorrow.length}</p></div>
        <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4"><p className="font-caption text-caption-sm text-on-surface-variant">{t.peakHours}</p><p className="font-display text-display-lg text-on-surface tabular-nums">21:00</p></div>
        <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4"><p className="font-caption text-caption-sm text-on-surface-variant">{t.dailyViewers}</p><p className="font-display text-display-lg text-on-surface tabular-nums">—</p></div>
      </div>

      {missingTomorrow.length > 0 && (
        <div className="rounded-lg bg-warning-container text-on-warning-container border border-warning/30 p-4">
          <p className="font-label text-label-lg">{t.channelsMissingTomorrow}: {missingTomorrow.map(c => c.name_en).join(', ')}</p>
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={t.searchChannels} className="min-h-[44px] flex-1 min-w-[180px] rounded-md bg-surface-container-lowest border border-outline-variant px-3 font-body text-body-md text-on-surface" />
        {(['all', 'sports', 'movies', 'series', 'kids'] as const).map(k => (
          <button key={k} onClick={() => setCat(k)} aria-pressed={cat === k} className={`min-h-[44px] px-4 rounded-full font-label text-label-lg ${cat === k ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface border border-outline-variant'}`}>{k === 'all' ? t.all : t[k]}</button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {rows.map(r => (
          <article key={r.ch.id} className={`rounded-lg bg-surface-container-lowest border p-4 flex flex-col gap-2 ${!r.editable ? 'opacity-60 border-outline-variant' : 'border-outline-variant'}`}>
            <header className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-md bg-sports-container text-on-sports-container font-en font-bold tabular-nums flex items-center justify-center">{String(r.ch.number).padStart(2, '0')}</div>
                <div><h2 className="font-label text-label-lg text-on-surface" dir="ltr">{r.ch.name_en}</h2><p className="font-caption text-caption-sm text-on-surface-variant">{r.editable ? t.channelAssigned : t.notAssigned}</p></div>
              </div>
              <span className={`w-3 h-3 rounded-full ${r.status === 'live' ? 'bg-brand-red live-dot' : r.status === 'gap' ? 'bg-warning' : 'bg-success'}`} aria-label={r.status} />
            </header>
            <p className="font-body text-body-md text-on-surface truncate">{r.now ? (lang === 'ar' ? r.now.title_ar : r.now.title_en) : '—'}</p>
            <p className="font-caption text-caption-sm text-on-surface-variant">{t.next}: {r.next ? (lang === 'ar' ? r.next.title_ar : r.next.title_en) : '—'} {r.next && `• ${formatTime(r.next.start_at, lang)}`}</p>
            {user?.role === 'super_admin' && (
              <label className="flex items-center justify-between gap-2 pt-1">
                <span className="font-caption text-caption-sm text-on-surface-variant">{t.filterByCategory}</span>
                <select
                  value={r.ch.category_key || ''}
                  onChange={e => {
                    const key = (e.target.value || null) as CategoryKey | null;
                    updateChannel(r.ch.id, { category_key: key, category_id: key ? `cat-${key}` : null });
                  }}
                  className="min-h-[36px] rounded-md bg-surface-container border border-outline-variant px-2 font-caption text-caption-sm text-on-surface"
                >
                  <option value="">—</option>
                  <option value="sports">{t.sports}</option>
                  <option value="movies">{t.movies}</option>
                  <option value="series">{t.series}</option>
                  <option value="kids">{t.kids}</option>
                </select>
              </label>
            )}
            <p className="font-caption text-caption-sm text-on-surface-variant">{r.gaps ? `${t.gap}: ${r.gaps}` : ''} {r.overlaps ? `• ${t.overlap}: ${r.overlaps}` : ''}</p>
            <div className="flex gap-2 pt-1">
              <Link href={`/admin/timeline?channel=${r.ch.number}`} className="flex-1 min-h-[44px] rounded-md bg-primary-container text-on-primary-container font-label text-label-lg inline-flex items-center justify-center gap-1"><span className="material-symbols-outlined text-[18px]">timeline</span>{t.dayTimeline}</Link>
              <Link href={`/admin/on-now?channel=${r.ch.number}`} className="flex-1 min-h-[44px] rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-1"><span className="material-symbols-outlined text-[18px]">sensors</span>{t.onNowControl}</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
