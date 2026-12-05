'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import Logo from '@/components/Logo';

export default function BrandingPage() {
  const { lang, settings, updateSettings } = useStore();
  const t = getDict(lang);
  const [form, setForm] = useState(settings);
  const save = () => { updateSettings(form); alert(t.saved); };
  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <h1 className="font-title text-title-lg text-on-surface">{t.branding}</h1>
      <p className="font-caption text-caption-sm text-on-surface-variant">{t.brandingHint}</p>
      <section className="rounded-lg bg-surface-container-low border border-outline-variant p-6 flex flex-col items-center gap-3"><Logo size="lg" /></section>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-3">
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.networkName}</span><input value={form.network_name} onChange={e => setForm(f => ({ ...f, network_name: e.target.value }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" /></label>
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.logoUrl}</span><input value={form.logo_url || ''} onChange={e => setForm(f => ({ ...f, logo_url: e.target.value || null }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr" placeholder="/brand/logo.png" /></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.primaryColor}</span><input type="color" value={form.primary_color} onChange={e => setForm(f => ({ ...f, primary_color: e.target.value }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3" /></label>
          <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.secondaryColor}</span><input type="color" value={form.secondary_color} onChange={e => setForm(f => ({ ...f, secondary_color: e.target.value }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3" /></label>
        </div>
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.timezone}</span><input value={form.timezone} onChange={e => setForm(f => ({ ...f, timezone: e.target.value }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr" /></label>
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.maxHosts}</span><input type="number" value={form.max_hosts} onChange={e => setForm(f => ({ ...f, max_hosts: Number(e.target.value) }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" /></label>
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.contactUrl}</span><input value={form.contact_url || ''} onChange={e => setForm(f => ({ ...f, contact_url: e.target.value || null }))} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr" /></label>
        <label className="flex items-center gap-2 min-h-[44px]"><input type="checkbox" checked={form.is_active} onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))} className="w-5 h-5" /><span className="font-label text-label-lg text-on-surface">{t.licenseActive}</span></label>
        <button onClick={save} className="min-h-[48px] px-4 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg self-start">{t.save}</button>
      </section>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4">
        <h2 className="font-label text-label-lg text-on-surface mb-2">{t.sponsorSlots}</h2>
        <p className="font-caption text-caption-sm text-on-surface-variant">{t.sponsorTitle} / {t.sponsorLink} / {t.sponsorImage} — {t.impressions} / {t.clicks}</p>
      </section>
    </div>
  );
}
