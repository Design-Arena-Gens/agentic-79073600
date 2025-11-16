import './globals.css';
import type { Metadata } from 'next';
import { Montserrat } from 'next/font/google';
import Link from 'next/link';

const font = Montserrat({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Task Hero',
  description: 'Simple, fast habit and task tracker for students.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1" />
        <meta name="theme-color" content="#6C5CE7" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className={font.className}>
        <div className="max-w-md mx-auto min-h-screen flex flex-col">
          <header className="sticky top-0 z-10 bg-white/70 backdrop-blur border-b border-gray-100">
            <nav className="max-w-md mx-auto flex items-center justify-between px-4 py-3">
              <Link href="/" className="text-lg font-bold">Task Hero</Link>
              <div className="flex gap-3 text-sm">
                <Link href="/tasks">Tasks</Link>
                <Link href="/habits">Habits</Link>
                <Link href="/goals">Goals</Link>
                <Link href="/profile">Profile</Link>
              </div>
            </nav>
          </header>
          <main className="flex-1 px-4 py-4">{children}</main>
          <footer className="sticky bottom-0 bg-white/80 backdrop-blur border-t border-gray-100">
            <div className="max-w-md mx-auto grid grid-cols-4 gap-2 p-2">
              <Link href="/" className="btn bg-gray-100">Home</Link>
              <Link href="/tasks" className="btn bg-gray-100">Tasks</Link>
              <Link href="/habits" className="btn bg-gray-100">Habits</Link>
              <Link href="/goals" className="btn bg-gray-100">Goals</Link>
            </div>
          </footer>
        </div>
        <script dangerouslySetInnerHTML={{ __html: `
          if ('serviceWorker' in navigator) {
            window.addEventListener('load', () => {
              navigator.serviceWorker.register('/sw.js').catch(() => {});
            });
          }
        ` }} />
      </body>
    </html>
  );
}
