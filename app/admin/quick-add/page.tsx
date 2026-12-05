'use client';
import { useMemo, useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { parseQuickAdd, toISO, defaultEnd } from '@/lib/quickadd';
import { todayCairo } from '@/lib/time';

export default function QuickAddPage() {
  const { lang, channels, addPrograms, canEditChannel } = useStore();
  const t = getDict(lang);
  const [chNum, setChNum] = useState(1);
  const [dateStr, setDateStr] = useState(todayCairo());
  const [text, setText] = useState('21:00 Egypt vs Morocco\n21:00-23:00 Movie name\n9:00 PM Evening Show');
  const parsed = useMemo(() => parseQuickAdd(text, dateStr), [text, dateStr]);
  const ch = channels.find(c => c.number === chNum);
  const editable = canEditChannel(chNum);

  const apply = () => {
    if (!ch) return;
    const valid = parsed.filter(p => !p.error);
    addPrograms(valid.map(p => ({
      channel_id: ch.id, channel_number: ch.number,
      title_ar: p.title, title_en: p.title,
      description: null, type: 'show' as const,
      start_at: toISO(p.start), end_at: p.end ? toISO(p.end) : defaultEnd(toISO(p.start), 60),
      poster_url: null, tags: [], is_live: false, is_repeat: false, rating: null, extra: null, status: 'published' as const,
    })));
    alert(t.saved);
  };

  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <h1 className="font-title text-title-lg text-on-surface">{t.quickAdd}</h1>
      <p className="font-caption text-caption-sm text-on-surface-variant">{t.quickAddHint}</p>
      <div className="flex gap-2 flex-wrap items-center">
        <label className="flex items-center gap-2"><span className="font-label text-label-lg text-on-surface">{t.channel}</span>
          <select value={chNum} onChange={e => setChNum(Number(e.target.value))} className="min-h-[44px] rounded-md bg-surface-container-lowest border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr">
            {channels.map(c => <option key={c.id} value={c.number}>{c.name_en}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2"><span className="font-label text-label-lg text-on-surface">{t.selectDate}</span>
          <input type="date" value={dateStr} onChange={e => setDateStr(e.target.value)} className="min-h-[44px] rounded-md bg-surface-container-lowest border border-outline-variant px-3 font-body text-body-md text-on-surface" />
        </label>
      </div>
      <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.quickAdd}</span>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={8} className="rounded-md bg-surface-container-lowest border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface" dir="ltr" placeholder={t.quickAddHint} />
      </label>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4">
        <h2 className="font-label text-label-lg text-on-surface mb-2">{t.preview}</h2>
        <div className="flex flex-col gap-2">
          {parsed.map(p => (
            <div key={p.line} className={`rounded-md border p-3 flex items-center justify-between gap-3 ${p.error ? 'border-error/50 bg-error-container/30' : 'border-outline-variant'}`}>
              <div className="min-w-0"><p className="font-body text-body-md text-on-surface truncate" dir="ltr">{p.raw}</p>{!p.error && <p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{p.start} → {p.end || '—'} • {p.title}</p>}{p.error && <p className="font-caption text-caption-sm text-error">{p.error}</p>}</div>
              <span className={`material-symbols-outlined shrink-0 ${p.error ? 'text-error' : 'text-success'}`}>{p.error ? 'error' : 'check_circle'}</span>
            </div>
          ))}
        </div>
        <button onClick={apply} disabled={!editable || parsed.every(p => p.error)} className="mt-3 min-h-[48px] px-6 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg inline-flex items-center gap-2 disabled:opacity-50"><span className="material-symbols-outlined">bolt</span>{t.apply}</button>
      </section>
    </div>
  );
}
