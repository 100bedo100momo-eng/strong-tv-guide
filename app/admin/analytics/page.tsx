'use client';
import { useMemo } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';

export default function AnalyticsPage() {
  const { lang, channels, programs, favorites, reminders } = useStore();
  const t = getDict(lang);
  const byChannel = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of programs) map.set(p.channel_id, (map.get(p.channel_id) || 0) + 1);
    return [...map.entries()].map(([id, count]) => ({ ch: channels.find(c => c.id === id), count })).filter(x => x.ch).sort((a, b) => b.count - a.count).slice(0, 10);
  }, [programs, channels]);
  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <h1 className="font-title text-title-lg text-on-surface">{t.analytics}</h1>
      <p className="font-caption text-caption-sm text-on-surface-variant">{t.analyticsPrivacy}</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4"><p className="font-caption text-caption-sm text-on-surface-variant">{t.favoriteCount}</p><p className="font-display text-display-lg text-on-surface tabular-nums">{favorites.length}</p></div>
        <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4"><p className="font-caption text-caption-sm text-on-surface-variant">{t.reminderCount}</p><p className="font-display text-display-lg text-on-surface tabular-nums">{Object.keys(reminders).length}</p></div>
        <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4"><p className="font-caption text-caption-sm text-on-surface-variant">{t.totalChannels}</p><p className="font-display text-display-lg text-on-surface tabular-nums">{channels.length}</p></div>
        <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4"><p className="font-caption text-caption-sm text-on-surface-variant">{t.peakHours}</p><p className="font-display text-display-lg text-on-surface tabular-nums">21:00</p></div>
      </div>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4">
        <h2 className="font-label text-label-lg text-on-surface mb-2">{t.dataQuality} — {t.gapReport}</h2>
        <div className="flex flex-col gap-1">
          {byChannel.map(r => (
            <div key={r.ch!.id} className="flex items-center justify-between gap-3 py-1 border-b border-outline-variant/50 last:border-0">
              <span className="font-body text-body-md text-on-surface" dir="ltr">{r.ch!.name_en}</span>
              <span className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{r.count}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
