'use client';
import { useMemo } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { getNowAndNext } from '@/lib/schedule';
import { formatRange } from '@/lib/time';

export default function EmbedPage() {
  const { lang, channels, programs } = useStore();
  const t = getDict(lang);
  const rows = useMemo(() => [...channels].sort((a, b) => a.number - b.number).slice(0, 8).map(ch => {
    const { now } = getNowAndNext(programs.filter(p => p.channel_id === ch.id));
    return { ch, now };
  }), [channels, programs]);
  return (
    <main className="p-4 flex flex-col gap-2 bg-surface">
      <h1 className="font-title text-title-lg text-on-surface">{t.onNow} — Strong</h1>
      {rows.map(r => (
        <div key={r.ch.id} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-3 flex items-center justify-between gap-3">
          <div className="min-w-0"><p className="font-label text-label-lg text-on-surface" dir="ltr">{r.ch.name_en}</p><p className="font-caption text-caption-sm text-on-surface-variant truncate">{r.now ? (lang === 'ar' ? r.now.title_ar : r.now.title_en) : '—'}</p></div>
          {r.now && <span className="font-caption text-caption-sm text-on-surface-variant tabular-nums shrink-0">{formatRange(r.now.start_at, r.now.end_at, lang)}</span>}
        </div>
      ))}
    </main>
  );
}
