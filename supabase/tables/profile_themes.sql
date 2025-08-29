-- Profile Themes Table
-- Stores theme and customization settings for user profiles
CREATE TABLE profile_themes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL UNIQUE,
  theme_name VARCHAR(50) DEFAULT 'zen-garden',
  background_type VARCHAR(20) DEFAULT 'color', -- 'color', 'gradient', 'image'
  background_value TEXT DEFAULT '#FFFFFF',
  accent_color VARCHAR(7) DEFAULT '#6366f1',
  font_combination VARCHAR(50) DEFAULT 'sans-serif',
  layout_density VARCHAR(20) DEFAULT 'comfortable',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE profile_themes ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "Users can view their own theme settings" ON profile_themes
  FOR SELECT USING (auth.uid() = (SELECT user_id FROM profiles WHERE id = profile_id));

CREATE POLICY "Users can manage their own theme settings" ON profile_themes
  FOR ALL USING (auth.uid() = (SELECT user_id FROM profiles WHERE id = profile_id));

-- Indexes
CREATE INDEX idx_profile_themes_profile_id ON profile_themes(profile_id);

-- Updated at trigger
CREATE OR REPLACE FUNCTION update_profile_themes_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_profile_themes_updated_at
  BEFORE UPDATE ON profile_themes
  FOR EACH ROW
  EXECUTE FUNCTION update_profile_themes_updated_at();
