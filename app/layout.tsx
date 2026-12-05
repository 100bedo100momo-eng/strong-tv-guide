import type { Metadata, Viewport } from 'next';
import './globals.css';
import { StoreProvider } from '@/lib/store';
import BottomNav from '@/components/BottomNav';
import TopHeader from '@/components/TopHeader';
import ReminderWatcher from '@/components/ReminderWatcher';

export const metadata: Metadata = {
  title: 'Strong — TV Guide',
  description: 'Strong TV Guide — schedule info only, no streaming. 44 channels.',
  manifest: '/manifest.webmanifest',
  openGraph: { title: 'Strong TV Guide', description: 'What airs, when, on which channel. 44 channels.', type: 'website' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#E50914',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className="dark" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@500;600;700;800&family=Inter:wght@500;600;700;800&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet" />
        <link rel="icon" href="/brand/icon.svg" />
        <link rel="apple-touch-icon" href="/brand/icon-192.png" />
      </head>
      <body className="bg-background text-on-background font-body antialiased">
        <StoreProvider>
          <div className="min-h-screen flex flex-col pb-24">
            <TopHeader />
            <ReminderWatcher />
            {children}
          </div>
          <BottomNav />
        </StoreProvider>
        <script dangerouslySetInnerHTML={{ __html: `if('serviceWorker' in navigator){window.addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js').catch(()=>{})})}` }} />
      </body>
    </html>
  );
}
