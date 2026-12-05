'use client';
import { useStore } from '@/lib/store';

// Single swap point: drop logo.png/logo.svg into /public/brand/ and set settings.logo_url,
// or replace this component. Until then: text wordmark "STRONG" in brand red.
export default function Logo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' | 'xl' }) {
  const { settings } = useStore();
  const dims = { sm: 28, md: 36, lg: 80, xl: 96 }[size];
  if (settings.logo_url) {
    return <img src={settings.logo_url} alt="Strong" style={{ height: dims, width: 'auto' }} className="rounded-md" />;
  }
  if (size === 'lg' || size === 'xl') {
    return (
      <div className="flex flex-col items-center gap-1">
        <div className="rounded-xl bg-brand-red flex items-center justify-center shadow-[0_0_40px_rgba(229,9,20,0.45)]" style={{ width: dims, height: dims }}>
          <svg width={dims * 0.55} height={dims * 0.55} viewBox="0 0 44 44" fill="none" aria-label="Strong">
            <rect x="6" y="10" width="32" height="5" rx="2.5" fill="#FFFFFF" />
            <rect x="6" y="19.5" width="22" height="5" rx="2.5" fill="#FFFFFF" />
            <rect x="6" y="29" width="32" height="5" rx="2.5" fill="#FFFFFF" />
            <circle cx="35" cy="22" r="3" fill="#FFDAD5" />
          </svg>
        </div>
        <span className="font-en font-extrabold tracking-widest text-brand-red" style={{ fontSize: size === 'xl' ? 20 : 16 }}>STRONG</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2.5">
      <div className="rounded-md bg-brand-red flex items-center justify-center shrink-0" style={{ width: dims, height: dims }}>
        <svg width={dims * 0.55} height={dims * 0.55} viewBox="0 0 44 44" fill="none" aria-hidden="true">
          <rect x="6" y="10" width="32" height="5" rx="2.5" fill="#FFFFFF" />
          <rect x="6" y="19.5" width="22" height="5" rx="2.5" fill="#FFFFFF" />
          <rect x="6" y="29" width="32" height="5" rx="2.5" fill="#FFFFFF" />
        </svg>
      </div>
      <span className="font-en font-extrabold tracking-wider text-brand-red" style={{ fontSize: size === 'sm' ? 14 : 18 }}>STRONG</span>
    </div>
  );
}
