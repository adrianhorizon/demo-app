-- Enhance projects table with additional fields for detailed project information
ALTER TABLE public.projects 
ADD COLUMN IF NOT EXISTS brand_name TEXT,
ADD COLUMN IF NOT EXISTS brand_description TEXT,
ADD COLUMN IF NOT EXISTS target_audience TEXT,
ADD COLUMN IF NOT EXISTS has_style_guide TEXT DEFAULT 'no' CHECK (has_style_guide IN ('yes', 'partial', 'no')),
ADD COLUMN IF NOT EXISTS style_guide_description TEXT;
