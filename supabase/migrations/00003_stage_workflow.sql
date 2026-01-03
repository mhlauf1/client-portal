-- ============================================
-- Stage Workflow System
-- Template-based project stages with structured fields
-- ============================================

-- ============================================
-- TABLE: stage_templates
-- User-owned reusable workflow templates
-- ============================================
CREATE TABLE stage_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- TABLE: stage_template_stages
-- Individual stages within a template
-- ============================================
CREATE TABLE stage_template_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID NOT NULL REFERENCES stage_templates(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  field_schema JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- TABLE: project_stages
-- Stages applied to a specific project
-- ============================================
CREATE TABLE project_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  template_stage_id UUID REFERENCES stage_template_stages(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  position INTEGER NOT NULL DEFAULT 0,
  field_schema JSONB DEFAULT '[]'::jsonb,
  field_values JSONB DEFAULT '{}'::jsonb,
  notes TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'in_progress', 'completed')),
  visible_to_client BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================
-- TABLE: stage_files
-- Files attached to specific stages
-- ============================================
CREATE TABLE stage_files (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stage_id UUID NOT NULL REFERENCES project_stages(id) ON DELETE CASCADE,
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
CREATE INDEX idx_stage_templates_user_id ON stage_templates(user_id);
CREATE INDEX idx_stage_template_stages_template_id ON stage_template_stages(template_id);
CREATE INDEX idx_project_stages_project_id ON project_stages(project_id);
CREATE INDEX idx_stage_files_stage_id ON stage_files(stage_id);

-- ============================================
-- TRIGGERS for updated_at
-- ============================================
CREATE TRIGGER update_stage_templates_updated_at
  BEFORE UPDATE ON stage_templates
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_project_stages_updated_at
  BEFORE UPDATE ON project_stages
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE stage_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE stage_template_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE stage_files ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES: stage_templates
-- Users can only CRUD their own templates
-- ============================================
CREATE POLICY "Users can view own templates"
  ON stage_templates FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create templates"
  ON stage_templates FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own templates"
  ON stage_templates FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own templates"
  ON stage_templates FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- RLS POLICIES: stage_template_stages
-- Users can CRUD stages of their own templates
-- ============================================
CREATE POLICY "Users can view own template stages"
  ON stage_template_stages FOR SELECT
  USING (
    template_id IN (
      SELECT id FROM stage_templates WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create template stages"
  ON stage_template_stages FOR INSERT
  WITH CHECK (
    template_id IN (
      SELECT id FROM stage_templates WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own template stages"
  ON stage_template_stages FOR UPDATE
  USING (
    template_id IN (
      SELECT id FROM stage_templates WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own template stages"
  ON stage_template_stages FOR DELETE
  USING (
    template_id IN (
      SELECT id FROM stage_templates WHERE user_id = auth.uid()
    )
  );

-- ============================================
-- RLS POLICIES: project_stages
-- Users can CRUD stages of their projects
-- ============================================
CREATE POLICY "Users can view own project stages"
  ON project_stages FOR SELECT
  USING (
    project_id IN (
      SELECT p.id FROM projects p
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create project stages"
  ON project_stages FOR INSERT
  WITH CHECK (
    project_id IN (
      SELECT p.id FROM projects p
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update own project stages"
  ON project_stages FOR UPDATE
  USING (
    project_id IN (
      SELECT p.id FROM projects p
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own project stages"
  ON project_stages FOR DELETE
  USING (
    project_id IN (
      SELECT p.id FROM projects p
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

-- Portal access: Allow SELECT for visible stages
CREATE POLICY "Portal can view visible project stages"
  ON project_stages FOR SELECT
  USING (visible_to_client = true);

-- ============================================
-- RLS POLICIES: stage_files
-- Users can CRUD files of their project stages
-- ============================================
CREATE POLICY "Users can view own stage files"
  ON stage_files FOR SELECT
  USING (
    stage_id IN (
      SELECT ps.id FROM project_stages ps
      JOIN projects p ON ps.project_id = p.id
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can upload stage files"
  ON stage_files FOR INSERT
  WITH CHECK (
    stage_id IN (
      SELECT ps.id FROM project_stages ps
      JOIN projects p ON ps.project_id = p.id
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete own stage files"
  ON stage_files FOR DELETE
  USING (
    stage_id IN (
      SELECT ps.id FROM project_stages ps
      JOIN projects p ON ps.project_id = p.id
      JOIN clients c ON p.client_id = c.id
      WHERE c.user_id = auth.uid()
    )
  );

-- Portal access: Allow SELECT for stage files (inherits from stage visibility)
CREATE POLICY "Portal can view stage files"
  ON stage_files FOR SELECT
  USING (
    stage_id IN (
      SELECT id FROM project_stages WHERE visible_to_client = true
    )
  );

-- ============================================
-- FUNCTION: Create default templates for new users
-- ============================================
CREATE OR REPLACE FUNCTION create_default_stage_templates()
RETURNS trigger AS $$
DECLARE
  web_template_id UUID;
BEGIN
  -- Create "Web Project" template
  INSERT INTO stage_templates (user_id, name, description, is_default)
  VALUES (
    NEW.id,
    'Web Project',
    'Standard workflow for web design and development projects',
    true
  )
  RETURNING id INTO web_template_id;

  -- Stage 1: Planning & Kickoff
  INSERT INTO stage_template_stages (template_id, name, description, position, field_schema)
  VALUES (
    web_template_id,
    'Planning & Kickoff',
    'Initial discovery, requirements gathering, and project planning',
    0,
    '[
      {"key": "project_goals", "label": "Project Goals", "type": "textarea"},
      {"key": "target_audience", "label": "Target Audience", "type": "textarea"},
      {"key": "timeline", "label": "Timeline & Milestones", "type": "textarea"},
      {"key": "technical_requirements", "label": "Technical Requirements", "type": "textarea"}
    ]'::jsonb
  );

  -- Stage 2: Design & Development
  INSERT INTO stage_template_stages (template_id, name, description, position, field_schema)
  VALUES (
    web_template_id,
    'Design & Development',
    'Design mockups, development, and iterative feedback',
    1,
    '[
      {"key": "design_direction", "label": "Design Direction", "type": "textarea"},
      {"key": "color_palette", "label": "Color Palette & Branding", "type": "textarea"},
      {"key": "copy_strategy", "label": "Copy Strategy", "type": "textarea"},
      {"key": "development_notes", "label": "Development Notes", "type": "textarea"}
    ]'::jsonb
  );

  -- Stage 3: Post Production
  INSERT INTO stage_template_stages (template_id, name, description, position, field_schema)
  VALUES (
    web_template_id,
    'Post Production',
    'SEO, meta data, testing, and launch preparation',
    2,
    '[
      {"key": "seo_strategy", "label": "SEO Strategy", "type": "textarea"},
      {"key": "meta_data", "label": "Meta Data", "type": "textarea"},
      {"key": "testing_checklist", "label": "Testing Checklist", "type": "textarea"},
      {"key": "launch_notes", "label": "Launch Notes", "type": "textarea"}
    ]'::jsonb
  );

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create defaults on profile creation
CREATE TRIGGER on_profile_created_add_templates
  AFTER INSERT ON profiles
  FOR EACH ROW EXECUTE FUNCTION create_default_stage_templates();

-- ============================================
-- FUNCTION: Apply template to project
-- Creates project_stages from a template
-- ============================================
CREATE OR REPLACE FUNCTION apply_template_to_project(
  p_project_id UUID,
  p_template_id UUID
)
RETURNS void AS $$
BEGIN
  -- Delete existing stages for this project
  DELETE FROM project_stages WHERE project_id = p_project_id;

  -- Copy stages from template
  INSERT INTO project_stages (
    project_id,
    template_stage_id,
    name,
    description,
    position,
    field_schema
  )
  SELECT
    p_project_id,
    sts.id,
    sts.name,
    sts.description,
    sts.position,
    sts.field_schema
  FROM stage_template_stages sts
  WHERE sts.template_id = p_template_id
  ORDER BY sts.position;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
