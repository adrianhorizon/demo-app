-- Fix RLS policies to allow proper project creation and file uploads

-- Drop all existing policies
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;

DROP POLICY IF EXISTS "projects_select_created" ON public.projects;
DROP POLICY IF EXISTS "projects_select_assigned" ON public.projects;
DROP POLICY IF EXISTS "projects_insert_own" ON public.projects;
DROP POLICY IF EXISTS "projects_update_own" ON public.projects;
DROP POLICY IF EXISTS "projects_delete_own" ON public.projects;

-- Recreate profiles policies
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Recreate projects policies
CREATE POLICY "projects_select_created" ON public.projects
  FOR SELECT USING (created_by = auth.uid());

CREATE POLICY "projects_select_assigned" ON public.projects
  FOR SELECT USING (assigned_to = auth.uid());

CREATE POLICY "projects_insert_own" ON public.projects
  FOR INSERT WITH CHECK (created_by = auth.uid());

CREATE POLICY "projects_update_own" ON public.projects
  FOR UPDATE USING (created_by = auth.uid());

CREATE POLICY "projects_delete_own" ON public.projects
  FOR DELETE USING (created_by = auth.uid());

-- Fix storage policies
DROP POLICY IF EXISTS "Users can upload project files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view project files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own project files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own project files" ON storage.objects;

-- Create new storage policies
CREATE POLICY "Users can upload project files" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'project-files' AND
    auth.uid() IS NOT NULL
  );

CREATE POLICY "Users can view project files" ON storage.objects
  FOR SELECT USING (
    bucket_id = 'project-files' AND
    auth.uid() IS NOT NULL
  );

CREATE POLICY "Users can update their own project files" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'project-files' AND
    auth.uid() IS NOT NULL
  );

CREATE POLICY "Users can delete their own project files" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'project-files' AND
    auth.uid() IS NOT NULL
  );
