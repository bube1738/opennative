/*
# Open Native — Core Schema

## Overview
Creates the full data layer for OpenNative.space: a technology holding company site with
auth, a multi-author blog, and an admin dashboard. Designed for Supabase Postgres with
Row Level Security on every table.

## Tables
1. `profiles` — extends auth.users with public profile data (full name, bio, avatar URL, role).
   `role` is an enum: 'user' | 'admin'. Controlled by admins; users cannot self-elevate.
2. `categories` — blog categories (slug, name, description). Admin-managed.
3. `posts` — blog articles. Owner-scoped (author_id). status enum 'draft' | 'pending' |
   'published' | 'rejected' and a featured flag + optional category.
4. `tags` — blog tags (slug, name).
5. `post_tags` — many-to-many join between posts and tags.
6. `comments` — comments on posts. Owner-scoped (user_id) with status 'visible' | 'hidden' | 'flagged'.
7. `likes` — unique (user_id, post_id) likes on posts.
8. `newsletter_subscribers` — public email subscription list.
9. `contact_messages` — messages submitted via the contact form.

## Security (RLS)
- `profiles`: each user reads/updates their own; admins read all. is_admin() checks raw_app_meta_data.
- `categories`: public read; admin-only write.
- `posts`: public reads published; authors CRUD their own; admins read/update/delete any.
- `tags` / `post_tags`: public read; authenticated can insert tags; post_tags owner-scoped via parent post.
- `comments`: public reads visible; authenticated insert/update/delete their own; admins moderate.
- `likes`: public read; authenticated insert/delete their own (unique prevents duplicates).
- `newsletter_subscribers`: anon+authenticated insert; admins read/delete.
- `contact_messages`: anon+authenticated insert; admins read.

## Admin role management
- `set_user_role(target_email, role)` SECURITY DEFINER function callable by admins only.
- To bootstrap the first admin, run in SQL editor with service role:
  UPDATE auth.users SET raw_app_meta_data = jsonb_set(COALESCE(raw_app_meta_data,'{}'::jsonb), '{role}', '"admin"') WHERE email = '<admin@email>';
*/

-- =========================================================
-- ENUMS
-- =========================================================
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('user', 'admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE post_status AS ENUM ('draft', 'pending', 'published', 'rejected');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE comment_status AS ENUM ('visible', 'hidden', 'flagged');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- =========================================================
-- PROFILES
-- =========================================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  bio text,
  avatar_url text,
  role user_role NOT NULL DEFAULT 'user',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON profiles;
CREATE POLICY "profiles_select_own_or_admin"
ON profiles FOR SELECT
TO authenticated
USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_insert_self" ON profiles;
CREATE POLICY "profiles_insert_self"
ON profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON profiles;
CREATE POLICY "profiles_update_own"
ON profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', ''),
    COALESCE(NEW.raw_user_meta_data ->> 'avatar_url', NULL)
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =========================================================
-- CATEGORIES
-- =========================================================
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "categories_public_read" ON categories;
CREATE POLICY "categories_public_read"
ON categories FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "categories_admin_write" ON categories;
CREATE POLICY "categories_admin_write"
ON categories FOR INSERT
TO authenticated
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "categories_admin_update" ON categories;
CREATE POLICY "categories_admin_update"
ON categories FOR UPDATE
TO authenticated
USING (public.is_admin())
WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "categories_admin_delete" ON categories;
CREATE POLICY "categories_admin_delete"
ON categories FOR DELETE
TO authenticated
USING (public.is_admin());

-- =========================================================
-- POSTS
-- =========================================================
CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  excerpt text,
  content text NOT NULL,
  featured_image text,
  status post_status NOT NULL DEFAULT 'draft',
  featured boolean NOT NULL DEFAULT false,
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  view_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_posts_status ON posts(status);
CREATE INDEX IF NOT EXISTS idx_posts_author ON posts(author_id);
CREATE INDEX IF NOT EXISTS idx_posts_category ON posts(category_id);
CREATE INDEX IF NOT EXISTS idx_posts_created ON posts(created_at DESC);

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "posts_read" ON posts;
CREATE POLICY "posts_read"
ON posts FOR SELECT
TO anon, authenticated
USING (
  status = 'published'
  OR author_id = auth.uid()
  OR public.is_admin()
);

DROP POLICY IF EXISTS "posts_insert_own" ON posts;
CREATE POLICY "posts_insert_own"
ON posts FOR INSERT
TO authenticated
WITH CHECK (author_id = auth.uid());

DROP POLICY IF EXISTS "posts_update_own_or_admin" ON posts;
CREATE POLICY "posts_update_own_or_admin"
ON posts FOR UPDATE
TO authenticated
USING (author_id = auth.uid() OR public.is_admin())
WITH CHECK (author_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "posts_delete_own_or_admin" ON posts;
CREATE POLICY "posts_delete_own_or_admin"
ON posts FOR DELETE
TO authenticated
USING (author_id = auth.uid() OR public.is_admin());

-- =========================================================
-- TAGS + POST_TAGS
-- =========================================================
CREATE TABLE IF NOT EXISTS tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE
);

ALTER TABLE tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "tags_public_read" ON tags;
CREATE POLICY "tags_public_read"
ON tags FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "tags_auth_insert" ON tags;
CREATE POLICY "tags_auth_insert"
ON tags FOR INSERT
TO authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "tags_auth_delete" ON tags;
CREATE POLICY "tags_auth_delete"
ON tags FOR DELETE
TO authenticated
USING (true);

CREATE TABLE IF NOT EXISTS post_tags (
  post_id uuid REFERENCES posts(id) ON DELETE CASCADE,
  tag_id uuid REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

ALTER TABLE post_tags ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "post_tags_read" ON post_tags;
CREATE POLICY "post_tags_read"
ON post_tags FOR SELECT
TO anon, authenticated
USING (
  EXISTS (SELECT 1 FROM posts p WHERE p.id = post_id AND (p.status = 'published' OR p.author_id = auth.uid() OR public.is_admin()))
);

DROP POLICY IF EXISTS "post_tags_insert_own" ON post_tags;
CREATE POLICY "post_tags_insert_own"
ON post_tags FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (SELECT 1 FROM posts p WHERE p.id = post_id AND p.author_id = auth.uid())
);

DROP POLICY IF EXISTS "post_tags_delete_own" ON post_tags;
CREATE POLICY "post_tags_delete_own"
ON post_tags FOR DELETE
TO authenticated
USING (
  EXISTS (SELECT 1 FROM posts p WHERE p.id = post_id AND p.author_id = auth.uid())
);

-- =========================================================
-- COMMENTS
-- =========================================================
CREATE TABLE IF NOT EXISTS comments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  author_name text,
  content text NOT NULL,
  status comment_status NOT NULL DEFAULT 'visible',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_comments_post ON comments(post_id);

ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "comments_read" ON comments;
CREATE POLICY "comments_read"
ON comments FOR SELECT
TO anon, authenticated
USING (
  status = 'visible'
  OR user_id = auth.uid()
  OR public.is_admin()
);

DROP POLICY IF EXISTS "comments_insert_own" ON comments;
CREATE POLICY "comments_insert_own"
ON comments FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "comments_update_own_or_admin" ON comments;
CREATE POLICY "comments_update_own_or_admin"
ON comments FOR UPDATE
TO authenticated
USING (user_id = auth.uid() OR public.is_admin())
WITH CHECK (user_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "comments_delete_own_or_admin" ON comments;
CREATE POLICY "comments_delete_own_or_admin"
ON comments FOR DELETE
TO authenticated
USING (user_id = auth.uid() OR public.is_admin());

-- =========================================================
-- LIKES
-- =========================================================
CREATE TABLE IF NOT EXISTS likes (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  post_id uuid NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, post_id)
);

ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "likes_read" ON likes;
CREATE POLICY "likes_read"
ON likes FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "likes_insert_own" ON likes;
CREATE POLICY "likes_insert_own"
ON likes FOR INSERT
TO authenticated
WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "likes_delete_own" ON likes;
CREATE POLICY "likes_delete_own"
ON likes FOR DELETE
TO authenticated
USING (user_id = auth.uid());

-- =========================================================
-- NEWSLETTER
-- =========================================================
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "newsletter_subscribe" ON newsletter_subscribers;
CREATE POLICY "newsletter_subscribe"
ON newsletter_subscribers FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "newsletter_admin_read" ON newsletter_subscribers;
CREATE POLICY "newsletter_admin_read"
ON newsletter_subscribers FOR SELECT
TO authenticated
USING (public.is_admin());

DROP POLICY IF EXISTS "newsletter_admin_delete" ON newsletter_subscribers;
CREATE POLICY "newsletter_admin_delete"
ON newsletter_subscribers FOR DELETE
TO authenticated
USING (public.is_admin());

-- =========================================================
-- CONTACT MESSAGES
-- =========================================================
CREATE TABLE IF NOT EXISTS contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  email text NOT NULL,
  subject text,
  message text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "contact_submit" ON contact_messages;
CREATE POLICY "contact_submit"
ON contact_messages FOR INSERT
TO anon, authenticated
WITH CHECK (true);

DROP POLICY IF EXISTS "contact_admin_read" ON contact_messages;
CREATE POLICY "contact_admin_read"
ON contact_messages FOR SELECT
TO authenticated
USING (public.is_admin());

-- =========================================================
-- ADMIN ROLE MANAGEMENT (SECURITY DEFINER)
-- =========================================================
CREATE OR REPLACE FUNCTION public.set_user_role(target_email text, new_role user_role)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only admins can change roles';
  END IF;
  UPDATE auth.users
  SET raw_app_meta_data = jsonb_set(COALESCE(raw_app_meta_data, '{}'::jsonb), '{role}', to_jsonb(new_role::text))
  WHERE email = target_email;
END;
$$;

GRANT EXECUTE ON FUNCTION public.set_user_role(text, user_role) TO authenticated;

-- =========================================================
-- STORAGE BUCKET FOR POST IMAGES
-- =========================================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('post-images', 'post-images', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "post_images_public_read" ON storage.objects;
CREATE POLICY "post_images_public_read"
ON storage.objects FOR SELECT
TO anon, authenticated
USING (bucket_id = 'post-images');

DROP POLICY IF EXISTS "post_images_upload_own" ON storage.objects;
CREATE POLICY "post_images_upload_own"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'post-images' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "post_images_update_own" ON storage.objects;
CREATE POLICY "post_images_update_own"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'post-images' AND (storage.foldername(name))[1] = auth.uid()::text);

DROP POLICY IF EXISTS "post_images_delete_own" ON storage.objects;
CREATE POLICY "post_images_delete_own"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'post-images' AND (storage.foldername(name))[1] = auth.uid()::text);
