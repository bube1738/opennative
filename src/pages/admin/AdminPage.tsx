import { useEffect, useState } from 'react';
import {
  FileText, Users, MessageCircle, Tag, Inbox, Shield, Check, X, Star,
  Trash2, Loader2, Plus, Mail, Eye, EyeOff, AlertCircle, Pencil,
} from 'lucide-react';
import { supabase, type Post, type Comment, type Category, type Profile, type PostStatus, type ContactMessage } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { formatDate, formatDateTime, initials, slugify } from '@/lib/utils';

type Tab = 'overview' | 'posts' | 'comments' | 'users' | 'categories' | 'messages';

export function AdminPage() {
  const { profile } = useAuth();
  const [tab, setTab] = useState<Tab>('overview');
  const [loading, setLoading] = useState(true);

  const [posts, setPosts] = useState<Post[]>([]);
  const [comments, setComments] = useState<(Comment & { post?: { id: string; title: string; slug: string } })[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [stats, setStats] = useState({ posts: 0, pending: 0, users: 0, comments: 0, messages: 0, published: 0 });

  const loadAll = async () => {
    setLoading(true);
    const [p, c, u, cats, msgs] = await Promise.all([
      supabase.from('posts').select('*, category:categories(*), author:profiles!posts_author_id_fkey(id, full_name, avatar_url, email)').order('created_at', { ascending: false }),
      supabase.from('comments').select('*, author:profiles!comments_user_id_fkey(id, full_name, avatar_url), post:posts(id, title, slug)').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('name'),
      supabase.from('contact_messages').select('*').order('created_at', { ascending: false }),
    ]);
    if (p.data) setPosts(p.data as unknown as Post[]);
    if (c.data) setComments(c.data as unknown as Comment[]);
    if (u.data) setUsers(u.data as unknown as Profile[]);
    if (cats.data) setCategories(cats.data as unknown as Category[]);
    if (msgs.data) setMessages(msgs.data as unknown as ContactMessage[]);
    setStats({
      posts: p.data?.length || 0,
      pending: p.data?.filter((x: any) => x.status === 'pending').length || 0,
      published: p.data?.filter((x: any) => x.status === 'published').length || 0,
      users: u.data?.length || 0,
      comments: c.data?.length || 0,
      messages: msgs.data?.length || 0,
    });
    setLoading(false);
  };

  useEffect(() => { loadAll(); }, []);

  const tabs: { key: Tab; label: string; icon: any; badge?: number }[] = [
    { key: 'overview', label: 'Overview', icon: Shield },
    { key: 'posts', label: 'Posts', icon: FileText, badge: stats.pending },
    { key: 'comments', label: 'Comments', icon: MessageCircle },
    { key: 'users', label: 'Users', icon: Users },
    { key: 'categories', label: 'Categories', icon: Tag },
    { key: 'messages', label: 'Messages', icon: Inbox, badge: stats.messages },
  ];

  return (
    <div className="container-x py-28">
      <div className="flex items-center gap-3">
        <div className="grid h-11 w-11 place-items-center rounded-xl border border-accent-400/30 bg-accent-500/10 text-accent-400">
          <Shield className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-semibold text-white">Admin Console</h1>
          <p className="text-sm text-slate-400">Moderate content, manage users, and oversee the platform.</p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition ${tab === t.key ? 'text-white' : 'text-slate-400 hover:text-white'}`}
          >
            <t.icon className="h-4 w-4" /> {t.label}
            {!!t.badge && t.badge > 0 && (
              <span className="rounded-full bg-accent-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{t.badge}</span>
            )}
            {tab === t.key && <span className="absolute inset-x-0 -bottom-px h-px bg-accent-400" />}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-accent-400" /></div>
        ) : tab === 'overview' ? (
          <Overview stats={stats} />
        ) : tab === 'posts' ? (
          <PostsAdmin posts={posts} onUpdate={loadAll} />
        ) : tab === 'comments' ? (
          <CommentsAdmin comments={comments} onUpdate={loadAll} />
        ) : tab === 'users' ? (
          <UsersAdmin users={users} onUpdate={loadAll} />
        ) : tab === 'categories' ? (
          <CategoriesAdmin categories={categories} onUpdate={loadAll} />
        ) : (
          <MessagesAdmin messages={messages} onUpdate={loadAll} />
        )}
      </div>
    </div>
  );
}

function Overview({ stats }: { stats: any }) {
  const cards = [
    { label: 'Total posts', value: stats.posts, icon: FileText },
    { label: 'Pending review', value: stats.pending, icon: AlertCircle },
    { label: 'Published', value: stats.published, icon: Check },
    { label: 'Users', value: stats.users, icon: Users },
    { label: 'Comments', value: stats.comments, icon: MessageCircle },
    { label: 'Messages', value: stats.messages, icon: Inbox },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((c) => (
        <div key={c.label} className="card p-6">
          <div className="flex items-center justify-between">
            <c.icon className="h-5 w-5 text-accent-400" />
            <span className="font-display text-3xl font-semibold text-white">{c.value}</span>
          </div>
          <p className="mt-2 text-xs uppercase tracking-wider text-slate-500">{c.label}</p>
        </div>
      ))}
    </div>
  );
}

function PostsAdmin({ posts, onUpdate }: { posts: Post[]; onUpdate: () => void }) {
  const setStatus = async (id: string, status: PostStatus) => {
    await supabase.from('posts').update({ status, updated_at: new Date().toISOString() }).eq('id', id);
    onUpdate();
  };
  const toggleFeatured = async (p: Post) => {
    await supabase.from('posts').update({ featured: !p.featured, updated_at: new Date().toISOString() }).eq('id', p.id);
    onUpdate();
  };
  const remove = async (id: string) => {
    if (!confirm('Remove this post? This deletes it permanently.')) return;
    await supabase.from('posts').delete().eq('id', id);
    onUpdate();
  };

  if (posts.length === 0) return <EmptyState icon={FileText} text="No posts yet." />;

  return (
    <div className="space-y-3">
      {posts.map((p) => (
        <div key={p.id} className="card flex flex-col gap-4 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 flex-1">
            <p className="font-medium text-white">{p.title}</p>
            <p className="mt-1 text-xs text-slate-500">
              by {p.author?.full_name || 'Unknown'} · {formatDate(p.created_at)} · {p.view_count} views
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`chip capitalize ${p.status === 'published' ? 'border-success-500/30 text-success-400' : p.status === 'pending' ? 'border-warning-500/30 text-warning-400' : p.status === 'rejected' ? 'border-error-500/30 text-error-400' : ''}`}>
              {p.status}
            </span>
            {p.status !== 'published' && (
              <button onClick={() => setStatus(p.id, 'published')} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-success-400 transition hover:border-success-500/40" title="Approve & publish">
                <Check className="h-4 w-4" />
              </button>
            )}
            {p.status === 'published' && (
              <button onClick={() => setStatus(p.id, 'draft')} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-white/25" title="Unpublish">
                <EyeOff className="h-4 w-4" />
              </button>
            )}
            {p.status === 'pending' && (
              <button onClick={() => setStatus(p.id, 'rejected')} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-error-400 transition hover:border-error-500/40" title="Reject">
                <X className="h-4 w-4" />
              </button>
            )}
            <button onClick={() => toggleFeatured(p)} className={`grid h-9 w-9 place-items-center rounded-lg border transition ${p.featured ? 'border-accent-400/40 text-accent-400' : 'border-white/10 text-slate-400 hover:border-accent-400/40'}`} title="Toggle featured">
              <Star className={`h-4 w-4 ${p.featured ? 'fill-accent-400' : ''}`} />
            </button>
            <button onClick={() => remove(p.id)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-error-500/40 hover:text-error-400" title="Delete">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function CommentsAdmin({ comments, onUpdate }: { comments: (Comment & { post?: { id: string; title: string; slug: string } })[]; onUpdate: () => void }) {
  const setStatus = async (id: string, status: 'visible' | 'hidden' | 'flagged') => {
    await supabase.from('comments').update({ status }).eq('id', id);
    onUpdate();
  };
  const remove = async (id: string) => {
    if (!confirm('Delete this comment?')) return;
    await supabase.from('comments').delete().eq('id', id);
    onUpdate();
  };

  if (comments.length === 0) return <EmptyState icon={MessageCircle} text="No comments yet." />;

  return (
    <div className="space-y-3">
      {comments.map((c) => (
        <div key={c.id} className="card p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-white">{c.author_name || c.author?.full_name || 'Anonymous'}</p>
                <span className={`chip text-[10px] capitalize ${c.status === 'visible' ? 'border-success-500/30 text-success-400' : c.status === 'hidden' ? 'border-error-500/30 text-error-400' : 'border-warning-500/30 text-warning-400'}`}>{c.status}</span>
              </div>
              <p className="mt-1 text-xs text-slate-500">on {c.post?.title || 'a post'} · {formatDateTime(c.created_at)}</p>
              <p className="mt-2 text-sm text-slate-300">{c.content}</p>
            </div>
            <div className="flex items-center gap-2">
              {c.status !== 'visible' && (
                <button onClick={() => setStatus(c.id, 'visible')} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-success-400 transition hover:border-success-500/40" title="Show">
                  <Eye className="h-4 w-4" />
                </button>
              )}
              {c.status !== 'hidden' && (
                <button onClick={() => setStatus(c.id, 'hidden')} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-white/25" title="Hide">
                  <EyeOff className="h-4 w-4" />
                </button>
              )}
              <button onClick={() => remove(c.id)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-error-500/40 hover:text-error-400" title="Delete">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function UsersAdmin({ users, onUpdate }: { users: Profile[]; onUpdate: () => void }) {
  const setRole = async (email: string, role: 'user' | 'admin') => {
    const { error } = await supabase.rpc('set_user_role', { target_email: email, new_role: role });
    if (error) { alert(error.message); return; }
    onUpdate();
  };

  if (users.length === 0) return <EmptyState icon={Users} text="No users yet." />;

  return (
    <div className="space-y-3">
      {users.map((u) => (
        <div key={u.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            {u.avatar_url ? (
              <img src={u.avatar_url} alt="" className="h-10 w-10 rounded-full object-cover" />
            ) : (
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-accent-500 to-primary-700 text-xs font-bold text-white">
                {initials(u.full_name)}
              </span>
            )}
            <div>
              <p className="font-medium text-white">{u.full_name || 'Unnamed'}</p>
              <p className="text-xs text-slate-500">{u.email} · joined {formatDate(u.created_at)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className={`chip capitalize ${u.role === 'admin' ? 'border-accent-400/30 text-accent-400' : ''}`}>{u.role}</span>
            {u.role === 'user' ? (
              <button onClick={() => setRole(u.email, 'admin')} className="btn-outline px-3 py-2 text-xs">Make admin</button>
            ) : (
              <button onClick={() => setRole(u.email, 'user')} className="btn-ghost px-3 py-2 text-xs">Remove admin</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function CategoriesAdmin({ categories, onUpdate }: { categories: Category[]; onUpdate: () => void }) {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const create = async () => {
    if (!name.trim()) return;
    await supabase.from('categories').insert({ name: name.trim(), slug: slugify(name), description: desc.trim() || null });
    setName(''); setDesc(''); onUpdate();
  };
  const update = async (id: string) => {
    if (!name.trim()) return;
    await supabase.from('categories').update({ name: name.trim(), slug: slugify(name), description: desc.trim() || null }).eq('id', id);
    setEditingId(null); setName(''); setDesc(''); onUpdate();
  };
  const remove = async (id: string) => {
    if (!confirm('Delete this category? Posts will keep their content but lose the category label.')) return;
    await supabase.from('categories').delete().eq('id', id);
    onUpdate();
  };
  const startEdit = (c: Category) => {
    setEditingId(c.id); setName(c.name); setDesc(c.description || '');
  };

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h3 className="text-sm font-semibold text-white">{editingId ? 'Edit category' : 'Add category'}</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="input" placeholder="e.g. Artificial Intelligence" />
          </div>
          <div>
            <label className="label">Description</label>
            <input value={desc} onChange={(e) => setDesc(e.target.value)} className="input" placeholder="Optional" />
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          {editingId ? (
            <>
              <button onClick={() => update(editingId)} className="btn-accent text-sm"><Pencil className="h-4 w-4" /> Update</button>
              <button onClick={() => { setEditingId(null); setName(''); setDesc(''); }} className="btn-ghost text-sm">Cancel</button>
            </>
          ) : (
            <button onClick={create} className="btn-accent text-sm"><Plus className="h-4 w-4" /> Add category</button>
          )}
        </div>
      </div>

      {categories.length === 0 ? (
        <EmptyState icon={Tag} text="No categories yet." />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {categories.map((c) => (
            <div key={c.id} className="card flex items-center justify-between p-5">
              <div>
                <p className="font-medium text-white">{c.name}</p>
                <p className="text-xs text-slate-500">{c.description || 'No description'}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => startEdit(c)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-accent-400/40 hover:text-accent-400">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => remove(c.id)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-error-500/40 hover:text-error-400">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MessagesAdmin({ messages, onUpdate }: { messages: ContactMessage[]; onUpdate: () => void }) {
  const remove = async (id: string) => {
    await supabase.from('contact_messages').delete().eq('id', id);
    onUpdate();
  };
  if (messages.length === 0) return <EmptyState icon={Inbox} text="No messages yet." />;
  return (
    <div className="space-y-3">
      {messages.map((m) => (
        <div key={m.id} className="card p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="font-medium text-white">{m.name}</p>
                <a href={`mailto:${m.email}`} className="flex items-center gap-1 text-xs text-accent-400 hover:text-accent-300">
                  <Mail className="h-3 w-3" /> {m.email}
                </a>
              </div>
              {m.subject && <p className="mt-1 text-xs text-slate-500">{m.subject}</p>}
              <p className="mt-2 text-sm text-slate-300">{m.message}</p>
              <p className="mt-2 text-xs text-slate-600">{formatDateTime(m.created_at)}</p>
            </div>
            <button onClick={() => remove(m.id)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-white/10 text-slate-300 transition hover:border-error-500/40 hover:text-error-400">
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({ icon: Icon, text }: { icon: any; text: string }) {
  return (
    <div className="card p-16 text-center">
      <Icon className="mx-auto h-8 w-8 text-slate-500" />
      <p className="mt-4 text-slate-400">{text}</p>
    </div>
  );
}
