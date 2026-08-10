import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Upload, Loader2, Save, Eye, X, ArrowLeft, AlertCircle, Sparkles } from 'lucide-react';
import { supabase, type Category, type PostStatus } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { slugify } from '@/lib/utils';

export function BlogEditorPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const isEdit = !!id;

  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [featuredImage, setFeaturedImage] = useState<string | null>(null);
  const [status, setStatus] = useState<PostStatus>('draft');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    supabase.from('categories').select('*').order('name').then(({ data }) => data && setCategories(data));
  }, []);

  useEffect(() => {
    if (title && !isEdit) setSlug(slugify(title));
  }, [title, isEdit]);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const { data } = await supabase
        .from('posts')
        .select('*, tags:post_tags(tag:tags(*))')
        .eq('id', id)
        .maybeSingle();
      if (data) {
        const p = data as any;
        setTitle(p.title);
        setExcerpt(p.excerpt || '');
        setContent(p.content);
        setSlug(p.slug);
        setCategoryId(p.category_id);
        setFeaturedImage(p.featured_image);
        setStatus(p.status);
        setTags(p.tags?.map((t: any) => t.tag?.name).filter(Boolean) ?? []);
      }
      setLoading(false);
    })();
  }, [id]);

  const addTag = () => {
    const t = tagInput.trim();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput('');
  };

  const uploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    setError('');
    const ext = file.name.split('.').pop();
    const path = `${user.id}/${Date.now()}.${ext}`;
    const { error: upErr } = await supabase.storage.from('post-images').upload(path, file, { cacheControl: '3600', upsert: false });
    if (upErr) {
      setError(upErr.message);
      setUploading(false);
      return;
    }
    const { data: pub } = supabase.storage.from('post-images').getPublicUrl(path);
    setFeaturedImage(pub.publicUrl);
    setUploading(false);
  };

  const save = async (newStatus?: PostStatus) => {
    setError('');
    if (!title.trim() || !content.trim()) {
      setError('Title and content are required.');
      return;
    }
    setSaving(true);
    const finalStatus = newStatus || status;
    const finalSlug = slug.trim() || slugify(title);

    const payload: any = {
      title: title.trim(),
      slug: finalSlug,
      excerpt: excerpt.trim() || null,
      content: content.trim(),
      featured_image: featuredImage,
      status: finalStatus,
      category_id: categoryId,
      updated_at: new Date().toISOString(),
    };

    let postId = id;
    if (isEdit) {
      const { error: err } = await supabase.from('posts').update(payload).eq('id', id!);
      if (err) { setError(err.message); setSaving(false); return; }
    } else {
      const { data, error: err } = await supabase.from('posts').insert(payload).select('id').single();
      if (err) { setError(err.message); setSaving(false); return; }
      postId = data.id;
    }

    // sync tags
    if (postId) {
      await supabase.from('post_tags').delete().eq('post_id', postId);
      for (const tagName of tags) {
        const tagSlug = slugify(tagName);
        const { data: existing } = await supabase.from('tags').select('id').eq('slug', tagSlug).maybeSingle();
        let tagId = existing?.id;
        if (!tagId) {
          const { data: created } = await supabase.from('tags').insert({ name: tagName, slug: tagSlug }).select('id').single();
          tagId = created?.id;
        }
        if (tagId) {
          await supabase.from('post_tags').insert({ post_id: postId, tag_id: tagId });
        }
      }
    }

    setSaving(false);
    navigate(`/blog/${finalSlug}`);
  };

  if (loading) {
    return <div className="grid min-h-screen place-items-center pt-20"><Loader2 className="h-8 w-8 animate-spin text-accent-400" /></div>;
  }

  return (
    <div className="container-x py-32">
      <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </Link>
      <h1 className="mt-6 font-display text-3xl font-semibold text-white">{isEdit ? 'Edit post' : 'Write a new post'}</h1>

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-xl border border-error-500/30 bg-error-500/10 p-4 text-sm text-error-400">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> <span>{error}</span>
        </div>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Main */}
        <div className="space-y-6">
          <div>
            <label className="label">Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="input text-lg" placeholder="An attention-grabbing title" />
          </div>
          <div>
            <label className="label">Slug</label>
            <input value={slug} onChange={(e) => setSlug(e.target.value)} className="input font-mono text-sm" placeholder="auto-generated-from-title" />
          </div>
          <div>
            <label className="label">Excerpt</label>
            <textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={2} className="input resize-none" placeholder="A short summary shown in post cards and previews" />
          </div>
          <div>
            <label className="label">Content</label>
            <textarea value={content} onChange={(e) => setContent(e.target.value)} rows={18} className="input resize-none font-mono text-sm leading-relaxed" placeholder="Write your article. Use plain text — line breaks and spacing are preserved." />
            <p className="mt-2 text-xs text-slate-500">Tip: Write in clear paragraphs. Your text will be displayed exactly as written.</p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-white">Publish</h3>
            <div className="mt-4 space-y-2">
              <button onClick={() => save('published')} disabled={saving} className="btn-accent w-full text-sm">
                <Eye className="h-4 w-4" /> Publish now
              </button>
              <button onClick={() => save('pending')} disabled={saving} className="btn-ghost w-full text-sm">
                <Sparkles className="h-4 w-4" /> Submit for review
              </button>
              <button onClick={() => save('draft')} disabled={saving} className="btn-outline w-full text-sm">
                <Save className="h-4 w-4" /> Save as draft
              </button>
            </div>
            <div className="mt-4 border-t border-white/10 pt-4">
              <p className="text-xs text-slate-500">Current status</p>
              <p className="mt-1 text-sm capitalize text-white">{status}</p>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-white">Featured image</h3>
            {featuredImage ? (
              <div className="mt-3 relative overflow-hidden rounded-xl border border-white/10">
                <img src={featuredImage} alt="" className="aspect-video w-full object-cover" />
                <button onClick={() => setFeaturedImage(null)} className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-lg bg-ink-900/80 text-white backdrop-blur transition hover:bg-error-500">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] p-6 text-center transition hover:border-accent-400/40">
                {uploading ? <Loader2 className="h-5 w-5 animate-spin text-accent-400" /> : <Upload className="h-5 w-5 text-slate-400" />}
                <span className="mt-2 text-xs text-slate-400">{uploading ? 'Uploading…' : 'Click to upload an image'}</span>
                <input type="file" accept="image/*" onChange={uploadImage} className="hidden" />
              </label>
            )}
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-white">Category</h3>
            <select value={categoryId || ''} onChange={(e) => setCategoryId(e.target.value || null)} className="input mt-3">
              <option value="">No category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-white">Tags</h3>
            <div className="mt-3 flex gap-2">
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }}
                className="input text-sm"
                placeholder="Add a tag"
              />
              <button onClick={addTag} type="button" className="btn-ghost px-3 text-sm">Add</button>
            </div>
            {tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {tags.map((t) => (
                  <span key={t} className="chip">
                    #{t}
                    <button onClick={() => setTags(tags.filter((x) => x !== t))} className="ml-1 text-slate-400 hover:text-white">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
