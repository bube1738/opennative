import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Sparkles, Cpu, Rocket, Globe, Zap, Brain, Code2, Network,
  ShoppingBag, Bot, TrendingUp, Users, Building2, Mail, Send, CheckCircle2,
  Quote,
} from 'lucide-react';
import { Starfield } from '@/components/Starfield';
import { PostCard } from '@/components/PostCard';
import { supabase, WHATSAPP_DISPLAY, WHATSAPP_LINK, type Post } from '@/lib/supabase';

export function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [email, setEmail] = useState('');
  const [subStatus, setSubStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');

  useEffect(() => {
    supabase
      .from('posts')
      .select('*, category:categories(*), author:profiles!posts_author_id_fkey(id, full_name, avatar_url, email), tags:post_tags(tag:tags(*))')
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(3)
      .then(({ data }) => {
        if (data) {
          setPosts(
            data.map((p: any) => ({
              ...p,
              tags: p.tags?.map((t: any) => t.tag).filter(Boolean) ?? [],
            }))
          );
        }
      });
  }, []);

  const subscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubStatus('loading');
    const { error } = await supabase.from('newsletter_subscribers').insert({ email });
    if (error) {
      setSubStatus(error.code === '23505' ? 'done' : 'error');
      return;
    }
    setSubStatus('done');
    setEmail('');
  };

  return (
    <>
      <Hero />
      <AboutSection />
      <CompaniesSection />
      <InnovationSection />
      <BlogPreview posts={posts} />
      <FounderSection />
      <ContactSection />
      <NewsletterSection email={email} setEmail={setEmail} status={subStatus} subscribe={subscribe} />
    </>
  );
}

/* ============== HERO ============== */
function Hero() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden pt-24">
      <Starfield density={140} />
      <div className="absolute inset-0 bg-aurora opacity-80" />
      <div className="absolute inset-0 bg-grid-faint bg-grid opacity-[0.15] mask-fade-b" />

      <Planet />

      <div className="container-x relative z-10 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <span className="eyebrow animate-fade-in-down">
            <Sparkles className="h-3.5 w-3.5" />
            Global Technology Holding Company
          </span>

          <h1 className="mt-6 animate-fade-in-up text-balance font-display text-5xl font-bold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
            Building The Future
            <br />
            <span className="text-gradient-accent">Through Technology</span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl animate-fade-in-up text-balance text-lg leading-relaxed text-slate-300 [animation-delay:120ms]">
            Open Native builds intelligent platforms that shape the future of commerce, artificial
            intelligence, and software innovation.
          </p>

          <div className="mt-10 flex animate-fade-in-up flex-col items-center justify-center gap-4 [animation-delay:200ms] sm:flex-row">
            <Link to="/companies" className="btn-accent px-7 py-3.5 text-base">
              Explore Our Companies <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/contact" className="btn-ghost px-7 py-3.5 text-base">
              Contact Us
            </Link>
          </div>

          <div className="mt-20 flex animate-fade-in flex-wrap items-center justify-center gap-x-10 gap-y-4 text-xs text-slate-500 [animation-delay:400ms]">
            <Stat value="AI" label="Artificial Intelligence" />
            <Divider />
            <Stat value="Commerce" label="Campus Marketplaces" />
            <Divider />
            <Stat value="Infrastructure" label="Digital Systems" />
            <Divider />
            <Stat value="Innovation" label="Future Technology" />
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
        <div className="flex h-10 w-6 items-start justify-center rounded-full border border-white/20 p-1.5">
          <span className="h-2 w-1 animate-bounce rounded-full bg-accent-400" />
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <p className="font-display text-sm font-semibold text-white">{value}</p>
      <p className="mt-0.5 text-[11px] uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}
function Divider() {
  return <span className="hidden h-8 w-px bg-white/10 sm:block" />;
}

function Planet() {
  return (
    <div className="pointer-events-none absolute right-[-10%] top-1/2 hidden -translate-y-1/2 lg:block">
      <div className="relative h-[520px] w-[520px] animate-float-slow">
        <div className="absolute inset-0 rounded-full bg-gradient-to-br from-primary-700/30 via-accent-600/20 to-transparent blur-3xl" />
        <div className="absolute inset-12 rounded-full border border-white/10" />
        <div className="absolute inset-20 rounded-full border border-white/5" />
        <div className="absolute inset-0 animate-spin-slow rounded-full border border-accent-400/20" />
        <div
          className="absolute inset-8 animate-spin-slow rounded-full border-2 border-dashed border-accent-400/10"
          style={{ animationDirection: 'reverse', animationDuration: '40s' }}
        />
        <div className="absolute left-1/2 top-1/2 h-28 w-28 -translate-x-1/2 -translate-y-1/2 animate-pulse-glow rounded-full bg-gradient-to-br from-accent-400 to-primary-700 shadow-[0_0_80px_rgba(56,189,248,0.5)]" />
      </div>
    </div>
  );
}

/* ============== ABOUT ============== */
function AboutSection() {
  const pillars = [
    { icon: Brain, title: 'Artificial Intelligence', desc: 'Research and platforms that turn language, vision, and data into intelligent products.' },
    { icon: Code2, title: 'Software Engineering', desc: 'Systems built to scale — from consumer apps to the infrastructure that powers them.' },
    { icon: Network, title: 'Digital Infrastructure', desc: 'Foundational layers that make commerce and creation faster, safer, and native to the web.' },
    { icon: Rocket, title: 'Future Technology', desc: 'Bets on the next decade — agentic systems, autonomous platforms, and beyond.' },
  ];

  return (
    <section className="section">
      <div className="container-x">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow"><Globe className="h-3.5 w-3.5" /> About Open Native</span>
          <h2 className="mt-5 text-balance text-4xl font-semibold text-white sm:text-5xl">
            A holding company for the <span className="text-gradient-accent">intelligent era</span>
          </h2>
          <p className="mt-6 text-lg leading-relaxed text-slate-400">
            Open Native is a global technology holding company focused on artificial intelligence,
            software engineering, digital infrastructure, and future technology. We build and grow
            platforms that define how people create, trade, and interact online.
          </p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((p, i) => (
            <div
              key={p.title}
              className="card card-hover group p-7 animate-fade-in-up"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="grid h-12 w-12 place-items-center rounded-xl border border-white/10 bg-gradient-to-br from-accent-500/20 to-primary-700/10 text-accent-400 transition group-hover:scale-110">
                <p.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-white">{p.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{p.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ============== COMPANIES ============== */
function CompaniesSection() {
  return (
    <section className="section relative overflow-hidden">
      <div className="absolute inset-0 bg-radial-glow opacity-50" />
      <div className="container-x relative">
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow"><Building2 className="h-3.5 w-3.5" /> Our Companies</span>
          <h2 className="mt-5 text-4xl font-semibold text-white sm:text-5xl">
            Platforms shaping <span className="text-gradient-accent">tomorrow</span>
          </h2>
          <p className="mt-6 text-lg text-slate-400">
            Two products. Two industries. One mission — to make powerful technology feel native.
          </p>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-2">
          <CompanyCard
            name="NikkoMart"
            tag="Campus Commerce"
            icon={ShoppingBag}
            description="A campus marketplace connecting students, buyers, and vendors. NikkoMart brings local commerce online — making it effortless to discover, buy, and sell within a campus community."
            features={['Student-to-vendor connections', 'Local marketplace discovery', 'Seamless campus commerce']}
            accent="from-emerald-500/20 to-teal-700/10"
            ring="from-emerald-400 to-teal-600"
          />
          <CompanyCard
            name="Gloppi"
            tag="AI Website Generation"
            icon={Bot}
            description="An AI platform that generates complete websites from natural language prompts. Describe what you want — Gloppi builds it, end to end."
            features={['Natural-language website generation', 'Complete, production-ready output', 'From idea to launch in minutes']}
            accent="from-accent-500/20 to-primary-700/10"
            ring="from-accent-400 to-primary-600"
          />
        </div>

        <div className="mt-12 text-center">
          <Link to="/companies" className="btn-ghost">
            Learn more about our companies <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function CompanyCard({
  name, tag, icon: Icon, description, features, accent, ring,
}: {
  name: string; tag: string; icon: any; description: string; features: string[]; accent: string; ring: string;
}) {
  return (
    <div className="card card-hover group relative overflow-hidden p-8 sm:p-10">
      <div className={`absolute -right-20 -top-20 h-60 w-60 rounded-full bg-gradient-to-br ${accent} blur-3xl transition group-hover:scale-125`} />
      <div className="relative">
        <div className="flex items-center justify-between">
          <div className={`grid h-14 w-14 place-items-center rounded-2xl border border-white/10 bg-gradient-to-br ${ring} text-white shadow-lg`}>
            <Icon className="h-7 w-7" />
          </div>
          <span className="chip">{tag}</span>
        </div>
        <h3 className="mt-6 font-display text-3xl font-semibold text-white">{name}</h3>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">{description}</p>
        <ul className="mt-6 space-y-2.5">
          {features.map((f) => (
            <li key={f} className="flex items-center gap-2.5 text-sm text-slate-300">
              <CheckCircle2 className="h-4 w-4 text-accent-400" /> {f}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ============== INNOVATION LAB ============== */
function InnovationSection() {
  const experiments = [
    { icon: Zap, title: 'Agentic Systems', desc: 'Autonomous agents that plan, act, and ship work without step-by-step instruction.' },
    { icon: Brain, title: 'Generative Interfaces', desc: 'UI that builds itself from intent — the line between prompt and product disappears.' },
    { icon: Cpu, title: 'Edge Intelligence', desc: 'Models that run close to the user — fast, private, and resilient by design.' },
    { icon: TrendingUp, title: 'Commerce AI', desc: 'Marketplaces that learn what people need before they search for it.' },
  ];
  return (
    <section className="section relative overflow-hidden bg-ink-950">
      <div className="absolute inset-0 bg-grid-faint bg-grid opacity-[0.08]" />
      <div className="container-x relative">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:items-center">
          <div>
            <span className="eyebrow"><Cpu className="h-3.5 w-3.5" /> Innovation Lab</span>
            <h2 className="mt-5 text-4xl font-semibold text-white sm:text-5xl">
              Where we bet on <span className="text-gradient-accent">what's next</span>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-slate-400">
              The Innovation Lab is where Open Native explores the technologies that will define the
              next decade. We prototype aggressively, ship early, and let the best ideas graduate into
              full companies.
            </p>
            <Link to="/innovation" className="btn-outline mt-8">
              Explore the lab <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {experiments.map((e, i) => (
              <div key={e.title} className="card card-hover group p-6 animate-fade-in-up" style={{ animationDelay: `${i * 100}ms` }}>
                <e.icon className="h-7 w-7 text-accent-400 transition group-hover:scale-110" />
                <h3 className="mt-4 text-lg font-semibold text-white">{e.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{e.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============== BLOG PREVIEW ============== */
function BlogPreview({ posts }: { posts: Post[] }) {
  return (
    <section className="section">
      <div className="container-x">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <span className="eyebrow"><Sparkles className="h-3.5 w-3.5" /> Latest from the blog</span>
            <h2 className="mt-5 text-4xl font-semibold text-white sm:text-5xl">
              Notes on the <span className="text-gradient-accent">future</span>
            </h2>
          </div>
          <Link to="/blog" className="btn-ghost">View all posts <ArrowRight className="h-4 w-4" /></Link>
        </div>

        {posts.length === 0 ? (
          <div className="mt-12 card p-12 text-center">
            <p className="text-slate-400">Articles are on the way. Check back soon for insights on AI, infrastructure, and the future of technology.</p>
            <Link to="/blog" className="btn-accent mt-6">Browse the blog</Link>
          </div>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
        )}
      </div>
    </section>
  );
}

/* ============== FOUNDER ============== */
function FounderSection() {
  return (
    <section className="section relative overflow-hidden bg-ink-950">
      <div className="absolute inset-0 bg-radial-glow opacity-40" />
      <div className="container-x relative">
        <div className="mx-auto max-w-5xl">
          <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.4fr]">
            <div className="relative mx-auto max-w-sm animate-scale-in">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-br from-accent-500/30 to-primary-700/20 blur-2xl" />
              <div className="relative overflow-hidden rounded-3xl border border-white/10">
                <img
                  src="https://i.ibb.co/MxvhqCyD/ih158x.jpg"
                  alt="Manufor Glory Ebube, Founder of Open Native"
                  className="aspect-[4/5] w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-950 to-transparent p-6">
                  <p className="font-display text-lg font-semibold text-white">Manufor Glory Ebube</p>
                  <p className="text-sm text-accent-400">Founder, Open Native</p>
                </div>
              </div>
            </div>

            <div>
              <span className="eyebrow"><Users className="h-3.5 w-3.5" /> Founder</span>
              <h2 className="mt-5 text-4xl font-semibold text-white sm:text-5xl">
                The vision behind <span className="text-gradient-accent">Open Native</span>
              </h2>
              <div className="mt-6 space-y-4 text-slate-300">
                <div className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                  <Quote className="absolute -top-3 left-5 h-6 w-6 text-accent-400" />
                  <p className="text-lg italic leading-relaxed text-slate-200">
                    "Technology should feel native — intuitive, powerful, and built for everyone. Open
                    Native exists to make the future accessible, one platform at a time."
                  </p>
                </div>
                <p className="leading-relaxed text-slate-400">
                  Manufor Glory Ebube founded Open Native with a conviction that the most important
                  companies of the next decade will be built at the intersection of artificial
                  intelligence and human experience. Under his leadership, Open Native has grown into a
                  holding company building platforms across commerce and AI — each designed to make
                  advanced technology feel effortless.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============== CONTACT ============== */
function ContactSection() {
  return (
    <section className="section">
      <div className="container-x">
        <div className="card relative overflow-hidden p-10 text-center sm:p-16">
          <div className="absolute inset-0 bg-aurora opacity-60" />
          <div className="relative">
            <span className="eyebrow justify-center"><Mail className="h-3.5 w-3.5" /> Contact</span>
            <h2 className="mt-5 text-4xl font-semibold text-white sm:text-5xl">
              Let's build something <span className="text-gradient-accent">together</span>
            </h2>
            <p className="mx-auto mt-5 max-w-xl text-slate-400">
              Whether you're a partner, investor, or curious mind — we'd love to hear from you. Reach
              out via WhatsApp or through our contact page.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <a href={WHATSAPP_LINK} target="_blank" rel="noopener noreferrer" className="btn-accent">
                <svg viewBox="0 0 32 32" className="h-5 w-5 fill-current"><path d="M16.003 3.2c-7.06 0-12.8 5.74-12.8 12.8 0 2.26.6 4.47 1.73 6.4L3.2 28.8l6.55-1.72a12.76 12.76 0 0 0 6.25 1.6h.01c7.06 0 12.8-5.74 12.8-12.8 0-3.42-1.33-6.63-3.75-9.05a12.72 12.72 0 0 0-9.06-3.43z"/></svg>
                {WHATSAPP_DISPLAY}
              </a>
              <Link to="/contact" className="btn-ghost">Contact page <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ============== NEWSLETTER ============== */
function NewsletterSection({
  email, setEmail, status, subscribe,
}: {
  email: string; setEmail: (v: string) => void;
  status: 'idle' | 'loading' | 'done' | 'error'; subscribe: (e: React.FormEvent) => void;
}) {
  return (
    <section className="section pt-0">
      <div className="container-x">
        <div className="card relative overflow-hidden p-10 sm:p-14">
          <div className="absolute -left-20 -top-20 h-60 w-60 rounded-full bg-accent-500/10 blur-3xl" />
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
            <div>
              <h2 className="text-3xl font-semibold text-white sm:text-4xl">Stay in orbit</h2>
              <p className="mt-3 text-slate-400">Get our latest thinking on AI, infrastructure, and the platforms we're building — delivered to your inbox.</p>
            </div>
            <div>
              {status === 'done' ? (
                <div className="flex items-center gap-3 rounded-2xl border border-success-500/30 bg-success-500/10 p-5 text-success-400">
                  <CheckCircle2 className="h-6 w-6" />
                  <div>
                    <p className="font-semibold text-white">You're subscribed</p>
                    <p className="text-sm text-slate-400">Welcome to the Open Native orbit.</p>
                  </div>
                </div>
              ) : (
                <form onSubmit={subscribe} className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    className="input flex-1"
                    required
                  />
                  <button type="submit" disabled={status === 'loading'} className="btn-accent">
                    <Send className="h-4 w-4" /> Subscribe
                  </button>
                </form>
              )}
              {status === 'error' && <p className="mt-2 text-xs text-error-400">Something went wrong. Please try again.</p>}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
