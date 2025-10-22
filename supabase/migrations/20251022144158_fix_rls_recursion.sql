-- Fix infinite recursion in RLS policies
-- Remove all existing policies and create simpler ones

-- Drop ALL existing policies
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can insert their own profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;

DROP POLICY IF EXISTS "Users can view projects they created" ON public.projects;
DROP POLICY IF EXISTS "Users can view projects assigned to them" ON public.projects;
DROP POLICY IF EXISTS "Admins can view all projects" ON public.projects;
DROP POLICY IF EXISTS "Users can create projects" ON public.projects;
DROP POLICY IF EXISTS "Users can update their own projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can update all projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can delete projects" ON public.projects;

-- Create simple policies for profiles
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Create simple policies for projects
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
