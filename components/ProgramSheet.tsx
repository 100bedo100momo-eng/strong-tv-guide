'use client';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { formatRange, durationLabel, progress } from '@/lib/time';
import type { Program } from '@/lib/types';

export default function ProgramSheet({ program, channelName, channelNumber, onClose }: { program: Program | null; channelName?: string; channelNumber?: number; onClose: () => void }) {
  const { lang, favorites, toggleFavorite, reminders, toggleReminder } = useStore();
  const t = getDict(lang);
  if (!program) return null;
  const title = lang === 'ar' ? program.title_ar : program.title_en;
  const desc = program.description || '';
  const p = progress(program.start_at, program.end_at);
  const totalMin = Math.round((new Date(program.end_at).getTime() - new Date(program.start_at).getTime()) / 60000);
  const elapsed = Math.round(totalMin * p);
  const remaining = totalMin - elapsed;
  const isFav = favorites.includes(program.id);
  const hasReminder = reminders[program.id] !== undefined;
  const extra = program.extra || {};

  const share = async () => {
    const text = t.shareText(title, channelName || `STRONG HD ${channelNumber ?? ''}`, formatRange(program.start_at, program.end_at, lang));
    if (navigator.share) { try { await navigator.share({ title, text }); } catch {} }
    else { try { await navigator.clipboard.writeText(text); alert(t.copied); } catch { alert(text); } }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-modal="true" aria-label={t.programDetails}>
      <button aria-label={t.close} onClick={onClose} className="absolute inset-0 bg-black/50" />
      <section className="relative z-20 w-full max-w-2xl rounded-t-xl bg-surface-container-lowest border-t border-outline-variant p-5 pb-8 flex flex-col gap-5 shadow-[0_-12px_32px_rgba(11,28,48,0.14)] max-h-[92vh] overflow-y-auto" style={{ animation: 'surface-enter 240ms cubic-bezier(0.2,0,0,1)' }}>
        <div className="w-12 h-1.5 rounded-full bg-outline-variant mx-auto" />
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-md bg-sports-container text-on-sports-container font-en font-bold text-title-lg tabular-nums flex items-center justify-center">{String(channelNumber ?? 0).padStart(2, '0')}</div>
            <div>
              <span className="font-label text-label-lg text-on-surface block">{channelName || `STRONG HD ${channelNumber ?? ''}`}</span>
              <span className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{t.channelNumber(channelNumber ?? 0)}</span>
            </div>
          </div>
          <button onClick={onClose} aria-label={t.close} className="min-w-[44px] min-h-[44px] rounded-full bg-surface-container text-on-surface inline-flex items-center justify-center">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">close</span>
          </button>
        </header>

        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 flex-wrap">
            {program.is_live && (
              <span className="px-2.5 py-1 rounded-full bg-live-container text-on-live-container font-caption text-caption-sm inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-brand-red live-dot" aria-hidden="true" />
                {t.onNow}
              </span>
            )}
            <span className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{formatRange(program.start_at, program.end_at, lang)} ({durationLabel(program.start_at, program.end_at, lang)})</span>
          </div>
          <h1 className="font-display text-display-lg text-on-surface text-balance">{title}</h1>
        </div>

        <div className="flex flex-col gap-1.5">
          <div className="w-full h-2 rounded-full bg-surface-container overflow-hidden">
            <div className="h-full rounded-full bg-brand-red" style={{ width: `${p * 100}%` }} />
          </div>
          <div className="flex items-center justify-between font-caption text-caption-sm text-on-surface-variant tabular-nums">
            <span>{t.minutesElapsed(elapsed)}</span><span>{t.minutesLeft(remaining)}</span>
          </div>
        </div>

        {desc && <p className="font-body text-body-md text-on-surface-variant text-pretty">{desc}</p>}

        {Boolean(extra.home_team || extra.away_team || extra.competition || extra.stadium || extra.commentator || extra.year || extra.genre) && (
          <dl className="grid grid-cols-2 gap-2 text-sm">
            {extra.competition ? <><dt className="text-on-surface-variant">{t.competition}</dt><dd className="text-on-surface">{String(extra.competition)}</dd></> : null}
            {extra.home_team ? <><dt className="text-on-surface-variant">{t.homeTeam}</dt><dd className="text-on-surface">{String(extra.home_team)}</dd></> : null}
            {extra.away_team ? <><dt className="text-on-surface-variant">{t.awayTeam}</dt><dd className="text-on-surface">{String(extra.away_team)}</dd></> : null}
            {extra.stadium ? <><dt className="text-on-surface-variant">{t.stadium}</dt><dd className="text-on-surface">{String(extra.stadium)}</dd></> : null}
            {extra.commentator ? <><dt className="text-on-surface-variant">{t.commentator}</dt><dd className="text-on-surface">{String(extra.commentator)}</dd></> : null}
            {extra.year ? <><dt className="text-on-surface-variant">{t.year}</dt><dd className="text-on-surface">{String(extra.year)}</dd></> : null}
            {extra.genre ? <><dt className="text-on-surface-variant">{t.genre}</dt><dd className="text-on-surface">{String(extra.genre)}</dd></> : null}
          </dl>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {program.tags.map(tag => <span key={tag} className="px-3.5 py-1.5 rounded-full bg-surface-container text-on-surface font-caption text-caption-sm">{tag}</span>)}
          {program.rating && <span className="px-3.5 py-1.5 rounded-full bg-surface-container text-on-surface font-caption text-caption-sm">{program.rating}</span>}
        </div>

        <footer className="grid grid-cols-3 gap-2.5 pt-2 border-t border-outline-variant">
          <button onClick={() => toggleReminder(program.id)} className="min-h-[48px] px-3 rounded-md bg-primary text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-1.5">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">notifications_active</span>
            <span>{hasReminder ? t.removeReminder : t.remindMe}</span>
          </button>
          <button onClick={() => toggleFavorite(program.id)} className="min-h-[48px] px-3 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-1.5">
            <span className={`material-symbols-outlined text-[20px] ${isFav ? 'filled' : ''}`} aria-hidden="true">favorite</span>
            <span>{t.favorites}</span>
          </button>
          <button onClick={share} className="min-h-[48px] px-3 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg inline-flex items-center justify-center gap-1.5">
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">share</span>
            <span>{t.share}</span>
          </button>
        </footer>
      </section>
    </div>
  );
}
