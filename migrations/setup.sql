-- Run this in Supabase SQL Editor

-- Enable RLS
ALTER POLICY "Enable all" ON public.genres FOR ALL TO public;

-- Genres Table
CREATE TABLE IF NOT EXISTS genres (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  color TEXT DEFAULT '#3B82F6',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tracks Table
CREATE TABLE IF NOT EXISTS cms_tracks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  artist TEXT NOT NULL,
  thumbnail TEXT,
  audio_path TEXT NOT NULL,
  genre_id UUID REFERENCES genres(id),
  duration INTEGER DEFAULT 180,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Playlists
CREATE TABLE IF NOT EXISTS playlists (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  user_id UUID NOT NULL,
  track_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Junction Table
CREATE TABLE IF NOT EXISTS playlist_tracks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  playlist_id UUID REFERENCES playlists(id) ON DELETE CASCADE,
  track_id UUID REFERENCES cms_tracks(id) ON DELETE CASCADE,
  position INTEGER DEFAULT 0
);

-- Storage Bucket
CREATE OR REPLACE FUNCTION public.handle_new_upload()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.cms_tracks (id, title, artist, audio_path)
  VALUES (new.id, 'New Track', 'Unknown', new.name);
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create bucket
INSERT INTO storage.buckets (id, name) 
VALUES ('music-cms', 'music-cms')
ON CONFLICT (id) DO NOTHING;
