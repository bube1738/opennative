import { Link } from 'react-router-dom';
import { Mail, ArrowRight, CheckCircle2 } from 'lucide-react';
import { Starfield } from '@/components/Starfield';
import { useAuth } from '@/context/AuthContext';

export function VerifyEmailPage() {
  const { user } = useAuth();
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink-900 px-5 py-24">
      <Starfield density={100} />
      <div className="absolute inset-0 bg-aurora opacity-70" />
      <div className="relative z-10 w-full max-w-md text-center">
        <Link to="/" className="mb-8 flex items-center justify-center gap-2.5">
          <span className="font-display text-2xl font-semibold text-white">Open<span className="text-accent-400">Native</span></span>
        </Link>
        <div className="card p-10">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-accent-400/30 bg-accent-500/10">
            <Mail className="h-8 w-8 text-accent-400" />
          </div>
          <h1 className="mt-6 font-display text-2xl font-semibold text-white">Verify your email</h1>
          <p className="mt-3 text-sm text-slate-400">
            We sent a verification link to {user?.email || 'your email'}. Click the link in the message
            to activate your account, then sign in.
          </p>
          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-success-400">
            <CheckCircle2 className="h-4 w-4" /> Account created successfully
          </div>
          <Link to="/login" className="btn-accent mt-8 w-full">Continue to sign in <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </div>
    </div>
  );
}
