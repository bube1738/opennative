import { useEffect, useMemo, useState } from 'react';
import { Search, Loader2, Tag as TagIcon, Filter, X } from 'lucide-react';
import { supabase, type Post, type Category, type Tag } from '@/lib/supabase';
import { PostCard } from '@/components/PostCard';
import { Starfield } from '@/components/Starfield';

export function BlogListPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const [{ data: postData }, { data: catData }, { data: tagData }] = await Promise.all([
        supabase
          .from('posts')
          .select('*, category:categories(*), author:profiles!posts_author_id_fkey(id, full_name, avatar_url, email), tags:post_tags(tag:tags(*))')
          .eq('status', 'published')
          .order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('name'),
        supabase.from('tags').select('*').order('name'),
      ]);
      if (postData) setPosts(postData.map((p: any) => ({ ...p, tags: p.tags?.map((t: any) => t.tag).filter(Boolean) ?? [] })));
      if (catData) setCategories(catData);
      if (tagData) setTags(tagData);
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    return posts.filter((p) => {
      if (activeCategory && p.category?.slug !== activeCategory) return false;
      if (activeTag && !p.tags?.some((t) => t.slug === activeTag)) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          p.title.toLowerCase().includes(q) ||
          p.excerpt?.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [posts, activeCategory, activeTag, search]);

  const featured = filtered.filter((p) => p.featured);
  const rest = filtered.filter((p) => !p.featured);

  return (
    <>
      <section className="relative overflow-hidden pt-36 pb-12">
        <Starfield density={80} />
        <div className="absolute inset-0 bg-aurora opacity-60" />
        <div className="container-x relative">
          <span className="eyebrow animate-fade-in"><TagIcon className="h-3.5 w-3.5" /> The Blog</span>
          <h1 className="mt-6 max-w-3xl animate-fade-in-up font-display text-5xl font-bold text-white sm:text-6xl">
            Notes on the <span className="text-gradient-accent">future</span>
          </h1>
          <p className="mt-5 max-w-xl animate-fade-in-up text-lg text-slate-300 [animation-delay:120ms]">
            Insights on AI, infrastructure, commerce, and the platforms we're building at Open Native.
          </p>

          <div className="mt-8 max-w-xl">
            <div className="relative">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input pl-11"
                placeholder="Search articles…"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="pb-32">
        <div className="container-x">
          {/* Filters */}
          <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-slate-500"><Filter className="h-3.5 w-3.5" /> Categories</span>
              <button
                onClick={() => setActiveCategory(null)}
                className={`chip transition ${!activeCategory ? 'border-accent-400/40 text-accent-400' : 'hover:border-white/25'}`}
              >
                All
              </button>
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setActiveCategory(activeCategory === c.slug ? null : c.slug)}
                  className={`chip transition ${activeCategory === c.slug ? 'border-accent-400/40 text-accent-400' : 'hover:border-white/25'}`}
                >
                  {c.name}
                </button>
              ))}
            </div>
            {(activeCategory || activeTag || search) && (
              <button
                onClick={() => { setActiveCategory(null); setActiveTag(null); setSearch(''); }}
                className="text-xs text-slate-400 transition hover:text-white"
              >
                Clear filters
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-accent-400" /></div>
          ) : filtered.length === 0 ? (
            <div className="card p-16 text-center">
              <p className="text-slate-400">No articles found. Try a different search or filter.</p>
            </div>
          ) : (
            <>
              {featured.length > 0 && !search && !activeCategory && !activeTag && (
                <div className="mb-8">
                  <PostCard post={featured[0]} featured />
                </div>
              )}
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {rest.map((p) => <PostCard key={p.id} post={p} />)}
              </div>
            </>
          )}

          {/* Tags */}
          {tags.length > 0 && (
            <div className="mt-16 border-t border-white/10 pt-10">
              <p className="text-xs uppercase tracking-wider text-slate-500">Browse by tag</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {tags.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setActiveTag(activeTag === t.slug ? null : t.slug)}
                    className={`chip transition ${activeTag === t.slug ? 'border-accent-400/40 text-accent-400' : 'hover:border-white/25'}`}
                  >
                    #{t.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
