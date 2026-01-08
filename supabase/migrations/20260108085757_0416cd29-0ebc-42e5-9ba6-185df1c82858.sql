-- Create storage bucket for medical record attachments
INSERT INTO storage.buckets (id, name, public) VALUES ('medical_attachments', 'medical_attachments', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for medical attachments
CREATE POLICY "Users can view their own medical attachments"
ON storage.objects FOR SELECT
USING (bucket_id = 'medical_attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can upload their own medical attachments"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'medical_attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own medical attachments"
ON storage.objects FOR DELETE
USING (bucket_id = 'medical_attachments' AND auth.uid()::text = (storage.foldername(name))[1]);

-- Table for medical record attachments
CREATE TABLE public.medical_record_attachments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  medical_record_id UUID NOT NULL REFERENCES public.medical_records(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.medical_record_attachments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own attachments"
ON public.medical_record_attachments FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own attachments"
ON public.medical_record_attachments FOR INSERT
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own attachments"
ON public.medical_record_attachments FOR DELETE
USING (auth.uid() = user_id);

-- Table for medical record history/audit log
CREATE TABLE public.medical_record_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  medical_record_id UUID NOT NULL REFERENCES public.medical_records(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  changes JSONB NOT NULL DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.medical_record_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own history"
ON public.medical_record_history FOR SELECT
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own history"
ON public.medical_record_history FOR INSERT
WITH CHECK (auth.uid() = user_id);

-- Create trigger function to log changes
CREATE OR REPLACE FUNCTION public.log_medical_record_changes()
RETURNS TRIGGER AS $$
DECLARE
  changes_json JSONB := '{}';
  old_json JSONB;
  new_json JSONB;
  key TEXT;
BEGIN
  IF TG_OP = 'UPDATE' THEN
    old_json := to_jsonb(OLD);
    new_json := to_jsonb(NEW);
    
    FOR key IN SELECT jsonb_object_keys(new_json)
    LOOP
      IF key NOT IN ('updated_at', 'created_at') AND old_json->key IS DISTINCT FROM new_json->key THEN
        changes_json := changes_json || jsonb_build_object(
          key, jsonb_build_object('old', old_json->key, 'new', new_json->key)
        );
      END IF;
    END LOOP;
    
    IF changes_json != '{}' THEN
      INSERT INTO public.medical_record_history (user_id, medical_record_id, action, changes)
      VALUES (NEW.user_id, NEW.id, 'update', changes_json);
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for medical records updates
CREATE TRIGGER log_medical_record_changes_trigger
AFTER UPDATE ON public.medical_records
FOR EACH ROW
EXECUTE FUNCTION public.log_medical_record_changes();