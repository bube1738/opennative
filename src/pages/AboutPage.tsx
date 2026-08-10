import { Brain, Code2, Network, Rocket, Globe, Target, Eye, Heart, Building2, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Starfield } from '@/components/Starfield';

export function AboutPage() {
  return (
    <>
      <section className="relative overflow-hidden pt-36 pb-20">
        <Starfield density={100} />
        <div className="absolute inset-0 bg-aurora opacity-70" />
        <div className="container-x relative">
          <span className="eyebrow animate-fade-in"><Globe className="h-3.5 w-3.5" /> About Open Native</span>
          <h1 className="mt-6 max-w-4xl animate-fade-in-up text-balance font-display text-5xl font-bold text-white sm:text-6xl">
            Building the future, <span className="text-gradient-accent">natively</span>
          </h1>
          <p className="mt-7 max-w-2xl animate-fade-in-up text-lg text-slate-300 [animation-delay:120ms]">
            Open Native is a global technology holding company focused on artificial intelligence,
            software engineering, digital infrastructure, and future technology. We build, invest in,
            and operate platforms that shape how people create, trade, and interact online.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div className="grid gap-6 lg:grid-cols-3">
            <ValueCard icon={Target} title="Mission" desc="To make advanced technology feel native — intuitive, powerful, and accessible to everyone, everywhere." />
            <ValueCard icon={Eye} title="Vision" desc="A world where intelligent platforms handle the complexity, so people can focus on what they're building." />
            <ValueCard icon={Heart} title="Values" desc="Build with rigor. Ship with conviction. Earn trust through transparency. Stay curious about what's next." />
          </div>
        </div>
      </section>

      <section className="section bg-ink-950">
        <div className="container-x">
          <div className="mx-auto max-w-3xl text-center">
            <span className="eyebrow justify-center"><Building2 className="h-3.5 w-3.5" /> What we do</span>
            <h2 className="mt-5 text-4xl font-semibold text-white sm:text-5xl">Four focus areas, one thesis</h2>
          </div>
          <div className="mt-16 grid gap-6 sm:grid-cols-2">
            <FocusCard icon={Brain} title="Artificial Intelligence" desc="From generative interfaces to agentic systems, we build AI that creates real products — not just demos." />
            <FocusCard icon={Code2} title="Software Engineering" desc="We architect and ship production systems — consumer apps, internal tools, and the platforms beneath them." />
            <FocusCard icon={Network} title="Digital Infrastructure" desc="Foundational layers that make commerce, identity, and creation faster and safer on the web." />
            <FocusCard icon={Rocket} title="Future Technology" desc="Long-horizon bets on the technologies that will define the next decade of human-computer interaction." />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container-x">
          <div className="card relative overflow-hidden p-10 text-center sm:p-16">
            <div className="absolute inset-0 bg-radial-glow opacity-50" />
            <div className="relative">
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">Explore our companies</h2>
              <p className="mx-auto mt-4 max-w-xl text-slate-400">See the platforms we're building across commerce and AI.</p>
              <Link to="/companies" className="btn-accent mt-8">View companies <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function ValueCard({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div className="card card-hover p-8">
      <div className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 bg-accent-500/10 text-accent-400">
        <Icon className="h-6 w-6" />
      </div>
      <h3 className="mt-5 text-xl font-semibold text-white">{title}</h3>
      <p className="mt-3 text-sm leading-relaxed text-slate-400">{desc}</p>
    </div>
  );
}

function FocusCard({ icon: Icon, title, desc }: { icon: any; title: string; desc: string }) {
  return (
    <div className="card card-hover group p-8">
      <div className="flex items-center gap-4">
        <div className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 bg-gradient-to-br from-accent-500/20 to-primary-700/10 text-accent-400 transition group-hover:scale-110">
          <Icon className="h-6 w-6" />
        </div>
        <h3 className="text-xl font-semibold text-white">{title}</h3>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-slate-400">{desc}</p>
    </div>
  );
}
