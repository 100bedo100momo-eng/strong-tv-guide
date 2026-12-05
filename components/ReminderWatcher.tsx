'use client';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { formatTime } from '@/lib/time';

export default function ReminderWatcher() {
  const path = usePathname();
  const { lang, programs, channels, reminders } = useStore();
  const t = getDict(lang);
  const firedRef = useRef<Set<string>>(new Set());
  const [toast, setToast] = useState<{ title: string; subtitle: string } | null>(null);

  useEffect(() => {
    const check = () => {
      const now = Date.now();
      for (const [progId, minsBefore] of Object.entries(reminders)) {
        if (firedRef.current.has(progId)) continue;
        const p = programs.find(x => x.id === progId);
        if (!p) continue;
        const startMs = new Date(p.start_at).getTime();
        const diffMin = (startMs - now) / 60000;
        if (diffMin <= minsBefore && diffMin >= -2) {
          firedRef.current.add(progId);
          const ch = channels.find(c => c.id === p.channel_id || c.number === p.channel_number);
          const title = lang === 'ar' ? p.title_ar : p.title_en;
          const subtitle = `${ch?.name_en || ''} • ${formatTime(p.start_at, lang)}`;
          setToast({ title, subtitle });
          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
            try { new Notification(`${t.startingSoon}: ${title}`, { body: subtitle, icon: '/brand/icon-192.png' }); } catch {}
          }
        }
      }
    };
    check();
    const id = setInterval(check, 30000);
    return () => clearInterval(id);
  }, [programs, channels, reminders, lang, t.startingSoon]);

  if (!toast || path.startsWith('/admin') || path.startsWith('/dev')) return null;

  return (
    <div role="status" className="fixed top-20 inset-x-4 max-w-md mx-auto z-50 rounded-lg bg-surface-container-highest border border-brand-red shadow-live-strong p-4 flex items-start justify-between gap-3">
      <div className="flex items-start gap-3 min-w-0">
        <span className="material-symbols-outlined text-brand-red filled shrink-0">notifications_active</span>
        <div className="min-w-0">
          <p className="font-caption text-caption-sm text-brand-red font-bold">{t.startingSoon}</p>
          <p className="font-label text-label-lg text-on-surface truncate">{toast.title}</p>
          <p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{toast.subtitle}</p>
        </div>
      </div>
      <button onClick={() => setToast(null)} aria-label={t.close} className="min-w-[36px] min-h-[36px] rounded-full inline-flex items-center justify-center text-on-surface-variant">
        <span className="material-symbols-outlined text-[18px]">close</span>
      </button>
    </div>
  );
}
