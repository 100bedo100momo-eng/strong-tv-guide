'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { parseQuickAdd, toISO, defaultEnd } from '@/lib/quickadd';
import { todayCairo } from '@/lib/time';

function download(name: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

export default function ImportExportPage() {
  const { lang, channels, programs, addPrograms } = useStore();
  const t = getDict(lang);
  const [text, setText] = useState('');
  const [chNum, setChNum] = useState(1);
  const exportJson = () => download('strong-schedule.json', JSON.stringify({ channels, programs }, null, 2), 'application/json');
  const exportCsv = () => {
    const rows = [['channel', 'title_ar', 'title_en', 'start_at', 'end_at', 'type'], ...programs.map(p => [String(p.channel_number || ''), p.title_ar, p.title_en, p.start_at, p.end_at, p.type])];
    download('strong-schedule.csv', rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n'), 'text/csv');
  };
  const importText = () => {
    const ch = channels.find(c => c.number === chNum);
    if (!ch || !text.trim()) return;
    const parsed = parseQuickAdd(text, todayCairo()).filter(p => !p.error);
    addPrograms(parsed.map(p => ({ channel_id: ch.id, channel_number: ch.number, title_ar: p.title, title_en: p.title, description: null, type: 'show' as const, start_at: toISO(p.start), end_at: p.end ? toISO(p.end) : defaultEnd(toISO(p.start), 60), poster_url: null, tags: [], is_live: false, is_repeat: false, rating: null, extra: null, status: 'published' as const })));
    alert(t.saved);
  };
  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <h1 className="font-title text-title-lg text-on-surface">{t.importExport}</h1>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-3">
        <h2 className="font-label text-label-lg text-on-surface">{t.backup} / {t.restore}</h2>
        <div className="flex gap-2 flex-wrap">
          <button onClick={exportJson} className="min-h-[48px] px-4 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg">{t.exportJson}</button>
          <button onClick={exportCsv} className="min-h-[48px] px-4 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg">{t.exportCsv}</button>
        </div>
        <p className="font-caption text-caption-sm text-on-surface-variant">{t.template}: channel,title_ar,title_en,start_at,end_at,type</p>
      </section>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-3">
        <h2 className="font-label text-label-lg text-on-surface">{t.importJson} (text)</h2>
        <label className="flex items-center gap-2"><span className="font-label text-label-lg text-on-surface">{t.channel}</span>
          <select value={chNum} onChange={e => setChNum(Number(e.target.value))} className="min-h-[44px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr">{channels.map(c => <option key={c.id} value={c.number}>{c.name_en}</option>)}</select>
        </label>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={6} className="rounded-md bg-surface-container border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface" dir="ltr" placeholder={t.quickAddHint} />
        <button onClick={importText} className="min-h-[48px] px-4 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg self-start">{t.importJson}</button>
      </section>
    </div>
  );
}
