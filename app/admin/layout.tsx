'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import Logo from '@/components/Logo';
import DevLoginForm from '@/components/DevLoginForm';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { lang, setLang, user, logout } = useStore();
  const t = getDict(lang);
  const path = usePathname();

  const allItems = [
    { href: '/admin', icon: 'dashboard', label: t.dashboard, superOnly: false },
    { href: '/admin/timeline', icon: 'timeline', label: t.dayTimeline, superOnly: false },
    { href: '/admin/quick-add', icon: 'bolt', label: t.quickAdd, superOnly: false },
    { href: '/admin/on-now', icon: 'sensors', label: t.onNowControl, superOnly: false },
    { href: '/admin/announcements', icon: 'campaign', label: t.announcements, superOnly: true },
    { href: '/admin/branding', icon: 'palette', label: t.branding, superOnly: true },
    { href: '/admin/hosts', icon: 'group', label: t.hosts, superOnly: true },
    { href: '/admin/audit', icon: 'history', label: t.auditLog, superOnly: true },
    { href: '/admin/import-export', icon: 'import_export', label: t.importExport, superOnly: true },
    { href: '/admin/analytics', icon: 'analytics', label: t.analytics, superOnly: true },
    { href: '/admin/api', icon: 'api', label: t.publicApi, superOnly: true },
  ];

  if (!user) {
    return <DevLoginForm />;
  }

  const items = allItems.filter(it => !it.superOnly || user.role === 'super_admin');
  const blocked = user.role !== 'super_admin' && allItems.some(it => it.superOnly && path.startsWith(it.href));

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 bg-surface border-b border-outline-variant px-4 py-3 flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <Logo size="sm" />
          <span className="px-2.5 py-1 rounded-full bg-primary-container/20 border border-brand-red/40 font-caption text-caption-sm text-brand-red font-bold">
            {t.devPortal} {user.dev_number ? `• #${user.dev_number}` : ''}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="min-h-[40px] px-3.5 rounded-full bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">open_in_new</span>
            <span>{t.viewerHome}</span>
          </Link>
          <button
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="min-w-[40px] min-h-[40px] px-3 rounded-full bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg"
          >
            {lang === 'ar' ? 'EN' : 'ع'}
          </button>
          <button
            onClick={() => { void logout(); }}
            className="min-h-[40px] px-3.5 rounded-full bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg inline-flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[18px]">logout</span>
            <span>{t.logout}</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col md:flex-row">
        <aside className="md:w-60 shrink-0 border-b md:border-b-0 md:border-e border-outline-variant bg-surface-container-low p-2 md:p-3">
          <div className="flex md:flex-col gap-1 overflow-x-auto no-scrollbar">
            {items.map(it => (
              <Link
                key={it.href}
                href={it.href}
                aria-current={path === it.href ? 'page' : undefined}
                className={`min-h-[44px] px-3 rounded-md font-label text-label-lg inline-flex items-center gap-2 whitespace-nowrap ${path === it.href ? 'bg-primary-container text-on-primary-container' : 'text-on-surface hover:bg-surface-container'}`}
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{it.icon}</span>
                {it.label}
              </Link>
            ))}
          </div>
          <p className="hidden md:block font-caption text-caption-sm text-on-surface-variant px-3 py-2" dir="ltr">
            #{user.dev_number || '—'} • {user.role}
          </p>
        </aside>
        <main className="flex-1 p-4 min-w-0">
          {blocked ? <p role="alert" className="font-body text-body-md text-error">{t.notAssigned}</p> : children}
        </main>
      </div>
    </div>
  );
}
