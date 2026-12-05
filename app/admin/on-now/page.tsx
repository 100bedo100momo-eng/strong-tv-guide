'use client';
import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { sortPrograms, getNowAndNext } from '@/lib/schedule';
import { formatRange, todayCairo } from '@/lib/time';

function OnNowInner() {
  const search = useSearchParams();
  const { lang, channels, programs, updateProgram, addProgram, canEditChannel, logAudit } = useStore();
  const t = getDict(lang);
  const [chNum, setChNum] = useState(Number(search.get('channel') || 1));
  const [delayMin, setDelayMin] = useState(15);
  const [extendMin, setExtendMin] = useState(15);
  const [freeText, setFreeText] = useState('');
  const ch = channels.find(c => c.number === chNum);
  const list = useMemo(() => sortPrograms(programs.filter(p => p.channel_id === ch?.id)), [programs, ch]);
  const { now, next } = getNowAndNext(list);
  const editable = canEditChannel(chNum);

  const setLiveNow = () => {
    if (!next) return;
    const nowDate = new Date();
    const dur = new Date(next.end_at).getTime() - new Date(next.start_at).getTime();
    updateProgram(next.id, { start_at: nowDate.toISOString(), end_at: new Date(nowDate.getTime() + dur).toISOString(), is_live: true });
    logAudit('set-live-now', 'program', next.id, null, { channel: chNum });
    alert(t.saved);
  };
  const delayRest = () => {
    const ms = delayMin * 60000;
    for (const p of list.filter(p => new Date(p.start_at).getTime() >= Date.now())) {
      updateProgram(p.id, { start_at: new Date(new Date(p.start_at).getTime() + ms).toISOString(), end_at: new Date(new Date(p.end_at).getTime() + ms).toISOString() });
    }
    alert(t.saved);
  };
  const endNow = () => {
    if (!now) return;
    updateProgram(now.id, { end_at: new Date().toISOString() });
    alert(t.saved);
  };
  const extend = () => {
    if (!now) return;
    updateProgram(now.id, { end_at: new Date(new Date(now.end_at).getTime() + extendMin * 60000).toISOString() });
    alert(t.saved);
  };
  const setOverride = () => {
    if (!ch || !freeText.trim()) return;
    addProgram({ channel_id: ch.id, channel_number: ch.number, title_ar: freeText, title_en: freeText, description: null, type: 'show', start_at: new Date().toISOString(), end_at: new Date(Date.now() + 60 * 60000).toISOString(), poster_url: null, tags: ['override'], is_live: true, is_repeat: false, rating: null, extra: { override: true }, status: 'published' });
    alert(t.saved);
  };

  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <h1 className="font-title text-title-lg text-on-surface">{t.onNowControl}</h1>
      <label className="flex items-center gap-2"><span className="font-label text-label-lg text-on-surface">{t.channel}</span>
        <select value={chNum} onChange={e => setChNum(Number(e.target.value))} className="min-h-[44px] rounded-md bg-surface-container-lowest border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr">
          {channels.map(c => <option key={c.id} value={c.number}>{c.name_en}</option>)}
        </select>
      </label>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-2">
        <p className="font-label text-label-lg text-on-surface">{t.onNow}: {now ? (lang === 'ar' ? now.title_ar : now.title_en) : '—'}</p>
        <p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{now ? formatRange(now.start_at, now.end_at, lang) : ''}</p>
        <p className="font-label text-label-lg text-on-surface">{t.next}: {next ? (lang === 'ar' ? next.title_ar : next.title_en) : '—'}</p>
        <p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{next ? formatRange(next.start_at, next.end_at, lang) : ''}</p>
      </section>
      <div className="grid sm:grid-cols-2 gap-3">
        <button onClick={setLiveNow} disabled={!editable || !next} className="min-h-[56px] rounded-md bg-primary-container text-on-primary-container font-label text-label-lg inline-flex items-center justify-center gap-2 disabled:opacity-50"><span className="material-symbols-outlined">sensors</span>{t.setLiveNow}</button>
        <button onClick={endNow} disabled={!editable || !now} className="min-h-[56px] rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-2 disabled:opacity-50"><span className="material-symbols-outlined">stop</span>{t.endNow}</button>
        <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-3 flex flex-col gap-2">
          <label className="font-label text-label-lg text-on-surface">{t.delayBy}</label>
          <div className="flex gap-2"><input type="number" value={delayMin} onChange={e => setDelayMin(Number(e.target.value))} className="min-h-[44px] flex-1 rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" /><button onClick={delayRest} disabled={!editable} className="min-h-[44px] px-4 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg disabled:opacity-50">{t.delay}</button></div>
        </div>
        <div className="rounded-lg bg-surface-container-lowest border border-outline-variant p-3 flex flex-col gap-2">
          <label className="font-label text-label-lg text-on-surface">{t.extendBy}</label>
          <div className="flex gap-2"><input type="number" value={extendMin} onChange={e => setExtendMin(Number(e.target.value))} className="min-h-[44px] flex-1 rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" /><button onClick={extend} disabled={!editable || !now} className="min-h-[44px] px-4 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg disabled:opacity-50">{t.extend}</button></div>
        </div>
      </div>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-2">
        <h2 className="font-label text-label-lg text-on-surface">{t.override}</h2>
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.freeText}</span><input value={freeText} onChange={e => setFreeText(e.target.value)} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" /></label>
        <button onClick={setOverride} disabled={!editable || !freeText.trim()} className="min-h-[48px] px-4 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg disabled:opacity-50 self-start">{t.override}</button>
      </section>
    </div>
  );
}

export default function OnNowPage() {
  return <Suspense fallback={<p>Loading...</p>}><OnNowInner /></Suspense>;
}
