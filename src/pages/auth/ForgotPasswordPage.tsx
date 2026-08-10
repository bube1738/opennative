import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowRight, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Starfield } from '@/components/Starfield';

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSuccess('Password reset link sent. Check your email to continue.');
    } catch (err: any) {
      setError(err.message || 'Something went wrong.');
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
          <span className="font-display text-2xl font-semibold text-white">Open<span className="text-accent-400">Native</span></span>
        </Link>
        <div className="card p-8 sm:p-10">
          <h1 className="text-center font-display text-2xl font-semibold text-white">Reset your password</h1>
          <p className="mt-2 text-center text-sm text-slate-400">Enter your email and we'll send you a secure link to reset your password.</p>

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
            <div>
              <label className="label" htmlFor="email">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input pl-10" placeholder="you@email.com" required />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-accent w-full py-3.5">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <>Send reset link <ArrowRight className="h-4 w-4" /></>}
            </button>
          </form>
          <p className="mt-6 text-center text-sm text-slate-400"><Link to="/login" className="font-medium text-accent-400 hover:text-accent-300">Back to sign in</Link></p>
        </div>
      </div>
    </div>
  );
}
