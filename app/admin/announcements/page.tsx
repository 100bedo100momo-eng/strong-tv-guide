'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';

export default function AnnouncementsPage() {
  const { lang, announcements, setAnnouncement, deleteAnnouncement } = useStore();
  const t = getDict(lang);
  const [title_ar, setTitleAr] = useState('');
  const [title_en, setTitleEn] = useState('');
  const [body_ar, setBodyAr] = useState('');
  const [body_en, setBodyEn] = useState('');
  const publish = () => {
    if (!title_ar.trim()) return;
    setAnnouncement({ id: `ann-${Date.now()}`, title_ar, title_en: title_en || title_ar, body_ar: body_ar || null, body_en: body_en || null, is_active: true, starts_at: null, ends_at: null });
    setTitleAr(''); setTitleEn(''); setBodyAr(''); setBodyEn('');
  };
  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <h1 className="font-title text-title-lg text-on-surface">{t.announcements}</h1>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-3">
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.announcementTitle} (AR)</span><input value={title_ar} onChange={e => setTitleAr(e.target.value)} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" /></label>
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.announcementTitle} (EN)</span><input value={title_en} onChange={e => setTitleEn(e.target.value)} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr" /></label>
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.announcementText} (AR)</span><textarea value={body_ar} onChange={e => setBodyAr(e.target.value)} rows={2} className="rounded-md bg-surface-container border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface" /></label>
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.announcementText} (EN)</span><textarea value={body_en} onChange={e => setBodyEn(e.target.value)} rows={2} className="rounded-md bg-surface-container border border-outline-variant px-3 py-2 font-body text-body-md text-on-surface" dir="ltr" /></label>
        <button onClick={publish} className="min-h-[48px] px-4 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg self-start">{t.publishAnnouncement}</button>
      </section>
      <div className="flex flex-col gap-2">
        {announcements.map(a => (
          <div key={a.id} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex items-center justify-between gap-3">
            <div className="min-w-0"><p className="font-label text-label-lg text-on-surface truncate">{lang === 'ar' ? a.title_ar : a.title_en}</p><p className="font-caption text-caption-sm text-on-surface-variant truncate">{lang === 'ar' ? a.body_ar : a.body_en}</p><p className="font-caption text-caption-sm text-on-surface-variant">{a.is_active ? t.active : t.inactive}</p></div>
            <div className="flex gap-1 shrink-0">
              <button onClick={() => setAnnouncement({ ...a, is_active: !a.is_active })} className="min-h-[44px] px-3 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg">{a.is_active ? t.deactivate : t.enable}</button>
              <button onClick={() => deleteAnnouncement(a.id)} aria-label={t.delete} className="min-w-[44px] min-h-[44px] rounded-full inline-flex items-center justify-center text-error"><span className="material-symbols-outlined">delete</span></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
