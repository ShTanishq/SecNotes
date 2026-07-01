-- Run after Prisma migrations in Supabase SQL Editor

-- Full-text search
ALTER TABLE notes
  ADD COLUMN IF NOT EXISTS search_vector tsvector
  GENERATED ALWAYS AS (
    setweight(to_tsvector('english', coalesce(title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(body, '')), 'B')
  ) STORED;

CREATE INDEX IF NOT EXISTS notes_search_vector_idx ON notes USING GIN (search_vector);

CREATE INDEX IF NOT EXISTS notes_active_user_updated_idx
  ON notes (user_id, updated_at DESC)
  WHERE deleted_at IS NULL;

-- User sync trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email, name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE SET
    email      = EXCLUDED.email,
    name       = EXCLUDED.name,
    avatar_url = EXCLUDED.avatar_url,
    updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT OR UPDATE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Enable RLS
ALTER TABLE public.users       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags        ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.note_tags   ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attachments ENABLE ROW LEVEL SECURITY;

-- users policies
CREATE POLICY users_select_own ON public.users FOR SELECT TO authenticated USING (id = auth.uid());
CREATE POLICY users_insert_own ON public.users FOR INSERT TO authenticated WITH CHECK (id = auth.uid());
CREATE POLICY users_update_own ON public.users FOR UPDATE TO authenticated USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY users_delete_deny ON public.users FOR DELETE TO authenticated USING (false);

-- notes policies
CREATE POLICY notes_select_own ON public.notes FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY notes_insert_own ON public.notes FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY notes_update_own ON public.notes FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY notes_delete_own ON public.notes FOR DELETE TO authenticated USING (user_id = auth.uid());

-- tags policies
CREATE POLICY tags_select_own ON public.tags FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY tags_insert_own ON public.tags FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY tags_update_own ON public.tags FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY tags_delete_own ON public.tags FOR DELETE TO authenticated USING (user_id = auth.uid());

-- note_tags policies
CREATE POLICY note_tags_select_own ON public.note_tags FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.notes n WHERE n.id = note_tags.note_id AND n.user_id = auth.uid()));

CREATE POLICY note_tags_insert_own ON public.note_tags FOR INSERT TO authenticated
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.notes n WHERE n.id = note_tags.note_id AND n.user_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.tags t WHERE t.id = note_tags.tag_id AND t.user_id = auth.uid())
  );

CREATE POLICY note_tags_update_own ON public.note_tags FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.notes n WHERE n.id = note_tags.note_id AND n.user_id = auth.uid()))
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.notes n WHERE n.id = note_tags.note_id AND n.user_id = auth.uid())
    AND EXISTS (SELECT 1 FROM public.tags t WHERE t.id = note_tags.tag_id AND t.user_id = auth.uid())
  );

CREATE POLICY note_tags_delete_own ON public.note_tags FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.notes n WHERE n.id = note_tags.note_id AND n.user_id = auth.uid()));

-- attachments policies
CREATE POLICY attachments_select_own ON public.attachments FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY attachments_insert_own ON public.attachments FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.notes n WHERE n.id = attachments.note_id AND n.user_id = auth.uid()));
CREATE POLICY attachments_update_own ON public.attachments FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY attachments_delete_own ON public.attachments FOR DELETE TO authenticated USING (user_id = auth.uid());

-- Storage bucket (run once in dashboard or here)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('note-attachments', 'note-attachments', false, 5242880, ARRAY['image/png','image/jpeg','image/gif','image/webp'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY storage_select_own ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'note-attachments' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY storage_insert_own ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'note-attachments' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY storage_update_own ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'note-attachments' AND (storage.foldername(name))[1] = auth.uid()::text)
  WITH CHECK (bucket_id = 'note-attachments' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY storage_delete_own ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'note-attachments' AND (storage.foldername(name))[1] = auth.uid()::text);
