-- Seed data for Client Portal
-- Run this after running migrations

-- Note: This assumes you have a user created via the app's registration flow
-- The user_id should be replaced with an actual user ID from auth.users

-- Example: First create a test user via the registration page, then update this file
-- with the correct user_id

-- Sample clients (replace 'YOUR_USER_ID' with actual UUID from profiles table)
-- INSERT INTO clients (user_id, name, email, company, access_code) VALUES
-- ('YOUR_USER_ID', 'Acme Corporation', 'contact@acme.com', 'Acme Corp', 'demo-acme-123'),
-- ('YOUR_USER_ID', 'TechStartup Inc', 'hello@techstartup.io', 'TechStartup', 'demo-tech-456'),
-- ('YOUR_USER_ID', 'Jane Smith', 'jane.smith@email.com', NULL, 'demo-jane-789');

-- To generate test data after registration:
-- 1. Register a new account at /register
-- 2. Get your user ID from the profiles table
-- 3. Run the following SQL (replacing YOUR_USER_ID):

/*
-- Create test clients
INSERT INTO clients (user_id, name, email, company, access_code)
SELECT
  id,
  'Acme Corporation',
  'contact@acme.com',
  'Acme Corp',
  'demo-acme-123'
FROM profiles
LIMIT 1;

INSERT INTO clients (user_id, name, email, company, access_code)
SELECT
  id,
  'TechStartup Inc',
  'hello@techstartup.io',
  'TechStartup',
  'demo-tech-456'
FROM profiles
LIMIT 1;

-- Create test projects for first client
INSERT INTO projects (client_id, name, description, status, progress, due_date)
SELECT
  c.id,
  'Website Redesign',
  'Complete redesign of company website with modern stack',
  'in_progress',
  65,
  CURRENT_DATE + INTERVAL '30 days'
FROM clients c
WHERE c.access_code = 'demo-acme-123';

INSERT INTO projects (client_id, name, description, status, progress, due_date)
SELECT
  c.id,
  'Mobile App Development',
  'Native iOS and Android application',
  'not_started',
  0,
  CURRENT_DATE + INTERVAL '90 days'
FROM clients c
WHERE c.access_code = 'demo-acme-123';

-- Create test projects for second client
INSERT INTO projects (client_id, name, description, status, progress, due_date)
SELECT
  c.id,
  'MVP Development',
  'Building the initial product version',
  'review',
  90,
  CURRENT_DATE + INTERVAL '7 days'
FROM clients c
WHERE c.access_code = 'demo-tech-456';

-- Create sample updates
INSERT INTO updates (project_id, content)
SELECT
  p.id,
  'Completed homepage design mockups. Moving to development phase.'
FROM projects p
WHERE p.name = 'Website Redesign';

INSERT INTO updates (project_id, content)
SELECT
  p.id,
  'Header and navigation components are complete. Working on main content sections.'
FROM projects p
WHERE p.name = 'Website Redesign';

INSERT INTO updates (project_id, content)
SELECT
  p.id,
  'Final review feedback received. Making minor adjustments before launch.'
FROM projects p
WHERE p.name = 'MVP Development';
*/

-- Usage:
-- 1. Run migrations first: supabase/migrations/00001_initial_schema.sql
-- 2. Create storage bucket: supabase/migrations/00002_storage_bucket.sql
-- 3. Register a user via the app
-- 4. Uncomment and run the seed queries above

SELECT 'Seed file ready. Uncomment queries after creating a user.' as message;
