import { Link } from 'react-router-dom';
import { Heart, MessageCircle, Calendar, ArrowUpRight } from 'lucide-react';
import type { Post } from '@/lib/supabase';
import { formatDate, readingTime, truncate, initials } from '@/lib/utils';

export function PostCard({ post, featured = false }: { post: Post; featured?: boolean }) {
  return (
    <Link
      to={`/blog/${post.slug}`}
      className={`card card-hover group flex flex-col overflow-hidden ${
        featured ? 'lg:flex-row' : ''
      }`}
    >
      <div
        className={`relative overflow-hidden bg-ink-800 ${featured ? 'lg:w-1/2' : 'aspect-[16/10]'}`}
      >
        {post.featured_image ? (
          <img
            src={post.featured_image}
            alt={post.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-ink-700 to-ink-850">
            <span className="font-display text-4xl font-bold text-white/10">ON</span>
          </div>
        )}
        {post.category && (
          <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-ink-900/70 px-3 py-1 text-xs font-medium text-accent-400 backdrop-blur">
            {post.category.name}
          </span>
        )}
        {post.featured && (
          <span className="absolute right-4 top-4 rounded-full bg-accent-500 px-3 py-1 text-xs font-semibold text-white">
            Featured
          </span>
        )}
      </div>

      <div className={`flex flex-1 flex-col p-6 ${featured ? 'lg:p-10' : ''}`}>
        <div className="mb-3 flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" />{formatDate(post.created_at)}</span>
          <span>·</span>
          <span>{readingTime(post.content)}</span>
        </div>

        <h3 className={`font-display font-semibold text-white transition group-hover:text-accent-300 ${featured ? 'text-2xl sm:text-3xl' : 'text-xl'}`}>
          {post.title}
        </h3>

        <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-400">
          {post.excerpt ? truncate(post.excerpt, featured ? 180 : 110) : truncate(post.content.replace(/[#*`>-]/g, ''), featured ? 180 : 110)}
        </p>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {post.author?.avatar_url ? (
              <img src={post.author.avatar_url} alt="" className="h-7 w-7 rounded-full object-cover" />
            ) : (
              <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-accent-500 to-primary-700 text-[10px] font-bold text-white">
                {initials(post.author?.full_name)}
              </span>
            )}
            <span className="text-xs text-slate-400">{post.author?.full_name || 'Open Native'}</span>
          </div>
          <div className="flex items-center gap-4 text-xs text-slate-500">
            <span className="flex items-center gap-1.5"><Heart className="h-3.5 w-3.5" />{post.like_count ?? 0}</span>
            <span className="flex items-center gap-1.5"><MessageCircle className="h-3.5 w-3.5" />{post.comment_count ?? 0}</span>
            <ArrowUpRight className="h-4 w-4 text-slate-600 transition group-hover:text-accent-400" />
          </div>
        </div>
      </div>
    </Link>
  );
}
