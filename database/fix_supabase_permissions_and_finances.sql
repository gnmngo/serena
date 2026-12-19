-- ============================================================================
-- IRAYA — Complete Supabase Connection, Missing Table/Column & Access Fix
-- Run this once in Supabase → SQL Editor. Safe to re-run (idempotent).
-- ============================================================================

-- 1. Create the `finances` table expected by /admin/finances, /transparency,
--    /transparency/finances, /admin/dashboard, /admin/reports, /admin/analytics, /data
CREATE TABLE IF NOT EXISTS public.finances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('income', 'expense')),
  amount NUMERIC(15, 2) NOT NULL DEFAULT 0,
  description TEXT,
  transaction_date DATE NOT NULL DEFAULT CURRENT_DATE,
  category VARCHAR(100),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public.finances ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can read finances" ON public.finances;
CREATE POLICY "Public can read finances"
  ON public.finances FOR SELECT
  USING (deleted_at IS NULL);

DROP POLICY IF EXISTS "Admins manage finances" ON public.finances;
CREATE POLICY "Admins manage finances"
  ON public.finances FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

-- 2. Align missing columns on `documents` and `events` tables
ALTER TABLE public.documents
  ADD COLUMN IF NOT EXISTS file_url TEXT,
  ADD COLUMN IF NOT EXISTS file_type VARCHAR(50) DEFAULT 'PDF',
  ADD COLUMN IF NOT EXISTS category VARCHAR(100),
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

ALTER TABLE public.events
  ADD COLUMN IF NOT EXISTS event_date TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS event_end_date TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- Allow start_date to be nullable so inserts using event_date never fail
ALTER TABLE public.events ALTER COLUMN start_date DROP NOT NULL;

-- Backfill event_date from start_date if any older rows exist
UPDATE public.events SET event_date = start_date WHERE event_date IS NULL AND start_date IS NOT NULL;

-- 3. Grant PostgreSQL schema & table privileges (RLS policies still enforce row-level security)
GRANT USAGE ON SCHEMA public TO anon, authenticated;

-- Public read-only tables
GRANT SELECT ON
  public.officers,
  public.committees,
  public.announcements,
  public.projects,
  public.finances,
  public.documents,
  public.document_categories,
  public.meeting_minutes,
  public.events,
  public.downloads,
  public.media,
  public.site_settings,
  public.feedback
TO anon;

-- Public write access ONLY for feedback submissions and page views
GRANT INSERT ON public.feedback, public.page_views TO anon;

-- Authenticated (logged-in admins) access
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO authenticated;

-- 4. Ensure RLS read/write policies exist on all public-facing tables
ALTER TABLE public.committees ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read committees" ON public.committees;
CREATE POLICY "Public can read committees"
  ON public.committees FOR SELECT USING (deleted_at IS NULL);
DROP POLICY IF EXISTS "Admins manage committees" ON public.committees;
CREATE POLICY "Admins manage committees"
  ON public.committees FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read published documents" ON public.documents;
CREATE POLICY "Public can read published documents"
  ON public.documents FOR SELECT USING (is_published = true AND deleted_at IS NULL);
DROP POLICY IF EXISTS "Admins manage documents" ON public.documents;
CREATE POLICY "Admins manage documents"
  ON public.documents FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE public.meeting_minutes ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read published minutes" ON public.meeting_minutes;
CREATE POLICY "Public can read published minutes"
  ON public.meeting_minutes FOR SELECT USING (is_published = true AND deleted_at IS NULL);
DROP POLICY IF EXISTS "Admins manage minutes" ON public.meeting_minutes;
CREATE POLICY "Admins manage minutes"
  ON public.meeting_minutes FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read events" ON public.events;
CREATE POLICY "Public can read events"
  ON public.events FOR SELECT USING (deleted_at IS NULL);
DROP POLICY IF EXISTS "Admins manage events" ON public.events;
CREATE POLICY "Admins manage events"
  ON public.events FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read site_settings" ON public.site_settings;
CREATE POLICY "Public can read site_settings"
  ON public.site_settings FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage site_settings" ON public.site_settings;
CREATE POLICY "Admins manage site_settings"
  ON public.site_settings FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE public.document_categories ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read document_categories" ON public.document_categories;
CREATE POLICY "Public can read document_categories"
  ON public.document_categories FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage document_categories" ON public.document_categories;
CREATE POLICY "Admins manage document_categories"
  ON public.document_categories FOR ALL USING (auth.role() = 'authenticated');

ALTER TABLE public.downloads ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Public can read downloads" ON public.downloads;
CREATE POLICY "Public can read downloads"
  ON public.downloads FOR SELECT USING (true);
DROP POLICY IF EXISTS "Admins manage downloads" ON public.downloads;
CREATE POLICY "Admins manage downloads"
  ON public.downloads FOR ALL USING (auth.role() = 'authenticated');

-- 5. Reload PostgREST schema cache so `public.finances` is immediately visible
NOTIFY pgrst, 'reload schema';
