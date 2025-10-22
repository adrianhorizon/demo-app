-- Ensure project-files bucket exists and is properly configured
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES (
  'project-files', 
  'project-files', 
  true, 
  52428800, -- 50MB limit
  ARRAY['image/*', 'application/pdf', 'application/zip', 'text/*', 'application/vnd.adobe.*', 'application/vnd.corel.*']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = 52428800,
  allowed_mime_types = ARRAY['image/*', 'application/pdf', 'application/zip', 'text/*', 'application/vnd.adobe.*', 'application/vnd.corel.*'];
