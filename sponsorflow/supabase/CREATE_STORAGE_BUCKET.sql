-- Create storage bucket for user uploads
INSERT INTO storage.buckets (id, name, public)
VALUES ('user-uploads', 'user-uploads', true)
ON CONFLICT (id) DO NOTHING;

-- Enable RLS on storage.objects
ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

-- Policy: Allow authenticated users to upload files
CREATE POLICY "Allow authenticated uploads"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'user-uploads');

-- Policy: Allow users to update their own files
CREATE POLICY "Allow users to update own files"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'user-uploads' AND auth.uid()::text = owner)
WITH CHECK (bucket_id = 'user-uploads');

-- Policy: Allow users to delete their own files
CREATE POLICY "Allow users to delete own files"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'user-uploads' AND auth.uid()::text = owner);

-- Policy: Allow public read access
CREATE POLICY "Allow public read access"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'user-uploads');

-- Create content files table to track uploaded files
CREATE TABLE IF NOT EXISTS content_files (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    file_name TEXT NOT NULL,
    file_type TEXT NOT NULL,
    file_size BIGINT NOT NULL,
    storage_path TEXT NOT NULL,
    public_url TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'document',
    description TEXT,
    tags TEXT[],
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),

    CONSTRAINT valid_category CHECK (category IN ('document', 'image', 'video', 'presentation', 'other'))
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_content_files_org ON content_files(organization_id);
CREATE INDEX IF NOT EXISTS idx_content_files_user ON content_files(user_id);
CREATE INDEX IF NOT EXISTS idx_content_files_category ON content_files(category);
CREATE INDEX IF NOT EXISTS idx_content_files_created ON content_files(created_at DESC);

-- RLS policies for content_files
ALTER TABLE content_files ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view files in their organization
CREATE POLICY "Users can view org files"
ON content_files
FOR SELECT
TO authenticated
USING (
    organization_id IN (
        SELECT organization_id FROM memberships
        WHERE user_id = auth.uid()
    )
);

-- Policy: Users can insert files in their organization
CREATE POLICY "Users can upload files"
ON content_files
FOR INSERT
TO authenticated
WITH CHECK (
    organization_id IN (
        SELECT organization_id FROM memberships
        WHERE user_id = auth.uid()
    )
    AND user_id = auth.uid()
);

-- Policy: Users can update their own files
CREATE POLICY "Users can update own files"
ON content_files
FOR UPDATE
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

-- Policy: Users can delete their own files or admins can delete org files
CREATE POLICY "Users can delete files"
ON content_files
FOR DELETE
TO authenticated
USING (
    user_id = auth.uid()
    OR
    organization_id IN (
        SELECT organization_id FROM memberships
        WHERE user_id = auth.uid()
        AND role IN ('owner', 'admin')
    )
);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_content_files_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update updated_at
DROP TRIGGER IF EXISTS update_content_files_updated_at_trigger ON content_files;
CREATE TRIGGER update_content_files_updated_at_trigger
    BEFORE UPDATE ON content_files
    FOR EACH ROW
    EXECUTE FUNCTION update_content_files_updated_at();

COMMENT ON TABLE content_files IS 'Tracks files uploaded to Supabase Storage';
COMMENT ON COLUMN content_files.category IS 'File category: document, image, video, presentation, other';
COMMENT ON COLUMN content_files.storage_path IS 'Path in Supabase Storage bucket';
COMMENT ON COLUMN content_files.public_url IS 'Public URL to access the file';
