-- Enable nanoid function for access codes
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Function to generate nanoid-style access codes
CREATE OR REPLACE FUNCTION nanoid(size int DEFAULT 12)
RETURNS text AS $$
DECLARE
  alphabet text := '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  idBuilder text := '';
  i int := 0;
  bytes bytea;
  byte_index int;
BEGIN
  bytes := gen_random_bytes(size);
  WHILE i < size LOOP
    byte_index := get_byte(bytes, i) % 62;
    idBuilder := idBuilder || substr(alphabet, byte_index + 1, 1);
    i := i + 1;
  END LOOP;
  RETURN idBuilder;
END
$$ LANGUAGE plpgsql VOLATILE;

-- ============================================
-- TABLE: profiles
-- Extends Supabase auth.users
-- ============================================
CREATE TABLE profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  business_name TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- TABLE: clients
-- ============================================
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  company TEXT,
  access_code TEXT UNIQUE NOT NULL DEFAULT nanoid(12),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- TABLE: projects
-- ============================================
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'not_started' CHECK (status IN ('not_started', 'in_progress', 'review', 'completed')),
  progress INTEGER DEFAULT 0 CHECK (progress >= 0 AND progress <= 100),
  due_date DATE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- TABLE: updates
-- ============================================
CREATE TABLE updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- TABLE: files
-- ============================================
CREATE TABLE files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  storage_path TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  uploaded_by TEXT DEFAULT 'freelancer' CHECK (uploaded_by IN ('freelancer', 'client')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- INDEXES for better query performance
-- ============================================
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_clients_access_code ON clients(access_code);
CREATE INDEX idx_projects_client_id ON projects(client_id);
CREATE INDEX idx_updates_project_id ON updates(project_id);
CREATE INDEX idx_files_project_id ON files(project_id);

-- ============================================
-- TRIGGERS for updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at
  BEFORE UPDATE ON projects
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE files ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES: profiles
-- Users can only read/update their own profile
-- ============================================
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- ============================================
-- RLS POLICIES: clients
-- Users can only CRUD their own clients
-- ============================================
CREATE POLICY "Users can view own clients"
  ON clients FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create clients"
  ON clients FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own clients"
  ON clients FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own clients"
  ON clients FOR DELETE
  USING (auth.uid() = user_id);

-- Portal access: Allow SELECT via access_code (no auth required)
CREATE POLICY "Portal access via access code"
  ON clients FOR SELECT
  USING (true);  -- We filter by access_code in the query

-- ============================================
-- RLS POLICIES: projects
-- Users can only CRUD projects belonging to their clients
-- ============================================
CREATE POLICY "Users can view projects of own clients"
  ON projects FOR SELECT
  USING (
    client_id IN (
      SELECT id FROM clients WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create projects for own clients"
  ON projects FOR INSERT
  WITH CHECK (
    client_id IN (
      SELECT id FROM clients WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update projects of own clients"
  ON projects FOR UPDATE
  USING (
    client_id IN (
      SELECT id FROM clients WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete projects of own clients"
  ON projects FOR DELETE
  USING (
    client_id IN (
      SELECT id FROM clients WHERE user_id = auth.uid()
    )
  );

-- Portal access: Allow SELECT for projects
CREATE POLICY "Portal can view projects"
  ON projects FOR SELECT
  USING (true);

-- ============================================
-- RLS POLICIES: updates
-- Users can only CRUD updates for their projects
-- ============================================
CREATE POLICY "Users can view updates of own projects"
  ON updates FOR SELECT
  USING (
    project_id IN (
      SELECT p.id FROM projects p
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create updates for own projects"
  ON updates FOR INSERT
  WITH CHECK (
    project_id IN (
      SELECT p.id FROM projects p
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own project updates"
  ON updates FOR UPDATE
  USING (
    project_id IN (
      SELECT p.id FROM projects p
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own project updates"
  ON updates FOR DELETE
  USING (
    project_id IN (
      SELECT p.id FROM projects p
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

-- Portal access: Allow SELECT for updates
CREATE POLICY "Portal can view updates"
  ON updates FOR SELECT
  USING (true);

-- ============================================
-- RLS POLICIES: files
-- Users can only CRUD files for their projects
-- ============================================
CREATE POLICY "Users can view files of own projects"
  ON files FOR SELECT
  USING (
    project_id IN (
      SELECT p.id FROM projects p
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can upload files to own projects"
  ON files FOR INSERT
  WITH CHECK (
    project_id IN (
      SELECT p.id FROM projects p
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update files of own projects"
  ON files FOR UPDATE
  USING (
    project_id IN (
      SELECT p.id FROM projects p
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete files of own projects"
  ON files FOR DELETE
  USING (
    project_id IN (
      SELECT p.id FROM projects p
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

-- Portal access: Allow SELECT for files
CREATE POLICY "Portal can view files"
  ON files FOR SELECT
  USING (true);

-- ============================================
-- FUNCTION: Create profile on user signup
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to auto-create profile on signup
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
