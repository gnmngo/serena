-- ============================================================
-- IRAYA — Seed Data Cleanup Script
-- Run this in the Supabase SQL Editor to wipe all demo data.
-- IMPORTANT: This preserves super_admin users and auth accounts.
-- ============================================================

-- 1. Disable RLS temporarily for cleanup (re-enabled below)
-- (Only needed if running as authenticated user with RLS restrictions)

-- 2. Wipe all content tables (soft-delete safe — clears completely)
DELETE FROM resolutions;
DELETE FROM meeting_minutes;
DELETE FROM documents;
DELETE FROM finances;
DELETE FROM announcements;
DELETE FROM projects;
DELETE FROM events;
DELETE FROM feedback;
DELETE FROM officers;
DELETE FROM committees;
DELETE FROM budgets;

-- 3. Clear media records (does NOT delete files from Storage — do that manually in the Supabase Dashboard > Storage > media bucket)
DELETE FROM media_usage;
DELETE FROM media;

-- 4. Clear audit/activity logs
DELETE FROM audit_logs;
DELETE FROM audit_trail;

-- 5. Clear homepage and email settings (reset to defaults)
DELETE FROM site_settings WHERE setting_key LIKE 'smtp_%';
DELETE FROM site_settings WHERE setting_key = 'homepage_hero';
DELETE FROM site_settings WHERE setting_key = 'homepage_sections';

-- 6. Clear notifications
DELETE FROM admin_notifications;

-- 7. Clear page view analytics
DELETE FROM page_views;

-- 8. Sequence reset (optional — gives IDs back from 1)
-- ALTER SEQUENCE announcements_id_seq RESTART WITH 1;
-- ALTER SEQUENCE projects_id_seq RESTART WITH 1;

-- 9. Confirm cleanup
SELECT 
  (SELECT COUNT(*) FROM announcements) AS announcements,
  (SELECT COUNT(*) FROM projects) AS projects,
  (SELECT COUNT(*) FROM events) AS events,
  (SELECT COUNT(*) FROM officers) AS officers,
  (SELECT COUNT(*) FROM committees) AS committees,
  (SELECT COUNT(*) FROM finances) AS finances,
  (SELECT COUNT(*) FROM meeting_minutes) AS meeting_minutes,
  (SELECT COUNT(*) FROM resolutions) AS resolutions,
  (SELECT COUNT(*) FROM documents) AS documents,
  (SELECT COUNT(*) FROM media) AS media;

-- All values should be 0 after successful cleanup.
-- ============================================================
-- NEXT STEPS (Manual):
-- 1. Go to Supabase Dashboard > Storage > media bucket > Delete all files
-- 2. Go to Authentication > Users — keep only your real admin accounts
-- 3. Add your first real admin via /admin/users (Invite User)
-- ============================================================
