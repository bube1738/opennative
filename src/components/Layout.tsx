import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';
import { Starfield } from '@/components/Starfield';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { WhatsAppButton } from '@/components/WhatsAppButton';

interface LayoutProps {
  children: ReactNode;
  stars?: boolean;
}

export function Layout({ children, stars = true }: LayoutProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-ink-900">
      {stars && (
        <div className="pointer-events-none fixed inset-0 z-0">
          <Starfield density={60} />
          <div className="absolute inset-0 bg-aurora opacity-60" />
        </div>
      )}
      <div className="relative z-10 flex flex-1 flex-col">
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </div>
      <WhatsAppButton />
    </div>
  );
}

export function ScrollToTop() {
  return null;
}

export function NotFound() {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-900 px-6">
      <Starfield density={120} />
      <div className="absolute inset-0 bg-aurora opacity-70" />
      <div className="relative z-10 text-center">
        <p className="font-display text-[7rem] font-bold leading-none text-gradient-accent sm:text-[10rem]">404</p>
        <h1 className="mt-4 text-2xl font-semibold text-white">Lost in space</h1>
        <p className="mt-3 max-w-md text-slate-400">
          The page you're looking for has drifted beyond our orbit. Let's get you back home.
        </p>
        <Link to="/" className="btn-accent mt-8">Return to Earth</Link>
      </div>
    </div>
  );
}
