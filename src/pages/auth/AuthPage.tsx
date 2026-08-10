import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Starfield } from '@/components/Starfield';

export function AuthPage({ mode }: { mode: 'login' | 'signup' }) {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as any)?.from || '/dashboard';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const isSignup = mode === 'signup';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isSignup) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } },
        });
        if (error) throw error;
        setSuccess('Account created. Check your email for a verification link, then sign in.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate(from, { replace: true });
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-900 px-5 py-24">
      <Starfield density={100} />
      <div className="absolute inset-0 bg-aurora opacity-70" />

      <div className="relative z-10 w-full max-w-md">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2.5">
          <span className="font-display text-2xl font-semibold text-white">
            Open<span className="text-accent-400">Native</span>
          </span>
        </Link>

        <div className="card p-8 sm:p-10">
          <h1 className="text-center font-display text-2xl font-semibold text-white">
            {isSignup ? 'Create your account' : 'Welcome back'}
          </h1>
          <p className="mt-2 text-center text-sm text-slate-400">
            {isSignup ? 'Join the Open Native community' : 'Sign in to your dashboard'}
          </p>

          {error && (
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-error-500/30 bg-error-500/10 p-3.5 text-sm text-error-400">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> <span>{error}</span>
            </div>
          )}
          {success && (
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-success-500/30 bg-success-500/10 p-3.5 text-sm text-success-400">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> <span>{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isSignup && (
              <div>
                <label className="label" htmlFor="fullName">Full name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="input pl-10"
                    placeholder="Your name"
                    required
                  />
                </div>
              </div>
            )}
            <div>
              <label className="label" htmlFor="email">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input pl-10"
                  placeholder="you@email.com"
                  required
                />
              </div>
            </div>
            <div>
              <label className="label" htmlFor="password">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-10"
                  placeholder={isSignup ? 'At least 6 characters' : 'Your password'}
                  minLength={6}
                  required
                />
              </div>
            </div>

            {!isSignup && (
              <div className="flex justify-end">
                <Link to="/forgot-password" className="text-xs text-accent-400 transition hover:text-accent-300">
                  Forgot password?
                </Link>
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-accent w-full py-3.5">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>{isSignup ? 'Create account' : 'Sign in'} <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            {isSignup ? (
              <>Already have an account? <Link to="/login" className="font-medium text-accent-400 hover:text-accent-300">Sign in</Link></>
            ) : (
              <>Don't have an account? <Link to="/signup" className="font-medium text-accent-400 hover:text-accent-300">Sign up</Link></>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
