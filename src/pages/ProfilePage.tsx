import { useState } from 'react';
import { User, Mail, Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { initials } from '@/lib/utils';

export function ProfilePage() {
  const { profile, user, refreshProfile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSaved(false);
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: fullName, bio, avatar_url: avatarUrl, updated_at: new Date().toISOString() })
      .eq('id', user!.id);
    if (error) {
      setError(error.message);
    } else {
      setSaved(true);
      await refreshProfile();
      setTimeout(() => setSaved(false), 3000);
    }
    setLoading(false);
  };

  return (
    <div className="container-x py-32">
      <div className="mx-auto max-w-2xl">
        <h1 className="font-display text-3xl font-semibold text-white">Your profile</h1>
        <p className="mt-2 text-slate-400">Manage how you appear across Open Native.</p>

        <div className="mt-8 card p-8">
          <div className="flex items-center gap-5">
            {avatarUrl ? (
              <img src={avatarUrl} alt="" className="h-20 w-20 rounded-2xl object-cover" />
            ) : (
              <div className="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br from-accent-500 to-primary-700 text-xl font-bold text-white">
                {initials(fullName)}
              </div>
            )}
            <div>
              <p className="text-lg font-semibold text-white">{fullName || 'Your name'}</p>
              <p className="text-sm text-slate-400">{user?.email}</p>
              <span className="chip mt-2 capitalize">{profile?.role}</span>
            </div>
          </div>

          {error && (
            <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-error-500/30 bg-error-500/10 p-3.5 text-sm text-error-400">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> <span>{error}</span>
            </div>
          )}
          {saved && (
            <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-success-500/30 bg-success-500/10 p-3.5 text-sm text-success-400">
              <CheckCircle2 className="h-4 w-4" /> Profile updated.
            </div>
          )}

          <form onSubmit={handleSave} className="mt-6 space-y-5">
            <div>
              <label className="label">Avatar URL</label>
              <input value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} className="input" placeholder="https://…" />
            </div>
            <div>
              <label className="label">Full name</label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input value={fullName} onChange={(e) => setFullName(e.target.value)} className="input pl-10" placeholder="Your name" />
              </div>
            </div>
            <div>
              <label className="label">Email</label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                <input value={user?.email || ''} disabled className="input pl-10 opacity-60" />
              </div>
            </div>
            <div>
              <label className="label">Bio</label>
              <textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={4} className="input resize-none" placeholder="Tell us about yourself" />
            </div>
            <button type="submit" disabled={loading} className="btn-accent">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Save className="h-4 w-4" /> Save changes</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
