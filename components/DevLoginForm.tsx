'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import Logo from '@/components/Logo';

export default function DevLoginForm() {
  const { lang, setLang, login } = useStore();
  const t = getDict(lang);
  const router = useRouter();
  const [devNumber, setDevNumber] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const ok = await login(devNumber, password);
    setLoading(false);
    if (ok) router.push('/admin');
    else setError(t.invalidCredentials);
  };

  return (
    <main className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md flex flex-col gap-4">
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
            className="min-h-[38px] px-3 rounded-full bg-surface-container border border-outline-variant font-label text-label-lg text-on-surface"
          >
            {lang === 'ar' ? 'English' : 'العربية'}
          </button>
        </div>

        <div className="flex flex-col items-center gap-2 py-2 text-center">
          <Logo size="lg" />
          <h1 className="font-title text-title-lg text-on-surface mt-2">{t.devPortal}</h1>
          <p className="font-caption text-caption-sm text-on-surface-variant">{t.devLoginSubtitle}</p>
        </div>

        <form onSubmit={submit} className="rounded-xl bg-surface-container-lowest border border-outline-variant p-5 flex flex-col gap-4 shadow-lg">
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-on-surface">{t.devNumber}</span>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute start-3 text-on-surface-variant text-[20px]" aria-hidden="true">badge</span>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="username"
                required
                value={devNumber}
                onChange={e => setDevNumber(e.target.value)}
                placeholder={t.devNumberPlaceholder}
                className="w-full min-h-[48px] rounded-md bg-surface-container border border-outline-variant ps-10 pe-3 font-en text-body-md text-on-surface"
                dir="ltr"
              />
            </div>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-on-surface">{t.password}</span>
            <div className="relative flex items-center">
              <span className="material-symbols-outlined absolute start-3 text-on-surface-variant text-[20px]" aria-hidden="true">lock</span>
              <input
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full min-h-[48px] rounded-md bg-surface-container border border-outline-variant ps-10 pe-11 font-en text-body-md text-on-surface"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => setShowPass(s => !s)}
                aria-label={t.password}
                className="absolute end-2 min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[20px]">{showPass ? 'visibility_off' : 'visibility'}</span>
              </button>
            </div>
          </label>

          {error && (
            <p role="alert" className="rounded-md bg-error-container/40 border border-error/40 px-3 py-2 font-caption text-caption-sm text-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="min-h-[48px] rounded-md bg-primary-container text-on-primary-container font-label text-label-lg inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span className="material-symbols-outlined">login</span>
            <span>{loading ? t.loading : t.login}</span>
          </button>
        </form>
      </div>
    </main>
  );
}
