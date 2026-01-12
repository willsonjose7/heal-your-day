-- Drop existing policies that might have issues
DROP POLICY IF EXISTS "Users can upload their own medical attachments" ON storage.objects;
DROP POLICY IF EXISTS "Users can view their own medical attachments" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own medical attachments" ON storage.objects;

-- Recreate with explicit authenticated role
CREATE POLICY "Users can upload medical attachments"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'medical_attachments' 
  AND (auth.uid())::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view medical attachments"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'medical_attachments' 
  AND (auth.uid())::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete medical attachments"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'medical_attachments' 
  AND (auth.uid())::text = (storage.foldername(name))[1]
);