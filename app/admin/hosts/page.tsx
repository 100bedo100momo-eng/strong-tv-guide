'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import { normalizeDigits } from '@/lib/quickadd';

export default function HostsPage() {
  const { lang, hosts, setHostActive, addHost, resetHostPassword, settings } = useStore();
  const t = getDict(lang);
  const [name, setName] = useState('');
  const [devNumber, setDevNumber] = useState('');
  const [password, setPassword] = useState('');
  const [assigned, setAssigned] = useState('');
  const [busy, setBusy] = useState(false);

  const create = async () => {
    const cleanNum = normalizeDigits(devNumber).trim();
    if (!name.trim() || !cleanNum || password.length < 6) return;
    if (hosts.length >= settings.max_hosts) { alert(t.hostLimit); return; }
    const nums = assigned.split(',').map(s => Number(s.trim())).filter(n => n >= 1 && n <= 44);
    setBusy(true);
    const res = await addHost(
      {
        user_id: `host-${Date.now()}`,
        dev_number: cleanNum,
        name,
        email: `dev-${cleanNum}@strong.internal`,
        role: 'host',
        assigned_channels: nums,
        is_active: true,
      },
      password
    );
    setBusy(false);
    if (!res.ok) {
      alert(res.error || t.error);
      return;
    }
    setName(''); setDevNumber(''); setPassword(''); setAssigned('');
  };

  const handleReset = async (userId: string) => {
    const nextPass = prompt(`${t.newPassword} (6+):`);
    if (!nextPass || nextPass.length < 6) return;
    const ok = await resetHostPassword(userId, nextPass);
    alert(ok ? t.saved : t.error);
  };

  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <h1 className="font-title text-title-lg text-on-surface">{t.hosts} ({hosts.length}/{settings.max_hosts})</h1>
      <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-3">
        <h2 className="font-label text-label-lg text-on-surface">{t.createHost}</h2>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-lg text-on-surface">{t.title}</span>
          <input value={name} onChange={e => setName(e.target.value)} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" placeholder="مثال: محرر قنوات الرياضة" />
        </label>
        <div className="grid sm:grid-cols-2 gap-2">
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-on-surface">{t.devNumber}</span>
            <input type="text" inputMode="numeric" value={devNumber} onChange={e => setDevNumber(e.target.value)} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-en text-body-md text-on-surface" dir="ltr" placeholder="1002" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-lg text-on-surface">{t.password} (6+)</span>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-en text-body-md text-on-surface" dir="ltr" />
          </label>
        </div>
        <label className="flex flex-col gap-1">
          <span className="font-label text-label-lg text-on-surface">{t.assignedChannels} (1,2,3)</span>
          <input value={assigned} onChange={e => setAssigned(e.target.value)} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-en text-body-md text-on-surface" dir="ltr" placeholder="1,2,3" />
        </label>
        <button onClick={create} disabled={busy} className="min-h-[48px] px-4 rounded-md bg-primary-container text-on-primary-container font-label text-label-lg self-start disabled:opacity-50">
          {t.createHost}
        </button>
      </section>

      <div className="flex flex-col gap-2">
        {hosts.map(h => (
          <div key={h.user_id} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex items-center justify-between gap-3 flex-wrap">
            <div className="min-w-0">
              <p className="font-label text-label-lg text-on-surface truncate">
                {h.name} — <span className="font-en text-brand-red">#{h.dev_number || '—'}</span> ({h.role})
              </p>
              <p className="font-caption text-caption-sm text-on-surface-variant truncate" dir="ltr">
                {h.role === 'super_admin' ? t.allChannels : (h.assigned_channels.length ? h.assigned_channels.join(', ') : t.notAssigned)} • {h.is_active ? t.active : t.inactive}
              </p>
            </div>
            <div className="flex gap-1 shrink-0">
              {h.role !== 'super_admin' && (
                <button onClick={() => { void setHostActive(h.user_id, !h.is_active); }} className="min-h-[44px] px-3 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg">
                  {h.is_active ? t.disable : t.enable}
                </button>
              )}
              <button onClick={() => { void handleReset(h.user_id); }} className="min-h-[44px] px-3 rounded-md bg-surface-container text-on-surface border border-outline-variant font-label text-label-lg">
                {t.resetPassword}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
