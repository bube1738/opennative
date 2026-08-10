import { Cpu, Zap, Brain, Rocket, Network, TrendingUp, FlaskConical, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Starfield } from '@/components/Starfield';

export function InnovationPage() {
  const experiments = [
    { icon: Zap, title: 'Agentic Systems', desc: 'Autonomous agents that plan, act, and ship work without step-by-step instruction. We explore how agents can own entire workflows end-to-end.', stage: 'Active' },
    { icon: Brain, title: 'Generative Interfaces', desc: 'UI that builds itself from intent — the line between a prompt and a finished product disappears. The foundation of what Gloppi is becoming.', stage: 'Shipping' },
    { icon: Cpu, title: 'Edge Intelligence', desc: 'Models that run close to the user — fast, private, and resilient by design. Intelligence without the round-trip.', stage: 'Research' },
    { icon: TrendingUp, title: 'Commerce AI', desc: 'Marketplaces that learn what people need before they search for it. Predictive, personal commerce powered by behavioral models.', stage: 'Research' },
    { icon: Network, title: 'Autonomous Infrastructure', desc: 'Systems that provision, heal, and scale themselves. The next layer of digital infrastructure, built to run itself.', stage: 'Exploration' },
    { icon: Rocket, title: 'Native AI Products', desc: 'Products designed from first principles for an AI-native world — not legacy software with AI bolted on.', stage: 'Active' },
  ];

  return (
    <>
      <section className="relative overflow-hidden pt-36 pb-20">
        <Starfield density={120} />
        <div className="absolute inset-0 bg-aurora opacity-70" />
        <div className="absolute inset-0 bg-grid-faint bg-grid opacity-[0.12] mask-fade-b" />
        <div className="container-x relative">
          <span className="eyebrow animate-fade-in"><FlaskConical className="h-3.5 w-3.5" /> Innovation Lab</span>
          <h1 className="mt-6 max-w-4xl animate-fade-in-up text-balance font-display text-5xl font-bold text-white sm:text-6xl">
            Where we bet on <span className="text-gradient-accent">what's next</span>
          </h1>
          <p className="mt-7 max-w-2xl animate-fade-in-up text-lg text-slate-300 [animation-delay:120ms]">
            The Innovation Lab is where Open Native explores the technologies that will define the next
            decade. We prototype aggressively, ship early, and let the best ideas graduate into full
            companies.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {experiments.map((e, i) => (
              <div key={e.title} className="card card-hover group p-7 animate-fade-in-up" style={{ animationDelay: `${i * 80}ms` }}>
                <div className="flex items-center justify-between">
                  <div className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 bg-gradient-to-br from-accent-500/20 to-primary-700/10 text-accent-400 transition group-hover:scale-110">
                    <e.icon className="h-6 w-6" />
                  </div>
                  <span className={`chip ${e.stage === 'Shipping' ? 'border-success-500/30 text-success-400' : e.stage === 'Active' ? 'border-accent-400/30 text-accent-400' : ''}`}>
                    {e.stage}
                  </span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-white">{e.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{e.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section bg-ink-950">
        <div className="container-x">
          <div className="grid gap-12 lg:grid-cols-3">
            {[
              { step: '01', title: 'Explore', desc: 'We identify technologies and problems worth pursuing — the ones that will matter in five years, not five months.' },
              { step: '02', title: 'Prototype', desc: 'We build fast, ship to real users, and learn. Most experiments fail. The ones that work earn real investment.' },
              { step: '03', title: 'Graduate', desc: 'The best experiments become full companies under Open Native — like NikkoMart and Gloppi did.' },
            ].map((s) => (
              <div key={s.step} className="relative">
                <span className="font-display text-5xl font-bold text-white/10">{s.step}</span>
                <h3 className="mt-3 text-xl font-semibold text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div className="card relative overflow-hidden p-10 text-center sm:p-16">
            <div className="absolute inset-0 bg-radial-glow opacity-50" />
            <div className="relative">
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">Read our latest thinking</h2>
              <p className="mx-auto mt-4 max-w-xl text-slate-400">Insights from the lab, straight to your feed.</p>
              <Link to="/blog" className="btn-accent mt-8">Visit the blog <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
