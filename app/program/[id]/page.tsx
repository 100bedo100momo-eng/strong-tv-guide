'use client';
import { useParams } from 'next/navigation';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import ProgramSheet from '@/components/ProgramSheet';

export default function ProgramPage() {
  const params = useParams();
  const id = String(params.id);
  const { lang, programs, channels } = useStore();
  const t = getDict(lang);
  const p = programs.find(x => x.id === id);
  const ch = p ? channels.find(c => c.id === p.channel_id) : undefined;
  if (!p) return <main className="flex-1 p-4"><p className="text-center font-body text-body-md text-on-surface-variant py-10">{t.noResults}</p></main>;
  return <main className="flex-1 p-4"><ProgramSheet program={p} channelName={ch?.name_en} channelNumber={ch?.number} onClose={() => {}} /></main>;
}
