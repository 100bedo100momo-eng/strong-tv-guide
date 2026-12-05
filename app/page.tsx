'use client';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { todayCairo, formatTime } from '@/lib/time';
import EPGGrid, { DayPicker, CategoryChips } from '@/components/EPGGrid';
import ProgramSheet from '@/components/ProgramSheet';
import type { Channel, Program, CategoryKey } from '@/lib/types';

export default function GuidePage() {
  const { lang, channels, announcements, settings, lastUpdated, setSelectedProgram, selectedProgram } = useStore();
  const t = getDict(lang);
  const [dateStr, setDateStr] = useState(todayCairo());
  const [cat, setCat] = useState<CategoryKey | 'all'>('all');
  const [jump, setJump] = useState('');
  const [selected, setSelected] = useState<{ p: Program; ch: Channel } | null>(null);

  const activeAnn = announcements.find(a => a.is_active);
  const count = channels.length;

  const jumpTo = () => {
    const n = Number(jump);
    if (!n || n < 1 || n > 44) return;
    const el = document.querySelector(`[data-channel-row="${n}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <>
      <div className="sticky top-[65px] z-20 bg-surface border-b border-outline-variant px-4 pt-3 pb-3 flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <h1 className="font-title text-title-lg text-on-surface">{t.epgGuide}</h1>
          <DayPicker dateStr={dateStr} onChange={setDateStr} />
        </div>
        {activeAnn && (
          <div role="region" aria-label={t.announcements} className="w-full rounded-lg bg-live-container text-on-live-container border border-brand-red/30 px-3.5 py-2.5 flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[20px] text-brand-red shrink-0" aria-hidden="true">campaign</span>
            <p className="font-caption text-caption-sm">{lang === 'ar' ? activeAnn.body_ar || activeAnn.title_ar : activeAnn.body_en || activeAnn.title_en}</p>
          </div>
        )}
        <CategoryChips value={cat} onChange={setCat} />
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="jump">{t.jumpToChannel}</label>
          <input id="jump" value={jump} onChange={e => setJump(e.target.value.replace(/\D/g, '').slice(0, 2))} onKeyDown={e => e.key === 'Enter' && jumpTo()} placeholder={t.jumpToChannel} inputMode="numeric" className="min-h-[44px] flex-1 rounded-md bg-surface-container-lowest border border-outline-variant px-3 font-body text-body-md text-on-surface" />
          <button onClick={jumpTo} className="min-h-[44px] px-4 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg">{t.jumpNow}</button>
          <span className="font-caption text-caption-sm text-on-surface-variant tabular-nums whitespace-nowrap">{formatTime(new Date().toISOString(), lang)} • {t.channelsCount(count)}</span>
        </div>
        <p className="font-caption text-caption-sm text-on-surface-variant">{t.lastUpdated}: {new Date(lastUpdated).toLocaleTimeString(lang === 'ar' ? 'ar-EG' : 'en-GB')}</p>
      </div>

      <EPGGrid dateStr={dateStr} categoryFilter={cat} onSelectProgram={(p, ch) => { setSelected({ p, ch }); setSelectedProgram(p); }} />
      <ProgramSheet program={selected?.p ?? null} channelName={selected?.ch.name_en} channelNumber={selected?.ch.number} onClose={() => { setSelected(null); setSelectedProgram(null); }} />
    </>
  );
}
