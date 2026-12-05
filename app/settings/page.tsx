'use client';
import { useStore } from '@/lib/store';
import { getDict } from '@/lib/i18n';
import Logo from '@/components/Logo';

export default function SettingsPage() {
  const { lang, setLang, theme, setTheme, fontScale, setFontScale, settings } = useStore();
  const t = getDict(lang);
  return (
    <>
      <div className="px-4 pt-4 pb-2"><h1 className="font-title text-title-lg text-on-surface">{t.settings}</h1></div>
      <main className="flex-1 p-4 flex flex-col gap-6 max-w-2xl w-full mx-auto">
        <section className="rounded-lg bg-surface-container-low border border-outline-variant p-6 flex flex-col items-center gap-3">
          <Logo size="lg" />
          <p className="font-body text-body-md text-on-surface-variant text-center">{t.welcome} — {t.channelsCount(44)}</p>
          <p className="font-caption text-caption-sm text-on-surface-variant">{t.scheduleOnly}</p>
        </section>

        <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-4">
          <h2 className="font-label text-label-lg text-on-surface">{t.language}</h2>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setLang('ar')} aria-pressed={lang === 'ar'} className={`min-h-[48px] rounded-md font-label text-label-lg ${lang === 'ar' ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface border border-outline-variant'}`}>العربية</button>
            <button onClick={() => setLang('en')} aria-pressed={lang === 'en'} className={`min-h-[48px] rounded-md font-label text-label-lg ${lang === 'en' ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface border border-outline-variant'}`}>English</button>
          </div>
        </section>

        <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-4">
          <h2 className="font-label text-label-lg text-on-surface">{t.theme}</h2>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => setTheme('dark')} aria-pressed={theme === 'dark'} className={`min-h-[48px] rounded-md font-label text-label-lg inline-flex items-center justify-center gap-2 ${theme === 'dark' ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface border border-outline-variant'}`}><span className="material-symbols-outlined">dark_mode</span>{t.dark}</button>
            <button onClick={() => setTheme('light')} aria-pressed={theme === 'light'} className={`min-h-[48px] rounded-md font-label text-label-lg inline-flex items-center justify-center gap-2 ${theme === 'light' ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface border border-outline-variant'}`}><span className="material-symbols-outlined">light_mode</span>{t.light}</button>
          </div>
        </section>

        <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-3">
          <h2 className="font-label text-label-lg text-on-surface">{t.fontSize}</h2>
          <div className="flex items-center gap-2">
            {[0.9, 1, 1.15, 1.3].map(s => (
              <button key={s} onClick={() => setFontScale(s)} aria-pressed={fontScale === s} className={`flex-1 min-h-[44px] rounded-md font-label text-label-lg ${fontScale === s ? 'bg-primary-container text-on-primary-container' : 'bg-surface-container text-on-surface border border-outline-variant'}`}>{Math.round(s * 100)}%</button>
            ))}
          </div>
        </section>

        <section className="rounded-lg bg-surface-container-lowest border border-outline-variant p-4 flex flex-col gap-3">
          <h2 className="font-label text-label-lg text-on-surface">{t.offlineReady}</h2>
          <p className="font-body text-body-md text-on-surface-variant">{t.offline} — {t.lastUpdated}: {new Date().toLocaleString()}</p>
          <p className="font-caption text-caption-sm text-on-surface-variant">{settings.network_name} • {settings.timezone}</p>
        </section>
      </main>
    </>
  );
}
