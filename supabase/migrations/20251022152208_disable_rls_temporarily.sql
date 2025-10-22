-- Temporarily disable RLS for testing
-- ⚠️ WARNING: This is for development only - DO NOT use in production

-- Disable RLS on profiles table temporarily
ALTER TABLE public.profiles DISABLE ROW LEVEL SECURITY;

-- Disable RLS on projects table temporarily  
ALTER TABLE public.projects DISABLE ROW LEVEL SECURITY;

-- Allow all operations on storage
DROP POLICY IF EXISTS "Users can upload project files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view project files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own project files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own project files" ON storage.objects;

-- Create permissive storage policies
CREATE POLICY "Allow all operations on project files" ON storage.objects
  FOR ALL USING (bucket_id = 'project-files');
