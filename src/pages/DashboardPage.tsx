import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Heart, MessageCircle, Pencil, Trash2, Plus, Eye, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { supabase, type Post } from '@/lib/supabase';
import { formatDate, initials } from '@/lib/utils';

type Tab = 'overview' | 'posts' | 'liked';

export function DashboardPage() {
  const { user, profile } = useAuth();
  const [tab, setTab] = useState<Tab>('overview');
  const [posts, setPosts] = useState<Post[]>([]);
  const [likedPosts, setLikedPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ posts: 0, views: 0, likes: 0, comments: 0 });

  useEffect(() => {
    if (!user) return;
    (async () => {
      setLoading(true);
      const { data: myPosts } = await supabase
        .from('posts')
        .select('*, category:categories(*), author:profiles!posts_author_id_fkey(id, full_name, avatar_url, email)')
        .eq('author_id', user.id)
        .order('created_at', { ascending: false });
      if (myPosts) setPosts(myPosts as unknown as Post[]);

      const { data: likes } = await supabase
        .from('likes')
        .select('post:posts(*, category:categories(*), author:profiles!posts_author_id_fkey(id, full_name, avatar_url, email))')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (likes) setLikedPosts(likes.map((l: any) => l.post).filter(Boolean) as Post[]);

      const totalViews = (myPosts || []).reduce((sum: number, p: any) => sum + (p.view_count || 0), 0);
      const postIds = (myPosts || []).map((p: any) => p.id);
      let likeCount = 0;
      let commentCount = 0;
      if (postIds.length) {
        const { count: lc } = await supabase.from('likes').select('*', { count: 'exact', head: true }).in('post_id', postIds);
        const { count: cc } = await supabase.from('comments').select('*', { count: 'exact', head: true }).in('post_id', postIds);
        likeCount = lc || 0;
        commentCount = cc || 0;
      }
      setStats({ posts: myPosts?.length || 0, views: totalViews, likes: likeCount, comments: commentCount });
      setLoading(false);
    })();
  }, [user]);

  const deletePost = async (id: string) => {
    if (!confirm('Delete this post? This cannot be undone.')) return;
    await supabase.from('posts').delete().eq('id', id);
    setPosts((p) => p.filter((x) => x.id !== id));
  };

  return (
    <div className="container-x py-32">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="" className="h-14 w-14 rounded-2xl object-cover" />
          ) : (
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-accent-500 to-primary-700 font-bold text-white">
              {initials(profile?.full_name)}
            </div>
          )}
          <div>
            <h1 className="font-display text-2xl font-semibold text-white">Welcome back, {profile?.full_name?.split(' ')[0] || 'there'}</h1>
            <p className="text-sm text-slate-400">{profile?.email}</p>
          </div>
        </div>
        <Link to="/blog/new" className="btn-accent"><Plus className="h-4 w-4" /> New post</Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={FileText} label="Posts" value={stats.posts} />
        <StatCard icon={Eye} label="Total views" value={stats.views} />
        <StatCard icon={Heart} label="Likes received" value={stats.likes} />
        <StatCard icon={MessageCircle} label="Comments" value={stats.comments} />
      </div>

      <div className="mt-10 flex gap-2 border-b border-white/10">
        {(['overview', 'posts', 'liked'] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`relative px-4 py-3 text-sm font-medium capitalize transition ${tab === t ? 'text-white' : 'text-slate-400 hover:text-white'}`}
          >
            {t === 'posts' ? 'My posts' : t}
            {tab === t && <span className="absolute inset-x-0 -bottom-px h-px bg-accent-400" />}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-accent-400" /></div>
        ) : tab === 'overview' ? (
          <Overview posts={posts} />
        ) : tab === 'posts' ? (
          <PostsList posts={posts} onDelete={deletePost} />
        ) : (
          <LikedPosts posts={likedPosts} />
        )}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }: { icon: any; label: string; value: number }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <Icon className="h-5 w-5 text-accent-400" />
        <span className="font-display text-2xl font-semibold text-white">{value}</span>
      </div>
      <p className="mt-2 text-xs uppercase tracking-wider text-slate-500">{label}</p>
    </div>
  );
}

function Overview({ posts }: { posts: Post[] }) {
  const recent = posts.slice(0, 3);
  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h3 className="text-lg font-semibold text-white">Recent activity</h3>
        {recent.length === 0 ? (
          <div className="mt-4 rounded-xl border border-dashed border-white/10 p-8 text-center">
            <AlertCircle className="mx-auto h-6 w-6 text-slate-500" />
            <p className="mt-3 text-sm text-slate-400">You haven't written anything yet.</p>
            <Link to="/blog/new" className="btn-accent mt-4">Write your first post</Link>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {recent.map((p) => (
              <Link key={p.id} to={`/blog/${p.slug}`} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4 transition hover:border-white/15 hover:bg-white/[0.04]">
                <div>
                  <p className="font-medium text-white">{p.title}</p>
                  <p className="text-xs text-slate-500">{formatDate(p.created_at)} · <span className="capitalize">{p.status}</span></p>
                </div>
                <span className="chip capitalize">{p.status}</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function PostsList({ posts, onDelete }: { posts: Post[]; onDelete: (id: string) => void }) {
  if (posts.length === 0) {
    return (
      <div className="card p-12 text-center">
        <FileText className="mx-auto h-8 w-8 text-slate-500" />
        <p className="mt-4 text-slate-400">No posts yet. Start writing to see them here.</p>
        <Link to="/blog/new" className="btn-accent mt-6"><Plus className="h-4 w-4" /> Create a post</Link>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {posts.map((p) => (
        <div key={p.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <Link to={`/blog/${p.slug}`} className="font-medium text-white hover:text-accent-300">{p.title}</Link>
            <p className="mt-1 text-xs text-slate-500">{formatDate(p.created_at)} · {p.view_count} views</p>
          </div>
          <div className="flex items-center gap-2">
            <span className={`chip capitalize ${p.status === 'published' ? 'border-success-500/30 text-success-400' : p.status === 'pending' ? 'border-warning-500/30 text-warning-400' : p.status === 'rejected' ? 'border-error-500/30 text-error-400' : ''}`}>
              {p.status}
            </span>
            <Link to={`/blog/edit/${p.id}`} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-accent-400/40 hover:text-accent-400" aria-label="Edit">
              <Pencil className="h-4 w-4" />
            </Link>
            <button onClick={() => onDelete(p.id)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-error-500/40 hover:text-error-400" aria-label="Delete">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function LikedPosts({ posts }: { posts: Post[] }) {
  if (posts.length === 0) {
    return (
      <div className="card p-12 text-center">
        <Heart className="mx-auto h-8 w-8 text-slate-500" />
        <p className="mt-4 text-slate-400">Posts you like will appear here.</p>
        <Link to="/blog" className="btn-ghost mt-6">Browse the blog</Link>
      </div>
    );
  }
  return (
    <div className="space-y-3">
      {posts.map((p) => (
        <Link key={p.id} to={`/blog/${p.slug}`} className="card flex items-center justify-between p-5 transition hover:border-white/20">
          <div>
            <p className="font-medium text-white">{p.title}</p>
            <p className="text-xs text-slate-500">{formatDate(p.created_at)}</p>
          </div>
          <Heart className="h-5 w-5 fill-error-500 text-error-500" />
        </Link>
      ))}
    </div>
  );
}
