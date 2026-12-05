'use client';
import { useEffect, useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { formatRange } from '@/lib/time';
import ProgramSheet from '@/components/ProgramSheet';
import type { Program } from '@/lib/types';

export default function AlertsPage() {
  const { lang, announcements, programs, channels, reminders, toggleReminder } = useStore();
  const t = getDict(lang);
  const [selected, setSelected] = useState<Program | null>(null);
  const [perm, setPerm] = useState<string>('default');

  useEffect(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      setPerm(Notification.permission);
    }
  }, []);

  const enableNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const res = await Notification.requestPermission();
    setPerm(res);
  };

  const activeAnnouncements = useMemo(
    () => announcements.filter(a => a.is_active),
    [announcements]
  );

  const reminderPrograms = useMemo(
    () =>
      programs
        .filter(p => reminders[p.id] !== undefined)
        .sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime()),
    [programs, reminders]
  );

  return (
    <>
      <div className="px-4 pt-4 pb-2 flex items-center justify-between gap-3 flex-wrap">
        <h1 className="font-title text-title-lg text-on-surface">{t.alerts}</h1>
        {typeof window !== 'undefined' && 'Notification' in window && perm !== 'granted' && (
          <button
            onClick={enableNotifications}
            className="min-h-[40px] px-4 rounded-full bg-primary-container text-on-primary-container font-label text-label-lg inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">notifications_active</span>
            <span>{t.enableBrowserAlerts}</span>
          </button>
        )}
        {perm === 'granted' && (
          <span className="px-3 py-1 rounded-full bg-surface-container border border-outline-variant font-caption text-caption-sm text-success inline-flex items-center gap-1">
            <span className="material-symbols-outlined text-[16px]">check_circle</span>
            {t.browserAlertsActive}
          </span>
        )}
      </div>

      <main className="flex-1 p-4 flex flex-col gap-6 max-w-3xl w-full mx-auto">
        <section className="flex flex-col gap-2">
          <h2 className="font-label text-label-lg text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-brand-red text-[20px]">campaign</span>
            {t.officialAlerts}
          </h2>
          {activeAnnouncements.length === 0 && (
            <p className="font-body text-body-md text-on-surface-variant">{t.emptyState}</p>
          )}
          {activeAnnouncements.map(a => (
            <article key={a.id} className="rounded-lg bg-surface-container-lowest border border-brand-red/40 p-4 flex flex-col gap-1">
              <h3 className="font-label text-label-lg text-on-surface">
                {lang === 'ar' ? a.title_ar : a.title_en}
              </h3>
              {(a.body_ar || a.body_en) && (
                <p className="font-body text-body-md text-on-surface-variant">
                  {lang === 'ar' ? (a.body_ar || a.body_en) : (a.body_en || a.body_ar)}
                </p>
              )}
            </article>
          ))}
        </section>

        <section className="flex flex-col gap-2">
          <h2 className="font-label text-label-lg text-on-surface flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[20px]">alarm</span>
            {t.myProgramAlerts}
          </h2>
          {reminderPrograms.length === 0 && (
            <p className="font-body text-body-md text-on-surface-variant">{t.noReminders}</p>
          )}
          {reminderPrograms.map(p => {
            const ch = channels.find(c => c.id === p.channel_id || c.number === p.channel_number);
            return (
              <div key={p.id} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-3 flex items-center justify-between gap-3">
                <button onClick={() => setSelected(p)} className="min-w-0 text-start flex-1">
                  <p className="font-label text-label-lg text-on-surface truncate">
                    {lang === 'ar' ? p.title_ar : p.title_en}
                  </p>
                  <p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">
                    {ch?.name_en} • {formatRange(p.start_at, p.end_at, lang)} • {t.remindBefore} {reminders[p.id]}
                  </p>
                </button>
                <button
                  onClick={() => toggleReminder(p.id)}
                  aria-label={t.removeReminder}
                  className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center text-on-surface-variant"
                >
                  <span className="material-symbols-outlined">notifications_off</span>
                </button>
              </div>
            );
          })}
        </section>
      </main>

      <ProgramSheet
        program={selected}
        channelName={selected ? channels.find(c => c.id === selected.channel_id || c.number === selected.channel_number)?.name_en : undefined}
        channelNumber={selected ? channels.find(c => c.id === selected.channel_id || c.number === selected.channel_number)?.number : undefined}
        onClose={() => setSelected(null)}
      />
    </>
  );
}
