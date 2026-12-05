'use client';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { getNowAndNext } from '@/lib/schedule';
import NowCard from '@/components/NowCard';
import ProgramSheet from '@/components/ProgramSheet';
import type { Program } from '@/lib/types';

export default function NowPage() {
  const { lang, channels, programs, favorites } = useStore();
  const t = getDict(lang);
  const [selected, setSelected] = useState<Program | null>(null);
  const [onlyFav, setOnlyFav] = useState(false);

  const rows = useMemo(() => {
    const sorted = [...channels].sort((a, b) => a.number - b.number);
    return sorted.map(ch => {
      const list = programs.filter(p => p.channel_id === ch.id);
      const { now, next } = getNowAndNext(list);
      return { ch, now, next };
    }).filter(r => !onlyFav || favorites.includes(r.ch.id));
  }, [channels, programs, favorites, onlyFav]);

  return (
    <>
      <div className="px-4 pt-4 pb-2 flex items-center justify-between gap-3">
        <h1 className="font-title text-title-lg text-on-surface">{t.onNow}</h1>
        <button onClick={() => setOnlyFav(v => !v)} aria-pressed={onlyFav} className={`min-h-[44px] px-4 rounded-full font-label text-label-lg inline-flex items-center gap-2 ${onlyFav ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface border border-outline-variant'}`}>
          <span className={`material-symbols-outlined text-[20px] ${onlyFav ? 'filled' : ''}`}>favorite</span>{t.myChannels}
        </button>
      </div>
      <main className="flex-1 p-4 flex flex-col gap-3">
        {rows.map(r => <NowCard key={r.ch.id} channel={r.ch} current={r.now} next={r.next} onSelect={setSelected} />)}
        {rows.length === 0 && <p className="text-center font-body text-body-md text-on-surface-variant py-10">{t.noResults}</p>}
      </main>
      <ProgramSheet program={selected} channelName={selected ? channels.find(c => c.id === selected.channel_id)?.name_en : undefined} channelNumber={selected ? channels.find(c => c.id === selected.channel_id)?.number : undefined} onClose={() => setSelected(null)} />
    </>
  );
}
