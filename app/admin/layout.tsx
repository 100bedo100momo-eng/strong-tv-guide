'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { lang, user, logout } = useStore();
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
  const items = allItems.filter(it => !it.superOnly || user?.role === 'super_admin');
  const blocked = user && user.role !== 'super_admin' && allItems.some(it => it.superOnly && path.startsWith(it.href));
  if (path === '/admin/login') return <>{children}</>;
  if (!user) {
    return (
      <main className="flex-1 p-4 max-w-md w-full mx-auto">
        <h1 className="font-title text-title-lg text-on-surface mb-2">{t.admin}</h1>
        <p className="font-body text-body-md text-on-surface-variant mb-4">{t.adminLoginRequired}. {t.demoCredentials}</p>
        <Link href="/admin/login" className="min-h-[48px] px-6 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg inline-flex items-center gap-2"><span className="material-symbols-outlined">login</span>{t.login}</Link>
        <p className="font-caption text-caption-sm text-on-surface-variant mt-4">admin@strong.tv / host1@strong.tv / host2@strong.tv — password: strong123 (demo)</p>
      </main>
    );
  }
  return (
    <div className="flex-1 flex flex-col md:flex-row">
      <aside className="md:w-60 shrink-0 border-b md:border-b-0 md:border-e border-outline-variant bg-surface-container-low p-2 md:p-3">
        <div className="flex md:flex-col gap-1 overflow-x-auto no-scrollbar">
          {items.map(it => (
            <Link key={it.href} href={it.href} aria-current={path === it.href ? 'page' : undefined} className={`min-h-[44px] px-3 rounded-md font-label text-label-lg inline-flex items-center gap-2 whitespace-nowrap ${path === it.href ? 'bg-primary-container text-on-primary-container' : 'text-on-surface hover:bg-surface-container'}`}>
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">{it.icon}</span>{it.label}
            </Link>
          ))}
          <button onClick={logout} className="min-h-[44px] px-3 rounded-md font-label text-label-lg inline-flex items-center gap-2 text-on-surface hover:bg-surface-container whitespace-nowrap"><span className="material-symbols-outlined text-[20px]">logout</span>{t.logout}</button>
        </div>
        <p className="hidden md:block font-caption text-caption-sm text-on-surface-variant px-3 py-2">{user.email} • {user.role}</p>
      </aside>
      <main className="flex-1 p-4 min-w-0">{blocked ? <p role="alert" className="font-body text-body-md text-error">{t.notAssigned}</p> : children}</main>
    </div>
  );
}
