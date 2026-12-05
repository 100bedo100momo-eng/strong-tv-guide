'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import Logo from '@/components/Logo';

export default function AdminLoginPage() {
  const { lang, login } = useStore();
  const t = getDict(lang);
  const router = useRouter();
  const [email, setEmail] = useState('admin@strong.tv');
  const [password, setPassword] = useState('strong123');
  const [error, setError] = useState('');
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (login(email, password)) router.push('/admin');
    else setError(t.invalidCredentials);
  };
  return (
    <main className="flex-1 p-4 max-w-md w-full mx-auto flex flex-col gap-4">
      <div className="flex flex-col items-center gap-2 py-4"><Logo size="lg" /><h1 className="font-title text-title-lg text-on-surface">{t.admin}</h1><p className="font-caption text-caption-sm text-on-surface-variant">{t.demoCredentials}</p></div>
      <form onSubmit={submit} className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-3">
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.email}</span><input type="email" required value={email} onChange={e => setEmail(e.target.value)} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr" /></label>
        <label className="flex flex-col gap-1"><span className="font-label text-label-lg text-on-surface">{t.password}</span><input type="password" required value={password} onChange={e => setPassword(e.target.value)} className="min-h-[48px] rounded-md bg-surface-container border border-outline-variant px-3 font-body text-body-md text-on-surface" dir="ltr" /></label>
        {error && <p role="alert" className="font-caption text-caption-sm text-error">{error}</p>}
        <button type="submit" className="min-h-[48px] rounded-md bg-primary-container text-on-primary-container font-label text-label-lg inline-flex items-center justify-center gap-2"><span className="material-symbols-outlined">login</span>{t.login}</button>
      </form>
      <p className="font-caption text-caption-sm text-on-surface-variant text-center">admin@strong.tv / host1@strong.tv / host2@strong.tv — strong123</p>
    </main>
  );
}
