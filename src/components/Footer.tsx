import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { supabase, WHATSAPP_DISPLAY, WHATSAPP_LINK } from '@/lib/supabase';

export function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('loading');
    const { error } = await supabase.from('newsletter_subscribers').insert({ email });
    if (error) {
      if (error.code === '23505') {
        setStatus('done');
      } else {
        setStatus('error');
      }
      return;
    }
    setStatus('done');
    setEmail('');
  };

  return (
    <footer className="relative border-t border-white/10 bg-ink-950">
      <div className="container-x py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="font-display text-xl font-semibold text-white">
                Open<span className="text-accent-400">Native</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              A global technology holding company building intelligent platforms that shape the future of commerce, artificial intelligence, and software innovation.
            </p>
            <a
              href={WHATSAPP_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm text-slate-300 transition hover:text-accent-400"
            >
              <svg viewBox="0 0 32 32" className="h-4 w-4 fill-[#25D366]"><path d="M16.003 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.6 4.47 1.73 6.4L3.2 28.8l6.55-1.72a12.76 12.76 0 0 0 6.25 1.6h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.63-3.75-9.05a12.72 12.72 0 0 0-9.06-3.43z"/></svg>
              {WHATSAPP_DISPLAY}
            </a>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Company</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li><Link to="/about" className="transition hover:text-white">About</Link></li>
              <li><Link to="/companies" className="transition hover:text-white">Companies</Link></li>
              <li><Link to="/innovation" className="transition hover:text-white">Innovation Lab</Link></li>
              <li><Link to="/blog" className="transition hover:text-white">Blog</Link></li>
              <li><Link to="/contact" className="transition hover:text-white">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Legal</h4>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li><Link to="/privacy" className="transition hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms" className="transition hover:text-white">Terms of Service</Link></li>
              <li><Link to="/login" className="transition hover:text-white">Sign in</Link></li>
              <li><Link to="/signup" className="transition hover:text-white">Create account</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white">Newsletter</h4>
            <p className="mt-4 text-sm text-slate-400">Get insights on AI, infrastructure, and the future of technology.</p>
            {status === 'done' ? (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-success-500/30 bg-success-500/10 px-4 py-3 text-sm text-success-400">
                <CheckCircle2 className="h-4 w-4" /> You're subscribed.
              </div>
            ) : (
              <form onSubmit={subscribe} className="mt-4 flex items-center gap-2">
                <div className="relative flex-1">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@email.com"
                    className="input pl-9"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="btn-accent px-4 py-3"
                  aria-label="Subscribe"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
            {status === 'error' && (
              <p className="mt-2 text-xs text-error-400">Something went wrong. Try again.</p>
            )}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Open Native. All rights reserved.</p>
          <p>Founded by Manufor Glory Ebube</p>
        </div>
      </div>
    </footer>
  );
}
