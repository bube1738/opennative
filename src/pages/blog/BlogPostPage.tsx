import { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  Heart, MessageCircle, Share2, Calendar, ArrowLeft, Loader2, Send, Trash2,
  Twitter, Facebook, Linkedin, Link2, Check, Flag,
} from 'lucide-react';
import { supabase, type Post, type Comment } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';
import { Starfield } from '@/components/Starfield';
import { formatDate, readingTime, initials, timeAgo } from '@/lib/utils';

export function BlogPostPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState<Comment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    if (!slug) return;
    (async () => {
      setLoading(true);
      const { data } = await supabase
        .from('posts')
        .select('*, category:categories(*), author:profiles!posts_author_id_fkey(id, full_name, avatar_url, email), tags:post_tags(tag:tags(*))')
        .eq('slug', slug)
        .maybeSingle();
      if (!data) {
        setLoading(false);
        return;
      }
      const p = { ...data, tags: data.tags?.map((t: any) => t.tag).filter(Boolean) ?? [] } as unknown as Post;
      setPost(p);
      setLikeCount(p.like_count || 0);

      // comments
      const { data: commentsData } = await supabase
        .from('comments')
        .select('*, author:profiles!comments_user_id_fkey(id, full_name, avatar_url)')
        .eq('post_id', p.id)
        .order('created_at', { ascending: false });
      if (commentsData) setComments(commentsData as unknown as Comment[]);

      // like status
      if (user) {
        const { data: likeData } = await supabase
          .from('likes')
          .select('post_id')
          .eq('post_id', p.id)
          .eq('user_id', user.id)
          .maybeSingle();
        setLiked(!!likeData);
      }

      // increment view count (best-effort)
      await supabase.from('posts').update({ view_count: (p.view_count || 0) + 1 }).eq('id', p.id);
      setLoading(false);
    })();
  }, [slug, user]);

  const toggleLike = async () => {
    if (!user || !post) {
      navigate('/login', { state: { from: `/blog/${slug}` } });
      return;
    }
    if (liked) {
      await supabase.from('likes').delete().eq('post_id', post.id).eq('user_id', user.id);
      setLiked(false);
      setLikeCount((c) => c - 1);
    } else {
      await supabase.from('likes').insert({ post_id: post.id, user_id: user.id });
      setLiked(true);
      setLikeCount((c) => c + 1);
    }
  };

  const submitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !post) {
      navigate('/login', { state: { from: `/blog/${slug}` } });
      return;
    }
    if (!commentText.trim()) return;
    setSubmitting(true);
    setCommentError('');
    const { data, error } = await supabase
      .from('comments')
      .insert({ post_id: post.id, user_id: user.id, author_name: profile?.full_name || null, content: commentText.trim() })
      .select('*, author:profiles!comments_user_id_fkey(id, full_name, avatar_url)')
      .single();
    if (error) {
      setCommentError(error.message);
    } else {
      setComments((c) => [data as unknown as Comment, ...c]);
      setCommentText('');
    }
    setSubmitting(false);
  };

  const deleteComment = async (id: string) => {
    if (!confirm('Delete this comment?')) return;
    await supabase.from('comments').delete().eq('id', id);
    setComments((c) => c.filter((x) => x.id !== id));
  };

  const share = (platform: string) => {
    const url = window.location.href;
    const title = post?.title || '';
    const links: Record<string, string> = {
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    };
    window.open(links[platform], '_blank', 'noopener,noreferrer');
    setShareOpen(false);
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center pt-20"><Loader2 className="h-8 w-8 animate-spin text-accent-400" /></div>
    );
  }

  if (!post) {
    return (
      <div className="container-x py-40 text-center">
        <h1 className="font-display text-3xl font-semibold text-white">Article not found</h1>
        <p className="mt-3 text-slate-400">This post may have been removed or is not yet published.</p>
        <Link to="/blog" className="btn-accent mt-8">Back to blog</Link>
      </div>
    );
  }

  return (
    <>
      <article className="relative">
        <section className="relative overflow-hidden pt-32 pb-12">
          <Starfield density={50} />
          <div className="absolute inset-0 bg-aurora opacity-50" />
          <div className="container-x relative">
            <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white">
              <ArrowLeft className="h-4 w-4" /> All articles
            </Link>
            {post.category && (
              <Link to={`/blog`} className="mt-6 inline-block">
                <span className="chip border-accent-400/30 text-accent-400">{post.category.name}</span>
              </Link>
            )}
            <h1 className="mt-5 max-w-4xl text-balance font-display text-4xl font-bold leading-tight text-white sm:text-5xl lg:text-6xl">
              {post.title}
            </h1>
            {post.excerpt && <p className="mt-5 max-w-2xl text-lg text-slate-300">{post.excerpt}</p>}
            <div className="mt-7 flex flex-wrap items-center gap-4 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                {post.author?.avatar_url ? (
                  <img src={post.author.avatar_url} alt="" className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-gradient-to-br from-accent-500 to-primary-700 text-[10px] font-bold text-white">
                    {initials(post.author?.full_name)}
                  </span>
                )}
                {post.author?.full_name || 'Open Native'}
              </span>
              <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" />{formatDate(post.created_at)}</span>
              <span>·</span>
              <span>{readingTime(post.content)}</span>
            </div>
          </div>
        </section>

        {post.featured_image && (
          <div className="container-x">
            <div className="relative overflow-hidden rounded-3xl border border-white/10">
              <img src={post.featured_image} alt={post.title} className="aspect-[21/9] w-full object-cover" />
            </div>
          </div>
        )}

        <div className="container-x py-12">
          <div className="mx-auto max-w-3xl">
            <div className="prose-dark whitespace-pre-wrap text-[1.05rem] leading-[1.8]">{post.content}</div>

            {post.tags && post.tags.length > 0 && (
              <div className="mt-10 flex flex-wrap gap-2 border-t border-white/10 pt-8">
                {post.tags.map((t) => (
                  <span key={t.id} className="chip">#{t.name}</span>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-8">
              <button
                onClick={toggleLike}
                className={`btn gap-2 ${liked ? 'border-error-500/40 bg-error-500/10 text-error-400' : 'border-white/15 text-white hover:bg-white/5'}`}
              >
                <Heart className={`h-4 w-4 ${liked ? 'fill-error-500' : ''}`} /> {likeCount}
              </button>
              <a href="#comments" className="btn gap-2 border-white/15 text-white hover:bg-white/5">
                <MessageCircle className="h-4 w-4" /> {comments.length}
              </a>
              <div className="relative">
                <button onClick={() => setShareOpen((v) => !v)} className="btn gap-2 border-white/15 text-white hover:bg-white/5">
                  <Share2 className="h-4 w-4" /> Share
                </button>
                {shareOpen && (
                  <div className="absolute left-0 top-full mt-2 w-48 overflow-hidden rounded-2xl border border-white/10 bg-ink-800/95 p-1.5 shadow-2xl backdrop-blur-xl z-20">
                    <button onClick={() => share('twitter')} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">
                      <Twitter className="h-4 w-4" /> Twitter
                    </button>
                    <button onClick={() => share('facebook')} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">
                      <Facebook className="h-4 w-4" /> Facebook
                    </button>
                    <button onClick={() => share('linkedin')} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">
                      <Linkedin className="h-4 w-4" /> LinkedIn
                    </button>
                    <button onClick={copyLink} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-slate-300 transition hover:bg-white/5 hover:text-white">
                      {copied ? <Check className="h-4 w-4 text-success-400" /> : <Link2 className="h-4 w-4" />} {copied ? 'Copied' : 'Copy link'}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Comments */}
        <div className="container-x pb-32" id="comments">
          <div className="mx-auto max-w-3xl">
            <h2 className="font-display text-2xl font-semibold text-white">Comments ({comments.length})</h2>

            {user ? (
              <form onSubmit={submitComment} className="mt-6">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  rows={3}
                  className="input resize-none"
                  placeholder="Share your thoughts…"
                />
                {commentError && <p className="mt-2 text-xs text-error-400">{commentError}</p>}
                <button type="submit" disabled={submitting || !commentText.trim()} className="btn-accent mt-3">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Send className="h-4 w-4" /> Post comment</>}
                </button>
              </form>
            ) : (
              <div className="mt-6 card p-6 text-center">
                <p className="text-slate-400">Sign in to join the conversation.</p>
                <Link to="/login" className="btn-accent mt-4">Sign in</Link>
              </div>
            )}

            <div className="mt-8 space-y-4">
              {comments.length === 0 && (
                <p className="text-sm text-slate-500">No comments yet. Be the first to share your thoughts.</p>
              )}
              {comments.map((c) => (
                <div key={c.id} className="card p-5">
                  <div className="flex items-start gap-3">
                    {c.author?.avatar_url ? (
                      <img src={c.author.avatar_url} alt="" className="h-9 w-9 rounded-full object-cover" />
                    ) : (
                      <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-accent-500 to-primary-700 text-xs font-bold text-white">
                        {initials(c.author_name || c.author?.full_name)}
                      </span>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-white">{c.author_name || c.author?.full_name || 'Anonymous'}</p>
                          <p className="text-xs text-slate-500">{timeAgo(c.created_at)}</p>
                        </div>
                        {user?.id === c.user_id && (
                          <button onClick={() => deleteComment(c.id)} className="text-slate-500 transition hover:text-error-400" aria-label="Delete comment">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">{c.content}</p>
                      {c.status !== 'visible' && (
                        <p className="mt-2 flex items-center gap-1 text-xs text-warning-400"><Flag className="h-3 w-3" /> This comment is hidden.</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </article>
    </>
  );
}
