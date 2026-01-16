-- Create appointment_types table for managing appointment types
CREATE TABLE public.appointment_types (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  default_value DECIMAL(10, 2),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.appointment_types ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view their own appointment types"
  ON public.appointment_types FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own appointment types"
  ON public.appointment_types FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own appointment types"
  ON public.appointment_types FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own appointment types"
  ON public.appointment_types FOR DELETE
  USING (auth.uid() = user_id);

-- Patients can view appointment types for booking
CREATE POLICY "Patients can view active appointment types"
  ON public.appointment_types FOR SELECT
  USING (is_active = true);

-- Add trigger for updated_at
CREATE TRIGGER update_appointment_types_updated_at
  BEFORE UPDATE ON public.appointment_types
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Add RLS policy for patients to view professionals for booking
CREATE POLICY "Patients can view active professionals for booking"
  ON public.professionals FOR SELECT
  USING (is_active = true);