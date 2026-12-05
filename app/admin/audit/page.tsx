'use client';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';

export default function AuditPage() {
  const { lang, audit } = useStore();
  const t = getDict(lang);
  return (
    <div className="flex flex-col gap-4 max-w-3xl">
      <h1 className="font-title text-title-lg text-on-surface">{t.auditLog}</h1>
      {audit.length === 0 && <p className="font-body text-body-md text-on-surface-variant">{t.auditEmpty}</p>}
      <div className="flex flex-col gap-2">
        {audit.map(a => (
          <div key={a.id} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-3">
            <p className="font-label text-label-lg text-on-surface">{a.action} — {a.entity} — {a.entity_id}</p>
            <p className="font-caption text-caption-sm text-on-surface-variant tabular-nums">{a.actor} • {new Date(a.at).toLocaleString()}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
