'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';

export default function BottomNav() {
  const { lang } = useStore();
  const t = getDict(lang);
  const path = usePathname();

  if (path.startsWith('/admin') || path.startsWith('/dev') || path.startsWith('/embed')) {
    return null;
  }

  const items = [
    { href: '/', icon: 'calendar_view_day', label: t.guide, active: path === '/' || path.startsWith('/channel') },
    { href: '/now', icon: 'sensors', label: t.now, active: path === '/now' },
    { href: '/alerts', icon: 'notifications', label: t.alerts, active: path === '/alerts' },
    { href: '/favorites', icon: 'favorite', label: t.favorites, active: path === '/favorites' },
    { href: '/search', icon: 'search', label: t.search, active: path === '/search' },
  ];

  return (
    <nav aria-label={t.guide} className="fixed bottom-0 inset-x-0 z-30 bg-surface-container-lowest border-t border-outline-variant px-2 py-1.5 grid grid-cols-5 items-center" style={{ paddingBottom: 'max(6px, env(safe-area-inset-bottom))' }}>
      {items.map(it => (
        <Link key={it.href} href={it.href} className={`min-h-[48px] flex flex-col items-center justify-center gap-0.5 ${it.active ? 'text-primary' : 'text-on-surface-variant'}`} aria-current={it.active ? 'page' : undefined}>
          <span className={`material-symbols-outlined text-[22px] ${it.active ? 'filled' : ''}`} aria-hidden="true">{it.icon}</span>
          <span className="font-caption text-caption-sm">{it.label}</span>
        </Link>
      ))}
    </nav>
  );
}
