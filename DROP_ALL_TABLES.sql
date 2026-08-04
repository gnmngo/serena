-- ==========================================
-- EMERGENCY CLEANUP SCRIPT
-- RUN THIS TO WIPE THE PUBLIC SCHEMA CLEAN
-- ==========================================

-- Drop the universal search view if it exists
DROP VIEW IF EXISTS universal_search;

-- Drop all tables with CASCADE to ignore foreign key dependencies
DROP TABLE IF EXISTS admin_notifications CASCADE;
DROP TABLE IF EXISTS content_revisions CASCADE;
DROP TABLE IF EXISTS media_usage CASCADE;
DROP TABLE IF EXISTS page_views CASCADE;
DROP TABLE IF EXISTS project_milestones CASCADE;
DROP TABLE IF EXISTS user_roles CASCADE;
DROP TABLE IF EXISTS audit_logs CASCADE;
DROP TABLE IF EXISTS downloads CASCADE;
DROP TABLE IF EXISTS statistics CASCADE;
DROP TABLE IF EXISTS transparency_metrics CASCADE;
DROP TABLE IF EXISTS homepage_sections CASCADE;
DROP TABLE IF EXISTS feedback_replies CASCADE;
DROP TABLE IF EXISTS feedback CASCADE;
DROP TABLE IF EXISTS event_gallery CASCADE;
DROP TABLE IF EXISTS gallery CASCADE;
DROP TABLE IF EXISTS events CASCADE;
DROP TABLE IF EXISTS operational_plans CASCADE;
DROP TABLE IF EXISTS strategic_goals CASCADE;
DROP TABLE IF EXISTS meeting_actions CASCADE;
DROP TABLE IF EXISTS meeting_attendance CASCADE;
DROP TABLE IF EXISTS meeting_minutes CASCADE;
DROP TABLE IF EXISTS document_download_logs CASCADE;
DROP TABLE IF EXISTS document_versions CASCADE;
DROP TABLE IF EXISTS document_tags CASCADE;
DROP TABLE IF EXISTS documents CASCADE;
DROP TABLE IF EXISTS document_categories CASCADE;
DROP TABLE IF EXISTS payment_vouchers CASCADE;
DROP TABLE IF EXISTS liquidation_reports CASCADE;
DROP TABLE IF EXISTS financial_reports CASCADE;
DROP TABLE IF EXISTS financial_transactions CASCADE;
DROP TABLE IF EXISTS budget_items CASCADE;
DROP TABLE IF EXISTS expense_categories CASCADE;
DROP TABLE IF EXISTS budget_sources CASCADE;
DROP TABLE IF EXISTS budgets CASCADE;
DROP TABLE IF EXISTS project_updates CASCADE;
DROP TABLE IF EXISTS projects CASCADE;
DROP TABLE IF EXISTS announcements CASCADE;
DROP TABLE IF EXISTS media CASCADE;
DROP TABLE IF EXISTS media_folders CASCADE;
DROP TABLE IF EXISTS committee_members CASCADE;
DROP TABLE IF EXISTS officers CASCADE;
DROP TABLE IF EXISTS committees CASCADE;
DROP TABLE IF EXISTS site_settings CASCADE;

-- Drop custom functions
DROP FUNCTION IF EXISTS log_audit_action CASCADE;
DROP FUNCTION IF EXISTS log_advanced_audit_action CASCADE;
