'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';

export default function HostsPage() {
  const { lang, hosts, setHostActive, addHost, settings } = useStore();
  const t = getDict(lang);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [assigned, setAssigned] = useState('');
  const create = () => {
    if (!name.trim() || !email.trim()) return;
    if (hosts.length >= settings.max_hosts) { alert(t.hostLimit); return; }
    const nums = assigned.split(',').map(s => Number(s.trim())).filter(n => n >= 1 && n <= 44);
    addHost({ user_id: `host-${Date.now()}`, name, email, role: 'host', assigned_channels: nums, is_active: true });
    setName(''); setEmail(''); setAssigned('');
  };
  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <h1 className="font-title text-title-lg text-on-surface">{t.hosts} ({hosts.length}/{settings.max_hosts})</h1>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-3">
        <h2 className="font-label text-label-lg text-on-surface">{t.createHost}</h2>
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.networkName}</span><input value={name} onChange={e => setName(e.target.value)} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" /></label>
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.email}</span><input type="email" value={email} onChange={e => setEmail(e.target.value)} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr" /></label>
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.assignedChannels} (1,2,3 — empty = {t.allChannels})</span><input value={assigned} onChange={e => setAssigned(e.target.value)} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr" placeholder="1,2,3" /></label>
        <button onClick={create} className="min-h-[48px] px-4 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg self-start">{t.createHost}</button>
      </section>
      <div className="flex flex-col gap-2">
        {hosts.map(h => (
          <div key={h.user_id} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex items-center justify-between gap-3">
            <div className="min-w-0"><p className="font-label text-label-lg text-on-surface truncate">{h.name} — {h.role}</p><p className="font-caption text-caption-sm text-on-surface-variant truncate" dir="ltr">{h.email} • {h.assigned_channels.length ? h.assigned_channels.join(',') : t.allChannels} • {h.is_active ? t.active : t.inactive}</p></div>
            <div className="flex gap-1 shrink-0">
              <button onClick={() => setHostActive(h.user_id, !h.is_active)} className="min-h-[44px] px-3 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg">{h.is_active ? t.disable : t.enable}</button>
              <button onClick={() => alert(t.resetPassword)} className="min-h-[44px] px-3 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg">{t.resetPassword}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
