-- Run this AFTER the migration to create the default template for existing users
-- This will create the "Web Project" template for all users who don't have one

DO $$
DECLARE
  user_record RECORD;
  web_template_id UUID;
BEGIN
  -- Loop through all profiles that don't have any templates
  FOR user_record IN
    SELECT p.id
    FROM profiles p
    WHERE NOT EXISTS (
      SELECT 1 FROM stage_templates st WHERE st.user_id = p.id
    )
  LOOP
    -- Create "Web Project" template
    INSERT INTO stage_templates (user_id, name, description, is_default)
    VALUES (
      user_record.id,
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

    RAISE NOTICE 'Created template for user %', user_record.id;
  END LOOP;
END $$;
