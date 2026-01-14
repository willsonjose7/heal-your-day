-- Add health_plan_id to patients table
ALTER TABLE public.patients 
ADD COLUMN IF NOT EXISTS health_plan_id UUID REFERENCES public.health_plans(id) ON DELETE SET NULL;

-- Create storage policies for medical_attachments bucket (if not exist)
-- First, check if policies exist and create them
DO $$
BEGIN
  -- Policy for authenticated users to upload their own attachments
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' 
    AND policyname = 'Users can upload their own medical attachments'
  ) THEN
    CREATE POLICY "Users can upload their own medical attachments"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (
      bucket_id = 'medical_attachments' 
      AND (storage.foldername(name))[1] = auth.uid()::text
    );
  END IF;

  -- Policy for authenticated users to view their own attachments
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' 
    AND policyname = 'Users can view their own medical attachments'
  ) THEN
    CREATE POLICY "Users can view their own medical attachments"
    ON storage.objects FOR SELECT
    TO authenticated
    USING (
      bucket_id = 'medical_attachments' 
      AND (storage.foldername(name))[1] = auth.uid()::text
    );
  END IF;

  -- Policy for authenticated users to delete their own attachments
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE tablename = 'objects' 
    AND policyname = 'Users can delete their own medical attachments'
  ) THEN
    CREATE POLICY "Users can delete their own medical attachments"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
      bucket_id = 'medical_attachments' 
      AND (storage.foldername(name))[1] = auth.uid()::text
    );
  END IF;
END $$;