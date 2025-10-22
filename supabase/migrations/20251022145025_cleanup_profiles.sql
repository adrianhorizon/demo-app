-- Clean up existing data and ensure proper setup
-- This will help with any existing authentication issues

-- Delete any orphaned profiles (users that don't exist in auth.users)
DELETE FROM public.profiles 
WHERE id NOT IN (
  SELECT id FROM auth.users
);

-- Delete any orphaned projects
DELETE FROM public.projects 
WHERE created_by NOT IN (
  SELECT id FROM public.profiles
);

-- Ensure RLS is properly enabled
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Verify policies are in place
-- (Policies should already be created from previous migration)
