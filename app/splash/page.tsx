'use client';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import Logo from '@/components/Logo';
import Link from 'next/link';

export default function SplashPage() {
  const { lang } = useStore();
  const t = getDict(lang);
  return (
    <main className="min-h-[80vh] flex flex-col items-center justify-between px-6 py-12">
      <div className="w-full flex justify-center"><span className="px-3 py-1 rounded-full bg-surface-container border border-outline-variant font-caption text-caption-sm text-on-surface-variant">{lang === 'ar' ? 'شبكة ستروج التلفزيونية' : 'Strong TV Network'}</span></div>
      <div className="flex flex-col items-center gap-5 text-center">
        <Logo size="xl" />
        <h1 className="font-display text-display-lg text-on-surface">{lang === 'ar' ? 'ستروج' : 'Strong'}</h1>
        <span className="font-en font-extrabold text-en-title-lg tracking-widest text-brand-red">STRONG TV GUIDE</span>
        <p className="font-body text-body-md text-on-surface-variant max-w-xs text-pretty">{t.welcome} — {t.channelsCount(44)}</p>
        <Link href="/" className="min-h-[48px] px-6 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg inline-flex items-center gap-2"><span className="material-symbols-outlined">calendar_view_day</span>{t.getStarted}</Link>
      </div>
      <div className="w-full max-w-[200px] flex flex-col items-center gap-3">
        <div className="w-full h-1.5 rounded-full bg-surface-container-high overflow-hidden"><div className="h-full w-2/3 rounded-full bg-brand-red" /></div>
        <span className="font-caption text-caption-sm text-on-surface-variant">{t.loading}</span>
      </div>
    </main>
  );
}
