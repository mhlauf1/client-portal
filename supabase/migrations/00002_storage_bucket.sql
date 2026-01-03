-- Create storage bucket for project files
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-files', 'project-files', false)
ON CONFLICT (id) DO NOTHING;

-- RLS policy: Authenticated users can upload files
CREATE POLICY "Authenticated users can upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'project-files');

-- RLS policy: Authenticated users can view their project files
CREATE POLICY "Users can view project files"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'project-files');

-- RLS policy: Authenticated users can delete their project files
CREATE POLICY "Users can delete project files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'project-files');

-- RLS policy: Allow public access for portal (via signed URLs)
CREATE POLICY "Public access via signed URLs"
ON storage.objects FOR SELECT
TO anon
USING (bucket_id = 'project-files');
