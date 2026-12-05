'use client';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { formatRange } from '@/lib/time';
import ProgramSheet from '@/components/ProgramSheet';
import type { Program } from '@/lib/types';

export default function FavoritesPage() {
  const { lang, channels, programs, favorites, toggleFavorite, reminders, toggleReminder } = useStore();
  const t = getDict(lang);
  const [selected, setSelected] = useState<Program | null>(null);

  const favChannels = useMemo(() => channels.filter(c => favorites.includes(c.id)), [channels, favorites]);
  const favPrograms = useMemo(() => programs.filter(p => favorites.includes(p.id)).sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime()), [programs, favorites]);
  const reminderList = useMemo(() => programs.filter(p => reminders[p.id] !== undefined).sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime()), [programs, reminders]);

  return (
    <>
      <div className="px-4 pt-4 pb-2"><h1 className="font-title text-title-lg text-on-surface">{t.favorites}</h1></div>
      <main className="flex-1 p-4 flex flex-col gap-6">
        <section>
          <h2 className="font-label text-label-lg text-on-surface mb-2">{t.myChannels}</h2>
          {favChannels.length === 0 && <p className="font-body text-body-md text-on-surface-variant">{t.noFavorites}</p>}
          <div className="flex flex-col gap-2">
            {favChannels.map(ch => (
              <div key={ch.id} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-sports-container text-on-sports-container font-en font-bold tabular-nums flex items-center justify-center">{String(ch.number).padStart(2, '0')}</div>
                  <span className="font-label text-label-lg text-on-surface" dir="ltr">{ch.name_en}</span>
                </div>
                <button onClick={() => toggleFavorite(ch.id)} aria-label={t.removeFromFavorites} className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center text-brand-red"><span className="material-symbols-outlined filled">favorite</span></button>
              </div>
            ))}
          </div>
        </section>
        <section>
          <h2 className="font-label text-label-lg text-on-surface mb-2">{t.favorites}</h2>
          {favPrograms.length === 0 && <p className="font-body text-body-md text-on-surface-variant">{t.noFavorites}</p>}
          <div className="flex flex-col gap-2">
            {favPrograms.map(p => {
              const ch = channels.find(c => c.id === p.channel_id);
              return (
                <button key={p.id} onClick={() => setSelected(p)} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-3 flex items-center justify-between gap-3 text-start">
                  <div className="min-w-0"><p className="font-label text-label-lg text-on-surface truncate">{lang === 'ar' ? p.title_ar : p.title_en}</p><p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{ch?.name_en} • {formatRange(p.start_at, p.end_at, lang)}</p></div>
                  <span className="material-symbols-outlined text-brand-red filled shrink-0">favorite</span>
                </button>
              );
            })}
          </div>
        </section>
        <section>
          <h2 className="font-label text-label-lg text-on-surface mb-2">{t.remindMe}</h2>
          {reminderList.length === 0 && <p className="font-body text-body-md text-on-surface-variant">{t.noReminders}</p>}
          <div className="flex flex-col gap-2">
            {reminderList.map(p => {
              const ch = channels.find(c => c.id === p.channel_id);
              return (
                <div key={p.id} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-3 flex items-center justify-between gap-3">
                  <button onClick={() => setSelected(p)} className="min-w-0 text-start flex-1"><p className="font-label text-label-lg text-on-surface truncate">{lang === 'ar' ? p.title_ar : p.title_en}</p><p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{ch?.name_en} • {formatRange(p.start_at, p.end_at, lang)} • {t.remindBefore} {reminders[p.id]}</p></button>
                  <button onClick={() => toggleReminder(p.id)} aria-label={t.removeReminder} className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center text-on-surface-variant"><span className="material-symbols-outlined">notifications_off</span></button>
                </div>
              );
            })}
          </div>
        </section>
      </main>
      <ProgramSheet program={selected} channelName={selected ? channels.find(c => c.id === selected.channel_id)?.name_en : undefined} channelNumber={selected ? channels.find(c => c.id === selected.channel_id)?.number : undefined} onClose={() => setSelected(null)} />
    </>
  );
}
