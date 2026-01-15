-- Add room and service_value columns to appointments table
ALTER TABLE public.appointments ADD COLUMN room TEXT DEFAULT NULL;
ALTER TABLE public.appointments ADD COLUMN service_value DECIMAL(10,2) DEFAULT NULL;