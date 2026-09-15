-- ============================================================
-- CEC-SC AY 2026-2027 — Committees & Officers Seed Script
-- Run this in the Supabase SQL Editor (one-time setup)
-- ============================================================

-- STEP 1: Create Committees
-- ============================================================
INSERT INTO committees (id, name, description, created_at, updated_at)
VALUES
  (
    gen_random_uuid(),
    'Executive Council',
    'The governing body of the CEC Student Council for AY 2026-2027, composed of the elected principal officers responsible for overall leadership, policy-making, and administration of the student council.',
    now(), now()
  ),
  (
    gen_random_uuid(),
    'Committee on Student Activities and Events',
    'Responsible for planning, organizing, and executing all student activities, programs, and events of the CEC Student Council for AY 2026-2027.',
    now(), now()
  ),
  (
    gen_random_uuid(),
    'Committee on Media and Photography',
    'Handles all media production, graphic design, photography, videography, and online content creation for the CEC Student Council AY 2026-2027.',
    now(), now()
  ),
  (
    gen_random_uuid(),
    'Committee on Sports and Wellness',
    'Oversees the sports programs, wellness activities, equipment management, and student engagement in physical activities for AY 2026-2027.',
    now(), now()
  )
ON CONFLICT DO NOTHING;

-- ============================================================
-- STEP 2: Insert Officers using committee names to get IDs
-- ============================================================

-- Helper: we use a WITH clause to resolve committee UUIDs by name

WITH
  exec_council    AS (SELECT id FROM committees WHERE name = 'Executive Council' AND deleted_at IS NULL LIMIT 1),
  events_com      AS (SELECT id FROM committees WHERE name = 'Committee on Student Activities and Events' AND deleted_at IS NULL LIMIT 1),
  media_com       AS (SELECT id FROM committees WHERE name = 'Committee on Media and Photography' AND deleted_at IS NULL LIMIT 1),
  sports_com      AS (SELECT id FROM committees WHERE name = 'Committee on Sports and Wellness' AND deleted_at IS NULL LIMIT 1)

INSERT INTO officers (
  id, name, position, biography, committee_id,
  term_start, term_end, created_at, updated_at
)
VALUES
  -- ── EXECUTIVE COUNCIL ─────────────────────────────────────
  (
    gen_random_uuid(),
    'Kirsten Colin P. Bermejo',
    'President',
    'Bachelor of Science in Software Engineering (BSSE). President of the CEC Student Council for AY 2026-2027.',
    (SELECT id FROM exec_council),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Mark Angelo P. Pabuayan',
    'Vice President for Internal Affairs',
    'Bachelor of Science in Software Engineering (BSSE). Vice President for Internal Affairs of the CEC Student Council for AY 2026-2027.',
    (SELECT id FROM exec_council),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Clyde Michael P. Bongat',
    'Vice President for External Affairs',
    'Bachelor of Engineering Technology — Mechanical Engineering Technology, Automotive (BET-MET Auto). Vice President for External Affairs of the CEC Student Council for AY 2026-2027.',
    (SELECT id FROM exec_council),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Erich Jane V. Agcaoili',
    'Executive Secretary',
    'Bachelor of Science in Civil Engineering (BSCE). Executive Secretary of the CEC Student Council for AY 2026-2027.',
    (SELECT id FROM exec_council),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Keith Ashley M. Rivero',
    'Assistant Secretary',
    'Bachelor of Science in Civil Engineering (BSCE). Assistant Secretary of the CEC Student Council for AY 2026-2027.',
    (SELECT id FROM exec_council),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Gene Vincent D. Mañago',
    'Treasurer',
    'Bachelor of Science in Information Technology (BSIT). Treasurer of the CEC Student Council for AY 2026-2027.',
    (SELECT id FROM exec_council),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Ariel August A. Ablay',
    'Assistant Treasurer',
    'Bachelor of Science in Computer Science (BSCS). Assistant Treasurer of the CEC Student Council for AY 2026-2027.',
    (SELECT id FROM exec_council),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Janice Olazo',
    'Auditor',
    'Bachelor of Science in Mathematics (BSMath). Auditor of the CEC Student Council for AY 2026-2027.',
    (SELECT id FROM exec_council),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Jeet Kumar',
    'Public Information Officer (P.I.O.)',
    'Bachelor of Science in Information Technology (BSIT). Public Information Officer of the CEC Student Council for AY 2026-2027.',
    (SELECT id FROM exec_council),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Maria Carmela Rosero',
    'Business Manager',
    'Bachelor of Engineering Technology — Mechanical Engineering Technology, Automotive (BET-MET Auto). Business Manager of the CEC Student Council for AY 2026-2027.',
    (SELECT id FROM exec_council),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Ralfh Gaor',
    'Business Manager',
    'Bachelor of Science in Information Technology (BSIT). Business Manager of the CEC Student Council for AY 2026-2027.',
    (SELECT id FROM exec_council),
    '2026-06-01', '2027-05-31', now(), now()
  ),

  -- ── COMMITTEE ON STUDENT ACTIVITIES AND EVENTS ─────────────
  (
    gen_random_uuid(),
    'Andrea Mae Balasbas',
    'Chairman on Student Activities and Events',
    'Bachelor of Science in Information Technology (BSIT). Chairman of the Committee on Student Activities and Events, CEC Student Council AY 2026-2027.',
    (SELECT id FROM events_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Jamairah Macalangcom',
    'Program Coordinator',
    'Bachelor of Science in Software Engineering (BSSE). Program Coordinator of the Committee on Student Activities and Events, CEC Student Council AY 2026-2027.',
    (SELECT id FROM events_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Alexis Transona',
    'Logistics Lead',
    'Bachelor of Engineering Technology — Mechanical Engineering Technology, Refrigeration and Air-Conditioning (BET-MET-RAC). Logistics Lead of the Committee on Student Activities and Events, CEC Student Council AY 2026-2027.',
    (SELECT id FROM events_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Ashley Jasmine Ortua',
    'Production Staff',
    'Bachelor of Science in Civil Engineering (BSCE). Production Staff of the Committee on Student Activities and Events, CEC Student Council AY 2026-2027.',
    (SELECT id FROM events_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),

  -- ── COMMITTEE ON MEDIA AND PHOTOGRAPHY ─────────────────────
  (
    gen_random_uuid(),
    'Lon Adlehcir Monserate',
    'Chairman on Media and Photography',
    'Bachelor of Science in Information Technology (BSIT). Chairman of the Committee on Media and Photography, CEC Student Council AY 2026-2027.',
    (SELECT id FROM media_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Danaya Pollarco',
    'Graphic Designer',
    'Bachelor of Science in Information Technology (BSIT). Graphic Designer of the Committee on Media and Photography, CEC Student Council AY 2026-2027.',
    (SELECT id FROM media_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Shane Bernice A. Rellora',
    'Graphic Designer',
    'Bachelor of Science in Software Engineering (BSSE). Graphic Designer of the Committee on Media and Photography, CEC Student Council AY 2026-2027.',
    (SELECT id FROM media_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Adleh Monserate',
    'Graphic Designer',
    'Bachelor of Science in Civil Engineering (BSCE). Graphic Designer of the Committee on Media and Photography, CEC Student Council AY 2026-2027.',
    (SELECT id FROM media_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Jorge Ellise Enon',
    'Videographer',
    'Bachelor of Science in Information Technology (BSIT). Videographer of the Committee on Media and Photography, CEC Student Council AY 2026-2027.',
    (SELECT id FROM media_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'John Lenard B. Avila',
    'Video Editor',
    'Bachelor of Science in Information Technology (BSIT). Video Editor of the Committee on Media and Photography, CEC Student Council AY 2026-2027.',
    (SELECT id FROM media_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Sheilonin Boholano',
    'Photographer',
    'Bachelor of Science in Mathematics (BSMath). Photographer of the Committee on Media and Photography, CEC Student Council AY 2026-2027.',
    (SELECT id FROM media_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Ian Ventanilla',
    'Photographer',
    'Bachelor of Science in Software Engineering (BSSE). Photographer of the Committee on Media and Photography, CEC Student Council AY 2026-2027.',
    (SELECT id FROM media_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Liezel Puerta',
    'Photographer',
    'Bachelor of Engineering Technology — Mechanical Engineering Technology, Automotive (BET-MET-AUTO). Photographer of the Committee on Media and Photography, CEC Student Council AY 2026-2027.',
    (SELECT id FROM media_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Johann Dane Boaquiña',
    'Online Content Creator',
    'Bachelor of Science in Computer Science (BSCS). Online Content Creator of the Committee on Media and Photography, CEC Student Council AY 2026-2027.',
    (SELECT id FROM media_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),

  -- ── COMMITTEE ON SPORTS AND WELLNESS ───────────────────────
  (
    gen_random_uuid(),
    'Kathea Aurellano',
    'Chairman on Sports and Wellness',
    'Bachelor of Science in Civil Engineering (BSCE). Chairman of the Committee on Sports and Wellness, CEC Student Council AY 2026-2027.',
    (SELECT id FROM sports_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'John Adrian Marinda',
    'Equipment and Facilities Officer',
    'Bachelor of Engineering Technology — Mechanical Engineering Technology, Automotive (BET-MET Auto). Equipment and Facilities Officer of the Committee on Sports and Wellness, CEC Student Council AY 2026-2027.',
    (SELECT id FROM sports_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),
  (
    gen_random_uuid(),
    'Mar Adrian P. Avila',
    'Engagement Officer',
    'Bachelor of Engineering Technology — Electrical Engineering Technology (BET-EET). Engagement Officer of the Committee on Sports and Wellness, CEC Student Council AY 2026-2027.',
    (SELECT id FROM sports_com),
    '2026-06-01', '2027-05-31', now(), now()
  ),

  -- ── FACULTY ADVISER ─────────────────────────────────────────
  (
    gen_random_uuid(),
    'Mr. Froiland B. Peñalosa',
    'Faculty Adviser',
    'Faculty Adviser of the CEC Student Council — IRAYA, Partido State University, AY 2026-2027.',
    NULL,
    '2026-06-01', '2027-05-31', now(), now()
  )
ON CONFLICT DO NOTHING;

-- ============================================================
-- VERIFY: Count what was inserted
-- ============================================================
SELECT
  (SELECT COUNT(*) FROM committees WHERE deleted_at IS NULL) AS committees,
  (SELECT COUNT(*) FROM officers WHERE deleted_at IS NULL)   AS officers;

-- Expected: committees = 4, officers = 30
-- ============================================================
