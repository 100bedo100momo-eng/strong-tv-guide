'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Logo from '@/components/Logo';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';

export default function TopHeader() {
  const path = usePathname();
  const { lang, setLang, announcements, reminders } = useStore();
  const t = getDict(lang);

  // Hide viewer header inside Developer Portal and Embed widget
  if (path.startsWith('/admin') || path.startsWith('/dev') || path.startsWith('/embed')) {
    return null;
  }

  const activeAlertsCount =
    announcements.filter(a => a.is_active).length + Object.keys(reminders).length;

  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant px-4 py-3 flex items-center justify-between gap-3">
      <Link href="/" className="flex items-center gap-2.5" aria-label={t.appName}>
        <Logo size="sm" />
      </Link>
      <div className="flex items-center gap-2">
        <Link
          href="/alerts"
          aria-label={t.alerts}
          className="relative min-h-[44px] px-3.5 rounded-full bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg inline-flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">notifications</span>
          <span>{t.alerts}</span>
          {activeAlertsCount > 0 && (
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-brand-red text-white font-en text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
              {activeAlertsCount}
            </span>
          )}
        </Link>
        <button
          onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
          aria-label={t.language}
          className="min-w-[44px] min-h-[44px] px-3 rounded-full bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg inline-flex items-center justify-center"
        >
          {lang === 'ar' ? 'EN' : 'ع'}
        </button>
        <Link
          href="/settings"
          aria-label={t.settings}
          className="min-w-[44px] min-h-[44px] rounded-full bg-surface-container text-on-surface border border-outline-variant inline-flex items-center justify-center"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">tune</span>
        </Link>
      </div>
    </header>
  );
}
