'use client';
import Link from 'next/link';
import Logo from '@/components/Logo';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';

export default function TopHeader() {
  const { lang } = useStore();
  const t = getDict(lang);
  return (
    <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant px-4 py-3 flex items-center justify-between gap-3">
      <Link href="/" className="flex items-center gap-2.5" aria-label={t.appName}>
        <Logo size="sm" />
      </Link>
      <Link href="/admin" className="min-h-[44px] px-4 rounded-full bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg inline-flex items-center gap-2">
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">admin_panel_settings</span>
        <span>{t.admin}</span>
      </Link>
    </header>
  );
}
