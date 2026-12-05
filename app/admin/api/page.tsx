'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';

export default function ApiPage() {
  const { lang } = useStore();
  const t = getDict(lang);
  const [copied, setCopied] = useState('');
  const base = typeof window !== 'undefined' ? window.location.origin : '';
  const endpoints = [
    { name: t.channelsEndpoint, path: '/api/channels' },
    { name: t.nowEndpoint, path: '/api/now' },
    { name: t.scheduleEndpoint, path: '/api/schedule?channel=1&date=2026-12-05' },
    { name: t.icsFeed, path: '/api/ics?channel=1' },
  ];
  const embed = `<iframe src="${base}/embed" width="100%" height="420" frameborder="0" title="Strong On Now"></iframe>`;
  const copy = async (s: string) => { try { await navigator.clipboard.writeText(s); setCopied(s); setTimeout(() => setCopied(''), 1500); } catch {} };
  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <h1 className="font-title text-title-lg text-on-surface">{t.publicApi}</h1>
      <p className="font-caption text-caption-sm text-on-surface-variant">{t.rateLimited} • {t.seoReady}</p>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-2">
        {endpoints.map(e => (
          <div key={e.path} className="flex items-center justify-between gap-3 py-2 border-b border-outline-variant/50 last:border-0">
            <div className="min-w-0"><p className="font-label text-label-lg text-on-surface">{e.name}</p><p className="font-caption text-caption-sm text-on-surface-variant truncate" dir="ltr">{base}{e.path}</p></div>
            <button onClick={() => copy(base + e.path)} className="min-h-[44px] px-3 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg shrink-0">{copied === base + e.path ? t.copied : t.copy}</button>
          </div>
        ))}
      </section>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-2">
        <h2 className="font-label text-label-lg text-on-surface">{t.embedWidget}</h2>
        <pre className="rounded-md bg-surface-container p-3 font-en text-en-caption-sm text-on-surface overflow-x-auto" dir="ltr">{embed}</pre>
        <button onClick={() => copy(embed)} className="min-h-[44px] px-4 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg self-start">{t.copy}</button>
      </section>
    </div>
  );
}
