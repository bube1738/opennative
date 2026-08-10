import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LayoutDashboard, LogOut, User as UserIcon, ChevronDown } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Companies', to: '/companies' },
  { label: 'Innovation Lab', to: '/innovation' },
  { label: 'Blog', to: '/blog' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, profile, isAdmin, signOut } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-500 ${
        scrolled ? 'border-b border-white/10 bg-ink-900/80 backdrop-blur-xl' : 'border-b border-transparent'
      }`}
    >
      <nav className="container-x flex h-16 items-center justify-between sm:h-20">
        <Link to="/" className="group flex items-center gap-2.5" aria-label="Open Native home">
          <Logo />
          <span className="font-display text-lg font-semibold tracking-tight text-white">
            Open<span className="text-accent-400">Native</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          {navLinks.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`relative rounded-full px-4 py-2 text-sm font-medium transition-colors duration-300 ${
                location.pathname === l.to ? 'text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {l.label}
              {location.pathname === l.to && (
                <span className="absolute inset-x-3 -bottom-px h-px bg-gradient-to-r from-transparent via-accent-400 to-transparent" />
              )}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen((v) => !v)}
                className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1.5 pl-1.5 pr-3 text-sm text-white transition hover:border-white/20"
              >
                <Avatar name={profile?.full_name} url={profile?.avatar_url} />
                <span className="max-w-[120px] truncate">{profile?.full_name || 'Account'}</span>
                <ChevronDown className="h-4 w-4 text-slate-400" />
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-white/10 bg-ink-800/95 p-1.5 shadow-2xl backdrop-blur-xl">
                  <Link to="/dashboard" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">
                    <LayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  {isAdmin && (
                    <Link to="/admin" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">
                      <ShieldIcon /> Admin Console
                    </Link>
                  )}
                  <Link to="/profile" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">
                    <UserIcon className="h-4 w-4" /> Profile
                  </Link>
                  <button
                    onClick={() => {
                      signOut();
                      navigate('/');
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white"
                  >
                    <LogOut className="h-4 w-4" /> Sign out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-slate-300 transition hover:text-white">
                Sign in
              </Link>
              <Link to="/signup" className="btn-accent px-5 py-2.5 text-sm">
                Get started
              </Link>
            </>
          )}
        </div>

        <button
          className="rounded-lg p-2 text-white lg:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-white/10 bg-ink-900/95 backdrop-blur-xl lg:hidden">
          <div className="container-x flex flex-col gap-1 py-4">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className={`rounded-xl px-4 py-3 text-sm font-medium transition ${
                  location.pathname === l.to ? 'bg-white/5 text-white' : 'text-slate-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-4">
              {user ? (
                <>
                  <Link to="/dashboard" className="btn-ghost w-full">Dashboard</Link>
                  {isAdmin && <Link to="/admin" className="btn-outline w-full">Admin Console</Link>}
                  <button onClick={() => { signOut(); navigate('/'); }} className="btn-ghost w-full text-error-400">Sign out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="btn-ghost w-full">Sign in</Link>
                  <Link to="/signup" className="btn-accent w-full">Get started</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

function Logo() {
  return (
    <span className="relative grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-gradient-to-br from-ink-700 to-ink-850">
      <span className="absolute inset-0 rounded-xl bg-radial-glow opacity-70" />
      <svg viewBox="0 0 100 100" className="relative h-5 w-5">
        <defs>
          <linearGradient id="navlogo" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>
        <circle cx="50" cy="50" r="22" fill="none" stroke="url(#navlogo)" strokeWidth="6" />
        <ellipse cx="50" cy="50" rx="38" ry="13" fill="none" stroke="url(#navlogo)" strokeWidth="4" opacity="0.7" transform="rotate(-25 50 50)" />
      </svg>
    </span>
  );
}

function Avatar({ name, url }: { name?: string | null; url?: string | null }) {
  if (url) {
    return <img src={url} alt="" className="h-7 w-7 rounded-full object-cover" />;
  }
  const init = (name || 'U').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  return (
    <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-accent-500 to-primary-700 text-[11px] font-bold text-white">
      {init}
    </span>
  );
}

function ShieldIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
