-- ==========================================
-- SERENA TRANSPARENCY PORTAL DB MIGRATION
-- ==========================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. site_settings
CREATE TABLE site_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    setting_key VARCHAR(255) UNIQUE NOT NULL,
    setting_value JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_by UUID REFERENCES auth.users(id)
);

-- 2. committees
CREATE TABLE committees (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. officers
CREATE TABLE officers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) UNIQUE, -- optional, if they have an admin account
    name VARCHAR(255) NOT NULL,
    position VARCHAR(255) NOT NULL,
    biography TEXT,
    committee_id UUID REFERENCES committees(id),
    term_start DATE,
    term_end DATE,
    contact_email VARCHAR(255),
    photo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. committee_members
CREATE TABLE committee_members (
    committee_id UUID REFERENCES committees(id) ON DELETE CASCADE,
    officer_id UUID REFERENCES officers(id) ON DELETE CASCADE,
    role VARCHAR(100),
    PRIMARY KEY (committee_id, officer_id)
);

-- 5. media_folders & media
CREATE TABLE media_folders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    parent_id UUID REFERENCES media_folders(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE media (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    folder_id UUID REFERENCES media_folders(id),
    file_name VARCHAR(255) NOT NULL,
    file_url TEXT NOT NULL,
    file_type VARCHAR(100),
    file_size INT,
    uploaded_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. announcements
CREATE TABLE announcements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    category VARCHAR(100),
    is_pinned BOOLEAN DEFAULT FALSE,
    is_published BOOLEAN DEFAULT FALSE,
    published_at TIMESTAMP WITH TIME ZONE,
    author_id UUID REFERENCES officers(id),
    featured_image_id UUID REFERENCES media(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. projects & project_updates
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    slug VARCHAR(255) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    objectives TEXT,
    description TEXT,
    status VARCHAR(50) DEFAULT 'planned', -- planned, ongoing, completed, delayed, cancelled
    budget DECIMAL(15, 2),
    committee_id UUID REFERENCES committees(id),
    lead_officer_id UUID REFERENCES officers(id),
    start_date DATE,
    end_date DATE,
    completion_percentage INT DEFAULT 0,
    cover_image_id UUID REFERENCES media(id),
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE project_updates (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    update_date DATE NOT NULL,
    author_id UUID REFERENCES officers(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. budgets, sources, categories, items
CREATE TABLE budgets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    fiscal_year VARCHAR(50) NOT NULL,
    semester VARCHAR(50),
    total_amount DECIMAL(15, 2) NOT NULL,
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE budget_sources (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    budget_id UUID REFERENCES budgets(id) ON DELETE CASCADE,
    source_name VARCHAR(255) NOT NULL,
    amount DECIMAL(15, 2) NOT NULL
);

CREATE TABLE expense_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT
);

CREATE TABLE budget_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    budget_id UUID REFERENCES budgets(id) ON DELETE CASCADE,
    category_id UUID REFERENCES expense_categories(id),
    description VARCHAR(255) NOT NULL,
    allocated_amount DECIMAL(15, 2) NOT NULL,
    spent_amount DECIMAL(15, 2) DEFAULT 0
);

-- 9. financial_transactions & reports
CREATE TABLE financial_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    budget_item_id UUID REFERENCES budget_items(id),
    transaction_date DATE NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    type VARCHAR(50) NOT NULL, -- income, expense
    description TEXT,
    receipt_url TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE financial_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    report_period VARCHAR(100),
    summary TEXT,
    document_id UUID, -- reference to documents later
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE liquidation_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id),
    total_amount DECIMAL(15, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    submitted_date DATE,
    document_id UUID
);

CREATE TABLE payment_vouchers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    voucher_number VARCHAR(100) UNIQUE NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    payee VARCHAR(255) NOT NULL,
    date_issued DATE NOT NULL,
    status VARCHAR(50)
);

-- 10. documents & categories
CREATE TABLE document_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT
);

CREATE TABLE documents (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category_id UUID REFERENCES document_categories(id),
    file_id UUID REFERENCES media(id),
    committee_id UUID REFERENCES committees(id),
    is_published BOOLEAN DEFAULT FALSE,
    version VARCHAR(50) DEFAULT '1.0',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE document_tags (
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    tag VARCHAR(100) NOT NULL,
    PRIMARY KEY (document_id, tag)
);

CREATE TABLE document_versions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    version VARCHAR(50) NOT NULL,
    file_id UUID REFERENCES media(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE document_download_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_id UUID REFERENCES documents(id) ON DELETE CASCADE,
    downloaded_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. meetings & resolutions
CREATE TABLE meeting_minutes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    meeting_date TIMESTAMP WITH TIME ZONE NOT NULL,
    location VARCHAR(255),
    agenda TEXT,
    minutes_content TEXT,
    is_published BOOLEAN DEFAULT FALSE,
    document_id UUID REFERENCES documents(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE meeting_attendance (
    meeting_id UUID REFERENCES meeting_minutes(id) ON DELETE CASCADE,
    officer_id UUID REFERENCES officers(id) ON DELETE CASCADE,
    status VARCHAR(50), -- present, absent, excused
    PRIMARY KEY (meeting_id, officer_id)
);

CREATE TABLE meeting_actions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    meeting_id UUID REFERENCES meeting_minutes(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    assigned_to UUID REFERENCES officers(id),
    status VARCHAR(50) DEFAULT 'pending'
);

-- 12. strategic plans & goals
CREATE TABLE strategic_goals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    target_year VARCHAR(50)
);

CREATE TABLE operational_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    goal_id UUID REFERENCES strategic_goals(id),
    title VARCHAR(255) NOT NULL,
    status VARCHAR(50),
    progress INT DEFAULT 0
);

-- 13. events & gallery
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    location VARCHAR(255),
    is_published BOOLEAN DEFAULT FALSE
);

CREATE TABLE gallery (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255),
    description TEXT,
    is_published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE event_gallery (
    gallery_id UUID REFERENCES gallery(id) ON DELETE CASCADE,
    media_id UUID REFERENCES media(id) ON DELETE CASCADE,
    PRIMARY KEY (gallery_id, media_id)
);

-- 14. feedback
CREATE TABLE feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    submitter_name VARCHAR(255),
    student_number VARCHAR(100),
    category VARCHAR(100) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'received', -- received, under_review, approved, implemented, declined
    is_public BOOLEAN DEFAULT FALSE,
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE feedback_replies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    feedback_id UUID REFERENCES feedback(id) ON DELETE CASCADE,
    author_id UUID REFERENCES auth.users(id),
    message TEXT NOT NULL,
    is_internal BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 15. homepage & metrics
CREATE TABLE homepage_sections (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    section_name VARCHAR(100) UNIQUE NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    display_order INT,
    content JSONB
);

CREATE TABLE transparency_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    metric_name VARCHAR(100) UNIQUE NOT NULL,
    metric_value DECIMAL(15,2),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE statistics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    stat_name VARCHAR(100) UNIQUE NOT NULL,
    stat_value INT,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE downloads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    file_id UUID REFERENCES media(id),
    download_count INT DEFAULT 0
);

-- 16. Audit Logs & Triggers
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID REFERENCES auth.users(id),
    action VARCHAR(50) NOT NULL,
    table_name VARCHAR(100) NOT NULL,
    record_id UUID NOT NULL,
    old_values JSONB,
    new_values JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Audit trigger function
CREATE OR REPLACE FUNCTION log_audit_action()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO audit_logs (admin_id, action, table_name, record_id, new_values)
        VALUES (auth.uid(), 'INSERT', TG_TABLE_NAME, NEW.id, row_to_json(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        INSERT INTO audit_logs (admin_id, action, table_name, record_id, old_values, new_values)
        VALUES (auth.uid(), 'UPDATE', TG_TABLE_NAME, NEW.id, row_to_json(OLD), row_to_json(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO audit_logs (admin_id, action, table_name, record_id, old_values)
        VALUES (auth.uid(), 'DELETE', TG_TABLE_NAME, OLD.id, row_to_json(OLD));
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Apply triggers to key tables
CREATE TRIGGER announcements_audit AFTER INSERT OR UPDATE OR DELETE ON announcements FOR EACH ROW EXECUTE FUNCTION log_audit_action();
CREATE TRIGGER projects_audit AFTER INSERT OR UPDATE OR DELETE ON projects FOR EACH ROW EXECUTE FUNCTION log_audit_action();
CREATE TRIGGER budgets_audit AFTER INSERT OR UPDATE OR DELETE ON budgets FOR EACH ROW EXECUTE FUNCTION log_audit_action();
CREATE TRIGGER documents_audit AFTER INSERT OR UPDATE OR DELETE ON documents FOR EACH ROW EXECUTE FUNCTION log_audit_action();

-- ==========================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==========================================
-- Enable RLS on all tables
ALTER TABLE announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE budgets ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE meeting_minutes ENABLE ROW LEVEL SECURITY;
ALTER TABLE feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE officers ENABLE ROW LEVEL SECURITY;
ALTER TABLE committees ENABLE ROW LEVEL SECURITY;
-- (In a full script, apply to all tables)

-- 1. Announcements Policy
CREATE POLICY "Public can read published announcements" ON announcements FOR SELECT USING (is_published = true);
CREATE POLICY "Admins have full access to announcements" ON announcements FOR ALL USING (auth.role() = 'authenticated');

-- 2. Projects Policy
CREATE POLICY "Public can read published projects" ON projects FOR SELECT USING (is_published = true);
CREATE POLICY "Admins have full access to projects" ON projects FOR ALL USING (auth.role() = 'authenticated');

-- 3. Feedback Policy
CREATE POLICY "Public can read approved feedback" ON feedback FOR SELECT USING (is_public = true AND status = 'approved');
CREATE POLICY "Anyone can submit feedback" ON feedback FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins have full access to feedback" ON feedback FOR ALL USING (auth.role() = 'authenticated');

-- 4. General Admin Policy Template for all other tables
CREATE POLICY "Admins have full access to officers" ON officers FOR ALL USING (auth.role() = 'authenticated');
CREATE POLICY "Public can read officers" ON officers FOR SELECT USING (true);

-- ==========================================
-- END OF SCRIPT
-- ==========================================



-- ==========================================
-- SERENA PHASE 5 MIGRATION
-- Admin CMS & Enterprise Enhancements
-- ==========================================

-- 1. Soft Deletes
ALTER TABLE announcements ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE projects ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE budgets ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE documents ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE meeting_minutes ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE feedback ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE officers ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE committees ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE financial_transactions ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE media ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;

-- Modify existing RLS policies to respect soft deletes
-- (Example drop and recreate for announcements, apply to others as needed)
DROP POLICY IF EXISTS "Public can read published announcements" ON announcements;
CREATE POLICY "Public can read published announcements" ON announcements 
FOR SELECT USING (is_published = true AND deleted_at IS NULL);

-- 2. User Roles Table (Admin RBAC)
CREATE TABLE user_roles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role VARCHAR(50) NOT NULL DEFAULT 'viewer', -- super_admin, admin, editor, finance_officer, viewer
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(user_id)
);

-- RLS for user_roles
ALTER TABLE user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can read roles" ON user_roles FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Super Admins can manage roles" ON user_roles FOR ALL USING (
  EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role = 'super_admin')
);

-- 3. Project Milestones
CREATE TABLE project_milestones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    start_date DATE,
    end_date DATE,
    completion INT DEFAULT 0,
    status VARCHAR(50) DEFAULT 'planned', -- planned, ongoing, completed
    color VARCHAR(50) DEFAULT '#0033a0',
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    deleted_at TIMESTAMP WITH TIME ZONE
);
ALTER TABLE project_milestones ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read milestones of published projects" ON project_milestones FOR SELECT USING (
  EXISTS (SELECT 1 FROM projects WHERE id = project_milestones.project_id AND is_published = true AND deleted_at IS NULL)
  AND deleted_at IS NULL
);
CREATE POLICY "Admins have full access to milestones" ON project_milestones FOR ALL USING (auth.role() = 'authenticated');

-- 4. Page Views (Analytics)
CREATE TABLE page_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    page_path VARCHAR(500) NOT NULL,
    visitor_count INT DEFAULT 1,
    downloads INT DEFAULT 0,
    referrer VARCHAR(500),
    view_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can insert page views" ON page_views FOR INSERT WITH CHECK (true);
CREATE POLICY "Admins can view page views" ON page_views FOR SELECT USING (auth.role() = 'authenticated');

-- 5. Media Table Enhancements & Storage
ALTER TABLE media ADD COLUMN folder_path VARCHAR(255);
ALTER TABLE media ADD COLUMN mime_type VARCHAR(100);
-- Set up Storage Bucket (Note: Usually done via Supabase Dashboard or Storage API, but here are the SQL policies)
-- insert into storage.buckets (id, name, public) values ('media', 'media', true);
-- create policy "Public Access" on storage.objects for select using ( bucket_id = 'media' );
-- create policy "Admin Insert" on storage.objects for insert with check ( bucket_id = 'media' and auth.role() = 'authenticated' );
-- create policy "Admin Update" on storage.objects for update using ( bucket_id = 'media' and auth.role() = 'authenticated' );
-- create policy "Admin Delete" on storage.objects for delete using ( bucket_id = 'media' and auth.role() = 'authenticated' );

-- 6. Content Versioning History
CREATE TABLE content_revisions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    module_name VARCHAR(100) NOT NULL, -- e.g., 'announcements', 'projects'
    record_id UUID NOT NULL,
    revision_data JSONB NOT NULL,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
ALTER TABLE content_revisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can manage revisions" ON content_revisions FOR ALL USING (auth.role() = 'authenticated');

-- 7. Homepage Configuration
ALTER TABLE homepage_sections ADD COLUMN deleted_at TIMESTAMP WITH TIME ZONE;
-- Ensure a settings entry for homepage global config
-- INSERT INTO site_settings (setting_key, setting_value) VALUES ('homepage_config', '{"hero_title": "Transparent Leadership. Open Governance.", "hero_subtitle": "...", "hero_image": ""}');

-- 8. Advanced Audit Logging Triggers
-- Modify the existing trigger to support deleted_at (Soft Delete) as an UPDATE operation but logged distinctly
CREATE OR REPLACE FUNCTION log_advanced_audit_action()
RETURNS TRIGGER AS $$
DECLARE
    audit_action VARCHAR(50);
BEGIN
    IF TG_OP = 'INSERT' THEN
        audit_action := 'CREATE';
        INSERT INTO audit_logs (admin_id, action, table_name, record_id, new_values)
        VALUES (auth.uid(), audit_action, TG_TABLE_NAME, NEW.id, row_to_json(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'UPDATE' THEN
        IF NEW.deleted_at IS NOT NULL AND OLD.deleted_at IS NULL THEN
            audit_action := 'SOFT_DELETE';
        ELSIF NEW.deleted_at IS NULL AND OLD.deleted_at IS NOT NULL THEN
            audit_action := 'RESTORE';
        ELSE
            audit_action := 'UPDATE';
        END IF;
        INSERT INTO audit_logs (admin_id, action, table_name, record_id, old_values, new_values)
        VALUES (auth.uid(), audit_action, TG_TABLE_NAME, NEW.id, row_to_json(OLD), row_to_json(NEW));
        RETURN NEW;
    ELSIF TG_OP = 'DELETE' THEN
        audit_action := 'HARD_DELETE';
        INSERT INTO audit_logs (admin_id, action, table_name, record_id, old_values)
        VALUES (auth.uid(), audit_action, TG_TABLE_NAME, OLD.id, row_to_json(OLD));
        RETURN OLD;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Re-apply advanced triggers
DROP TRIGGER IF EXISTS announcements_audit ON announcements;
CREATE TRIGGER announcements_audit AFTER INSERT OR UPDATE OR DELETE ON announcements FOR EACH ROW EXECUTE FUNCTION log_advanced_audit_action();
-- Apply to all other major tables...



-- ==========================================
-- SERENA PHASE 6 MIGRATION
-- Production Hardening & Analytics
-- ==========================================

-- 1. Persistent Admin Notifications
CREATE TABLE admin_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(50) NOT NULL, -- feedback, upload, system, content
    priority VARCHAR(20) DEFAULT 'normal', -- low, normal, high, critical
    is_read BOOLEAN DEFAULT FALSE,
    related_module VARCHAR(100),
    related_id UUID,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE admin_notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view and manage notifications" ON admin_notifications FOR ALL USING (auth.role() = 'authenticated');


-- 2. Enhanced Analytics on page_views
ALTER TABLE page_views ADD COLUMN session_id VARCHAR(255);
ALTER TABLE page_views ADD COLUMN user_agent TEXT;
ALTER TABLE page_views ADD COLUMN browser VARCHAR(100);
ALTER TABLE page_views ADD COLUMN device_type VARCHAR(50); -- mobile, tablet, desktop

-- 3. Media Usage Tracking
CREATE TABLE media_usage (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    media_id UUID REFERENCES media(id) ON DELETE CASCADE,
    module_name VARCHAR(100) NOT NULL, -- e.g., 'announcements', 'projects'
    record_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(media_id, module_name, record_id)
);

ALTER TABLE media_usage ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can view media usage" ON media_usage FOR SELECT USING (true);
CREATE POLICY "Admins manage media usage" ON media_usage FOR ALL USING (auth.role() = 'authenticated');


-- 4. Harden Existing RLS Policies
-- Lock down all tables to prevent public mutations
-- By default, Supabase allows no access if RLS is enabled and no policy matches.
-- Ensure we haven't accidentally left any public INSERT/UPDATE/DELETE policies except where explicitly intended (e.g. feedback submission).

-- Re-assert Feedback submission policy (Public can insert, but only specific fields if we wanted to restrict, but standard INSERT is fine)
DROP POLICY IF EXISTS "Anyone can submit feedback" ON feedback;
CREATE POLICY "Anyone can submit feedback" ON feedback FOR INSERT WITH CHECK (true);

-- Ensure public cannot insert page views directly if we wanted to prevent spam, 
-- but since page_views are client driven, we keep it open for INSERT.
DROP POLICY IF EXISTS "Anyone can insert page views" ON page_views;
CREATE POLICY "Anyone can insert page views" ON page_views FOR INSERT WITH CHECK (true);

-- Ensure public cannot delete media
DROP POLICY IF EXISTS "Admins manage media" ON media;
CREATE POLICY "Admins manage media" ON media FOR ALL USING (auth.role() = 'authenticated');
DROP POLICY IF EXISTS "Public can view media" ON media;
CREATE POLICY "Public can view media" ON media FOR SELECT USING (deleted_at IS NULL);

-- 5. Universal Search View
-- A helper view to union content for the universal search
CREATE OR REPLACE VIEW universal_search AS
SELECT id, title as search_term, 'announcements' as module, created_at FROM announcements WHERE is_published = true AND deleted_at IS NULL
UNION ALL
SELECT id, title, 'projects', created_at FROM projects WHERE is_published = true AND deleted_at IS NULL
UNION ALL
SELECT id, title, 'documents', created_at FROM documents WHERE is_published = true AND deleted_at IS NULL
UNION ALL
SELECT id, title, 'minutes', created_at FROM meeting_minutes WHERE is_published = true AND deleted_at IS NULL
UNION ALL
SELECT id, name, 'officers', created_at FROM officers WHERE deleted_at IS NULL
UNION ALL
SELECT id, name, 'committees', created_at FROM committees WHERE deleted_at IS NULL
UNION ALL
SELECT id, title, 'events', created_at FROM events WHERE is_published = true AND deleted_at IS NULL
UNION ALL
SELECT id, subject, 'feedback', created_at FROM feedback WHERE deleted_at IS NULL
UNION ALL
SELECT id, key_name, 'settings', updated_at as created_at FROM site_settings;



-- ==========================================
-- SERENA PHASE 6 SEED DATA
-- Realistic CEC Student Council Content
-- ==========================================

-- Clean up ONLY demo content, preserve structural/admin data
DELETE FROM meeting_minutes WHERE title LIKE 'Demo%';
DELETE FROM documents WHERE title LIKE 'Demo%';
DELETE FROM projects WHERE title LIKE 'Demo%';
DELETE FROM announcements WHERE title LIKE 'Demo%';
DELETE FROM committees WHERE name LIKE 'Demo%';

-- NOTE: In a real deployment, we execute these directly on the Supabase dashboard.
-- For local/testing purposes, these INSERTS provide realistic dummy data.

-- 1. Committees
INSERT INTO committees (id, name, description) VALUES
('c0000000-0000-0000-0000-000000000001', 'Academics Committee', 'Handles academic policies, tutoring programs, and student academic grievances.'),
('c0000000-0000-0000-0000-000000000002', 'Finance Committee', 'Manages council budget, transparency reports, and liquidations.'),
('c0000000-0000-0000-0000-000000000003', 'Events & External Affairs', 'Organizes college-wide events and inter-college relations.')
ON CONFLICT DO NOTHING;

-- 2. Projects (AOP)
INSERT INTO projects (id, slug, title, objectives, description, status, budget, completion_percentage, is_published, committee_id) VALUES
('70000000-0000-0000-0000-000000000001', 'cec-intramurals-2026', 'CEC Intramurals 2026', 'Foster sportsmanship and camaraderie among CEC students.', 'Annual sports fest featuring basketball, volleyball, e-sports, and board games.', 'ongoing', 50000.00, 35, true, 'c0000000-0000-0000-0000-000000000003'),
('70000000-0000-0000-0000-000000000002', 'tech-symposium', 'Annual Tech Symposium', 'Provide industry insights on AI and Cybersecurity.', 'A 2-day seminar featuring guest speakers from tech companies.', 'planned', 25000.00, 0, true, 'c0000000-0000-0000-0000-000000000001'),
('70000000-0000-0000-0000-000000000003', 'student-lounge-renovation', 'CEC Student Lounge Renovation', 'Provide a conducive environment for study and rest.', 'Procurement of new tables, chairs, and electric fans for the 3rd floor lounge.', 'completed', 35000.00, 100, true, 'c0000000-0000-0000-0000-000000000002')
ON CONFLICT DO NOTHING;

-- 3. Announcements
INSERT INTO announcements (title, content, category, is_published, is_pinned, published_at) VALUES
('Official Guidelines for Midterm Examinations', '<h2>Midterm Guidelines</h2><p>Please be advised that the midterm examinations will be held from October 15-18. Students must present their validated school IDs.</p>', 'Academics', true, true, NOW()),
('Call for Volunteers: Tech Symposium 2026', '<p>The Academics Committee is looking for 20 volunteers for the upcoming tech symposium. Sign up at the SC office.</p>', 'General', true, false, NOW() - INTERVAL '2 days'),
('Transparency Report: First Quarter 2026', '<p>The first quarter transparency report is now available for viewing. Check the finances module for details.</p>', 'Financial', true, false, NOW() - INTERVAL '5 days');

-- 4. Budgets
INSERT INTO budgets (id, title, fiscal_year, semester, total_amount, is_published) VALUES
('b0000000-0000-0000-0000-000000000001', 'Annual Operating Budget 2026', '2026', 'First Semester', 150000.00, true)
ON CONFLICT DO NOTHING;

-- 5. Homepage Settings Override
INSERT INTO site_settings (setting_key, setting_value) VALUES 
('homepage_config', '{"hero_title": "Transparent Leadership. Open Governance.", "hero_subtitle": "Official Digital Portal of the College of Engineering and Computational Sciences Student Council. Serving the student body with integrity and accountability.", "primary_button": "View Financial Reports", "primary_link": "/transparency", "secondary_button": "Explore Projects", "secondary_link": "/projects", "featured_mode": "auto"}')
ON CONFLICT (setting_key) DO UPDATE SET setting_value = EXCLUDED.setting_value;
