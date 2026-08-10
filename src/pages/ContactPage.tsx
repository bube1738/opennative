import { useState } from 'react';
import { Mail, User, MessageSquare, Send, CheckCircle2, Loader2, AlertCircle, Phone } from 'lucide-react';
import { Starfield } from '@/components/Starfield';
import { supabase, WHATSAPP_DISPLAY, WHATSAPP_LINK } from '@/lib/supabase';

export function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'done' | 'error'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setStatus('idle');
    const { error } = await supabase.from('contact_messages').insert(form);
    if (error) {
      setStatus('error');
    } else {
      setStatus('done');
      setForm({ name: '', email: '', subject: '', message: '' });
    }
    setLoading(false);
  };

  return (
    <>
      <section className="relative overflow-hidden pt-36 pb-20">
        <Starfield density={100} />
        <div className="absolute inset-0 bg-aurora opacity-70" />
        <div className="container-x relative">
          <span className="eyebrow animate-fade-in"><Mail className="h-3.5 w-3.5" /> Contact</span>
          <h1 className="mt-6 max-w-3xl animate-fade-in-up text-balance font-display text-5xl font-bold text-white sm:text-6xl">
            Let's build something <span className="text-gradient-accent">together</span>
          </h1>
          <p className="mt-7 max-w-2xl animate-fade-in-up text-lg text-slate-300 [animation-delay:120ms]">
            Whether you're a partner, investor, vendor, or curious mind — we'd love to hear from you.
          </p>
        </div>
      </section>

      <section className="section pt-0">
        <div className="container-x">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
            {/* Info */}
            <div className="space-y-5">
              <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="card card-hover group block p-7">
                <div className="flex items-center gap-4">
                  <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#25D366] text-white">
                    <svg viewBox="0 0 32 32" className="h-6 w-6 fill-current"><path d="M16.003 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.6 4.47 1.73 6.4L3.2 28.8l6.55-1.72a12.76 12.76 0 0 0 6.25 1.6h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.63-3.75-9.05a12.72 12.72 0 0 0-9.06-3.43z"/></svg>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-500">WhatsApp Support</p>
                    <p className="mt-1 font-semibold text-white">{WHATSAPP_DISPLAY}</p>
                    <p className="mt-1 text-sm text-accent-400 group-hover:text-accent-300">Open chat →</p>
                  </div>
                </div>
              </a>

              <div className="card p-7">
                <div className="flex items-center gap-4">
                  <div className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 bg-white/5 text-accent-400">
                    <Phone className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-500">Phone</p>
                    <p className="mt-1 font-semibold text-white">{WHATSAPP_DISPLAY}</p>
                  </div>
                </div>
              </div>

              <div className="card p-7">
                <div className="flex items-center gap-4">
                  <div className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 bg-white/5 text-accent-400">
                    <Mail className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wider text-slate-500">General inquiries</p>
                    <p className="mt-1 font-semibold text-white">Reach us via the form</p>
                    <p className="mt-1 text-sm text-slate-400">We respond within 1–2 business days.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <div className="card p-8 sm:p-10">
              <h2 className="font-display text-2xl font-semibold text-white">Send us a message</h2>
              <p className="mt-2 text-sm text-slate-400">Fill out the form and we'll get back to you shortly.</p>

              {status === 'done' && (
                <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-success-500/30 bg-success-500/10 p-4 text-sm text-success-400">
                  <CheckCircle2 className="h-5 w-5" /> Message sent. We'll be in touch soon.
                </div>
              )}
              {status === 'error' && (
                <div className="mt-6 flex items-center gap-2.5 rounded-xl border border-error-500/30 bg-error-500/10 p-4 text-sm text-error-400">
                  <AlertCircle className="h-5 w-5" /> Something went wrong. Please try again or message us on WhatsApp.
                </div>
              )}

              <form onSubmit={submit} className="mt-6 space-y-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="label">Name</label>
                    <div className="relative">
                      <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input pl-10" placeholder="Your name" required />
                    </div>
                  </div>
                  <div>
                    <label className="label">Email</label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                      <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input pl-10" placeholder="you@email.com" required />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="label">Subject</label>
                  <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="input" placeholder="What's this about?" />
                </div>
                <div>
                  <label className="label">Message</label>
                  <div className="relative">
                    <MessageSquare className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                    <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} rows={5} className="input resize-none pl-10" placeholder="Tell us more…" required />
                  </div>
                </div>
                <button type="submit" disabled={loading} className="btn-accent w-full py-3.5">
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-4 w-4" /> Send message</>}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
