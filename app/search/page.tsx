'use client';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { matchesQuery } from '@/lib/normalize';
import { formatRange } from '@/lib/time';
import ProgramSheet from '@/components/ProgramSheet';
import type { Program } from '@/lib/types';

export default function SearchPage() {
  const { lang, programs, channels } = useStore();
  const t = getDict(lang);
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<Program | null>(null);

  const results = useMemo(() => {
    if (!q.trim()) return [];
    return programs.filter(p => {
      const ch = channels.find(c => c.id === p.channel_id);
      const hay = `${p.title_ar} ${p.title_en} ${p.description || ''} ${ch?.name_en || ''} ${p.tags.join(' ')} ${JSON.stringify(p.extra || {})}`;
      return matchesQuery(hay, q);
    }).sort((a, b) => new Date(a.start_at).getTime() - new Date(b.start_at).getTime()).slice(0, 100);
  }, [q, programs, channels]);

  return (
    <>
      <div className="px-4 pt-4 pb-2">
        <h1 className="font-title text-title-lg text-on-surface mb-3">{t.search}</h1>
        <label className="sr-only" htmlFor="q">{t.searchPlaceholder}</label>
        <input id="q" autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder={t.searchPlaceholder} className="w-full min-h-[48px] rounded-md bg-surface-container-lowest border border-outline-variant px-4 font-body text-body-md text-on-surface" />
      </div>
      <main className="flex-1 p-4 flex flex-col gap-2">
        {q.trim() && results.length === 0 && <p className="text-center font-body text-body-md text-on-surface-variant py-10">{t.noResults}</p>}
        {results.map(p => {
          const ch = channels.find(c => c.id === p.channel_id);
          return (
            <button key={p.id} onClick={() => setSelected(p)} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex items-center justify-between gap-3 text-start min-h-[64px]">
              <div className="min-w-0">
                <p className="font-label text-label-lg text-on-surface truncate">{lang === 'ar' ? p.title_ar : p.title_en}</p>
                <p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{ch?.name_en} • {formatRange(p.start_at, p.end_at, lang)}</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant shrink-0" aria-hidden="true">chevron_left</span>
            </button>
          );
        })}
      </main>
      <ProgramSheet program={selected} channelName={selected ? channels.find(c => c.id === selected.channel_id)?.name_en : undefined} channelNumber={selected ? channels.find(c => c.id === selected.channel_id)?.number : undefined} onClose={() => setSelected(null)} />
    </>
  );
}
