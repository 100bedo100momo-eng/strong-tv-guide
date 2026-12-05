'use client';
import { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { sortPrograms, findOverlaps, findGaps, suggestStart } from '@/lib/schedule';
import { formatRange, todayCairo, addDays, dayStartISO } from '@/lib/time';
import { toISO, defaultEnd } from '@/lib/quickadd';
import type { Program, ProgramType } from '@/lib/types';

function TimelineInner() {
  const search = useSearchParams();
  const { lang, channels, programs, addProgram, updateProgram, deleteProgram, canEditChannel, undo, redo, canUndo, canRedo, logAudit } = useStore();
  const t = getDict(lang);
  const [chNum, setChNum] = useState(Number(search.get('channel') || 1));
  const [dateStr, setDateStr] = useState(todayCairo());
  const [editing, setEditing] = useState<Program | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ title_ar: '', title_en: '', start: '', end: '', type: 'show' as ProgramType, description: '', is_live: false, status: 'published' as 'draft' | 'published' });
  const [bulk, setBulk] = useState({ copyTo: addDays(todayCairo(), 1), shiftMin: 0 });

  const ch = channels.find(c => c.number === chNum);
  const dayStartMs = useMemo(() => new Date(dayStartISO(dateStr)).getTime(), [dateStr]);
  const dayEndMs = dayStartMs + 24 * 3600 * 1000;
  const dayList = useMemo(() => sortPrograms(programs.filter(p => (p.channel_id === ch?.id || p.channel_number === chNum) && new Date(p.start_at).getTime() >= dayStartMs && new Date(p.start_at).getTime() < dayEndMs)), [programs, ch, chNum, dayStartMs, dayEndMs]);
  const overlaps = useMemo(() => findOverlaps(dayList), [dayList]);
  const gaps = useMemo(() => findGaps(dayList, dayStartISO(dateStr), dayStartISO(addDays(dateStr, 1))), [dayList, dateStr]);
  const editable = canEditChannel(chNum);
  const suggested = suggestStart(dayList);

  const openAdd = (startISO?: string) => {
    const s = startISO ? new Date(startISO).toISOString().slice(0, 16) : suggested ? new Date(suggested).toISOString().slice(0, 16) : `${dateStr}T08:00`;
    const e = defaultEnd(s ? toISO(s) : new Date().toISOString(), 60).slice(0, 16);
    setForm({ title_ar: '', title_en: '', start: s, end: e, type: 'show', description: '', is_live: false, status: 'published' });
    setEditing(null); setShowAdd(true);
  };
  const openEdit = (p: Program) => {
    setForm({ title_ar: p.title_ar, title_en: p.title_en, start: new Date(p.start_at).toISOString().slice(0, 16), end: new Date(p.end_at).toISOString().slice(0, 16), type: p.type, description: p.description || '', is_live: p.is_live, status: (p.status || 'published') as 'draft' | 'published' });
    setEditing(p); setShowAdd(true);
  };
  const save = () => {
    if (!ch || !form.title_ar.trim()) return;
    const start_at = toISO(form.start), end_at = toISO(form.end);
    if (editing) updateProgram(editing.id, { title_ar: form.title_ar, title_en: form.title_en || form.title_ar, start_at, end_at, type: form.type, description: form.description || null, is_live: form.is_live, status: form.status });
    else addProgram({ channel_id: ch.id, channel_number: ch.number, title_ar: form.title_ar, title_en: form.title_en || form.title_ar, description: form.description || null, type: form.type, start_at, end_at, poster_url: null, tags: [], is_live: form.is_live, is_repeat: false, rating: null, extra: null, status: form.status });
    setShowAdd(false);
  };
  const fixOverlap = () => {
    // One-tap fix: push later program to end of earlier one.
    for (const { a, b } of overlaps) {
      const newStart = new Date(a.end_at);
      const dur = new Date(b.end_at).getTime() - new Date(b.start_at).getTime();
      updateProgram(b.id, { start_at: newStart.toISOString(), end_at: new Date(newStart.getTime() + dur).toISOString() });
    }
  };
  const copyDay = () => {
    const target = bulk.copyTo;
    const copies = dayList.map(p => {
      const s = new Date(p.start_at); s.setUTCDate(s.getUTCDate() + (new Date(target + 'T12:00:00Z').getTime() - new Date(dateStr + 'T12:00:00Z').getTime()) / 86400000);
      const e = new Date(p.end_at); e.setUTCDate(e.getUTCDate() + (new Date(target + 'T12:00:00Z').getTime() - new Date(dateStr + 'T12:00:00Z').getTime()) / 86400000);
      return { ...p, start_at: s.toISOString(), end_at: e.toISOString() };
    });
    // Use addProgram for each (keeps undo per item; acceptable for demo)
    for (const c of copies) addProgram({ channel_id: c.channel_id, channel_number: c.channel_number, title_ar: c.title_ar, title_en: c.title_en, description: c.description, type: c.type, start_at: c.start_at, end_at: c.end_at, poster_url: null, tags: c.tags, is_live: false, is_repeat: false, rating: c.rating, extra: c.extra, status: 'draft' });
    logAudit('copy-day', 'program', `${dateStr}->${target}`, null, { count: copies.length });
  };
  const shiftAll = () => {
    for (const p of dayList) {
      const ms = bulk.shiftMin * 60000;
      updateProgram(p.id, { start_at: new Date(new Date(p.start_at).getTime() + ms).toISOString(), end_at: new Date(new Date(p.end_at).getTime() + ms).toISOString() });
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <h1 className="font-title text-title-lg text-on-surface">{t.dayTimeline}</h1>
      <div className="flex gap-2 flex-wrap items-center">
        <label className="flex items-center gap-2"><span className="font-label text-label-lg text-on-surface">{t.channel}</span>
          <select value={chNum} onChange={e => setChNum(Number(e.target.value))} className="min-h-[44px] rounded-md bg-surface-container-lowest border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr">
            {channels.map(c => <option key={c.id} value={c.number}>{c.name_en}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2"><span className="font-label text-label-lg text-on-surface">{t.selectDate}</span>
          <input type="date" value={dateStr} onChange={e => setDateStr(e.target.value)} className="min-h-[44px] rounded-md bg-surface-container-lowest border border-outline-variant px-3 font-body text-body-md text-on-surface" />
        </label>
        <button onClick={() => openAdd()} disabled={!editable} className="min-h-[44px] px-4 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg inline-flex items-center gap-2 disabled:opacity-50"><span className="material-symbols-outlined">add</span>{t.addProgram}</button>
        <button onClick={undo} disabled={!canUndo} className="min-h-[44px] px-3 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg disabled:opacity-50">{t.undo}</button>
        <button onClick={redo} disabled={!canRedo} className="min-h-[44px] px-3 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg disabled:opacity-50">{t.redo}</button>
      </div>
      <p className="font-caption text-caption-sm text-on-surface-variant">{t.autoSuggest}</p>

      {(overlaps.length > 0 || gaps.length > 0) && (
        <div className="rounded-lg bg-warning-container text-on-warning-container border border-warning/30 p-4 flex flex-col gap-2">
          {overlaps.map((o, i) => <p key={i} className="font-caption text-caption-sm">{t.overlap}: {lang === 'ar' ? o.a.title_ar : o.a.title_en} ↔ {lang === 'ar' ? o.b.title_ar : o.b.title_en}</p>)}
          {gaps.map((g, i) => <p key={i} className="font-caption text-caption-sm">{t.gap}: {g.minutes} min ({formatRange(g.start, g.end, lang)})</p>)}
          <button onClick={fixOverlap} className="min-h-[44px] px-4 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg self-start">{t.oneTapFix}</button>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {dayList.map(p => (
          <div key={p.id} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-label text-label-lg text-on-surface truncate">{lang === 'ar' ? p.title_ar : p.title_en} {p.status === 'draft' && <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-caption text-caption-sm">{t.draft}</span>}</p>
              <p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{formatRange(p.start_at, p.end_at, lang)} • {p.type}</p>
            </div>
            <div className="flex gap-1 shrink-0">
              <button onClick={() => openEdit(p)} disabled={!editable} aria-label={t.edit} className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center text-on-surface disabled:opacity-50"><span className="material-symbols-outlined">edit</span></button>
              <button onClick={() => { if (confirm(t.confirmDelete)) deleteProgram(p.id); }} disabled={!editable} aria-label={t.delete} className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center text-error disabled:opacity-50"><span className="material-symbols-outlined">delete</span></button>
            </div>
          </div>
        ))}
        {dayList.length === 0 && <p className="text-center font-body text-body-md text-on-surface-variant py-8">{t.noSchedule}</p>}
      </div>

      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-3">
        <h2 className="font-label text-label-lg text-on-surface">{t.copyDay} / {t.shiftAll}</h2>
        <div className="flex gap-2 flex-wrap items-center">
          <input type="date" value={bulk.copyTo} onChange={e => setBulk(b => ({ ...b, copyTo: e.target.value }))} className="min-h-[44px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" />
          <button onClick={copyDay} disabled={!editable} className="min-h-[44px] px-4 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg disabled:opacity-50">{t.copyDay}</button>
          <input type="number" value={bulk.shiftMin} onChange={e => setBulk(b => ({ ...b, shiftMin: Number(e.target.value) }))} className="min-h-[44px] w-24 rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" aria-label={t.delayBy} />
          <button onClick={shiftAll} disabled={!editable} className="min-h-[44px] px-4 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg disabled:opacity-50">{t.shiftAll}</button>
        </div>
      </section>

      {showAdd && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true">
          <button aria-label={t.close} onClick={() => setShowAdd(false)} className="absolute inset-0 bg-black/50" />
          <section className="relative z-20 w-full max-w-lg rounded-t-xl bg-surface-container-lowest border-t border-outline-variant p-5 flex flex-col gap-3 max-h-[92vh] overflow-y-auto">
            <h2 className="font-title text-title-lg text-on-surface">{editing ? t.edit : t.addProgram}</h2>
            <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.title} (AR)</span><input value={form.title_ar} onChange={e => setForm(f => ({ ...f, title_ar: e.target.value }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" /></label>
            <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.title} (EN)</span><input value={form.title_en} onChange={e => setForm(f => ({ ...f, title_en: e.target.value }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr" /></label>
            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.start}</span><input type="datetime-local" value={form.start} onChange={e => setForm(f => ({ ...f, start: e.target.value }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" /></label>
              <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.end}</span><input type="datetime-local" value={form.end} onChange={e => setForm(f => ({ ...f, end: e.target.value }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" /></label>
            </div>
            <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.type}</span>
              <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value as ProgramType }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface">
                <option value="match">match</option><option value="movie">movie</option><option value="series">series</option><option value="show">show</option><option value="kids">kids</option><option value="general">general</option>
              </select>
            </label>
            <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.description}</span><textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={3} className="rounded-md bg-surface-container border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface" /></label>
            <label className="flex items-center gap-2 min-h-[44px]"><input type="checkbox" checked={form.is_live} onChange={e => setForm(f => ({ ...f, is_live: e.target.checked }))} className="w-5 h-5" /><span className="font-label text-label-lg text-on-surface">{t.isLiveLabel}</span></label>
            <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.draft} / {t.publish}</span>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value as 'draft' | 'published' }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface">
                <option value="published">{t.publish}</option><option value="draft">{t.draft}</option>
              </select>
            </label>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button onClick={() => setShowAdd(false)} className="min-h-[48px] rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg">{t.cancel}</button>
              <button onClick={save} className="min-h-[48px] rounded-md bg-primary-container text-on-primary-container font-label text-label-lg">{t.save}</button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default function TimelinePage() {
  return <Suspense fallback={<p>Loading...</p>}><TimelineInner /></Suspense>;
}
