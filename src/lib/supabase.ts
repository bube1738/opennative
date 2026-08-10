import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables. VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY must be set in .env');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce',
  },
});

export const WHATSAPP_NUMBER = '18734789339';
export const WHATSAPP_DISPLAY = '+1 873 478 9339';
export const WHATSAPP_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  "Hi Open Native, I'd like to know more about your platforms."
)}`;

export type UserRole = 'user' | 'admin';
export type PostStatus = 'draft' | 'pending' | 'published' | 'rejected';
export type CommentStatus = 'visible' | 'hidden' | 'flagged';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  featured_image: string | null;
  status: PostStatus;
  featured: boolean;
  author_id: string;
  category_id: string | null;
  view_count: number;
  created_at: string;
  updated_at: string;
  category?: Category | null;
  author?: Pick<Profile, 'id' | 'full_name' | 'avatar_url' | 'email'> | null;
  tags?: Tag[];
  like_count?: number;
  comment_count?: number;
  liked_by_me?: boolean;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  author_name: string | null;
  content: string;
  status: CommentStatus;
  created_at: string;
  author?: Pick<Profile, 'id' | 'full_name' | 'avatar_url'> | null;
}

export interface NewsletterSubscriber {
  id: string;
  email: string;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  created_at: string;
}
