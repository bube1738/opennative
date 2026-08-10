import { Link } from 'react-router-dom';
import { ArrowRight, ShoppingBag, Bot, CheckCircle2, TrendingUp, Users, Zap, Globe } from 'lucide-react';
import { Starfield } from '@/components/Starfield';

export function CompaniesPage() {
  return (
    <>
      <section className="relative overflow-hidden pt-36 pb-20">
        <Starfield density={100} />
        <div className="absolute inset-0 bg-aurora opacity-70" />
        <div className="container-x relative">
          <span className="eyebrow animate-fade-in"><Globe className="h-3.5 w-3.5" /> Our Companies</span>
          <h1 className="mt-6 max-w-4xl animate-fade-in-up text-balance font-display text-5xl font-bold text-white sm:text-6xl">
            Platforms shaping <span className="text-gradient-accent">tomorrow</span>
          </h1>
          <p className="mt-7 max-w-2xl animate-fade-in-up text-lg text-slate-300 [animation-delay:120ms]">
            Two products. Two industries. One mission — to make powerful technology feel native.
          </p>
        </div>
      </section>

      {/* NikkoMart */}
      <section className="section">
        <div className="container-x">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="relative">
              <div className="absolute -inset-6 rounded-3xl bg-gradient-to-br from-emerald-500/20 to-teal-700/10 blur-2xl" />
              <div className="relative card overflow-hidden p-10">
                <div className="grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-gradient-to-br from-emerald-400 to-teal-600 text-white shadow-lg">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <h2 className="mt-6 font-display text-4xl font-semibold text-white">NikkoMart</h2>
                <span className="chip mt-3">Campus Marketplace</span>
                <p className="mt-5 text-slate-300">
                  A campus marketplace connecting students, buyers, and vendors. NikkoMart brings local
                  commerce online — making it effortless to discover, buy, and sell within a campus
                  community.
                </p>
                <ul className="mt-6 space-y-3">
                  {['Connect students with local vendors', 'Discover and buy within your campus', 'Seamless, trusted campus commerce'].map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className="grid gap-5">
              <FeatureRow icon={Users} title="Student & vendor connections" desc="A marketplace built around real campus communities — buyers and sellers in one place." />
              <FeatureRow icon={ShoppingBag} title="Discover and sell" desc="List products in minutes, browse what's available on your campus, and transact with confidence." />
              <FeatureRow icon={TrendingUp} title="Local commerce, online" desc="NikkoMart brings the energy of a campus market to the web — without losing the local trust." />
            </div>
          </div>
        </div>
      </section>

      {/* Gloppi */}
      <section className="section bg-ink-950">
        <div className="container-x">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="order-2 grid gap-5 lg:order-1">
              <FeatureRow icon={Bot} title="Natural-language generation" desc="Describe what you want in plain language. Gloppi understands and builds it." />
              <FeatureRow icon={Zap} title="Idea to launch in minutes" desc="Skip the templates and the code. From prompt to complete website, fast." />
              <FeatureRow icon={CheckCircle2} title="Production-ready output" desc="Gloppi doesn't just mock up — it generates websites you can actually use." />
            </div>
            <div className="order-1 relative lg:order-2">
              <div className="absolute -inset-6 rounded-3xl bg-gradient-to-br from-accent-500/20 to-primary-700/10 blur-2xl" />
              <div className="relative card overflow-hidden p-10">
                <div className="grid h-16 w-16 place-items-center rounded-2xl border border-white/10 bg-gradient-to-br from-accent-400 to-primary-600 text-white shadow-lg">
                  <Bot className="h-8 w-8" />
                </div>
                <h2 className="mt-6 font-display text-4xl font-semibold text-white">Gloppi</h2>
                <span className="chip mt-3">AI Website Generation</span>
                <p className="mt-5 text-slate-300">
                  An AI platform that generates complete websites from natural language prompts.
                  Describe what you want — Gloppi builds it, end to end.
                </p>
                <ul className="mt-6 space-y-3">
                  {['Generate complete websites from a prompt', 'From idea to launch in minutes', 'Production-ready, not just a mockup'].map((f) => (
                    <li key={f} className="flex items-center gap-2.5 text-sm text-slate-300">
                      <CheckCircle2 className="h-4 w-4 text-accent-400" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div className="card relative overflow-hidden p-10 text-center sm:p-16">
            <div className="absolute inset-0 bg-aurora opacity-60" />
            <div className="relative">
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">Want to build with us?</h2>
              <p className="mx-auto mt-4 max-w-xl text-slate-400">We're always exploring new platforms and partnerships.</p>
              <Link to="/contact" className="btn-accent mt-8">Get in touch <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function FeatureRow({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div className="card card-hover p-6">
      <div className="flex items-start gap-4">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/5 text-accent-400">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-semibold text-white">{title}</h3>
          <p className="mt-1 text-sm text-slate-400">{desc}</p>
        </div>
      </div>
    </div>
  );
}
