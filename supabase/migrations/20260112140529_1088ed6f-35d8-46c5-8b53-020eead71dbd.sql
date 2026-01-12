-- Criar enum para roles de usuário
CREATE TYPE public.app_role AS ENUM ('clinic_staff', 'patient');

-- Criar tabela de roles de usuário
CREATE TABLE public.user_roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
    role app_role NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE (user_id, role)
);

-- Habilitar RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Função para verificar role (SECURITY DEFINER para evitar recursão)
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Políticas para user_roles
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Criar tabela de profissionais
CREATE TABLE public.professionals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    crm TEXT,
    email TEXT,
    phone TEXT,
    avatar_url TEXT,
    is_active BOOLEAN NOT NULL DEFAULT true,
    working_hours JSONB DEFAULT '{"monday": {"start": "08:00", "end": "18:00"}, "tuesday": {"start": "08:00", "end": "18:00"}, "wednesday": {"start": "08:00", "end": "18:00"}, "thursday": {"start": "08:00", "end": "18:00"}, "friday": {"start": "08:00", "end": "18:00"}}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS para profissionais
ALTER TABLE public.professionals ENABLE ROW LEVEL SECURITY;

-- Políticas para profissionais
CREATE POLICY "Users can view their own professionals"
ON public.professionals
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own professionals"
ON public.professionals
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own professionals"
ON public.professionals
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own professionals"
ON public.professionals
FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- Trigger para updated_at
CREATE TRIGGER update_professionals_updated_at
BEFORE UPDATE ON public.professionals
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Adicionar coluna professional_id na tabela appointments
ALTER TABLE public.appointments ADD COLUMN professional_id UUID REFERENCES public.professionals(id);

-- Criar tabela de pacientes autenticados (portal do paciente)
CREATE TABLE public.patient_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
    patient_id UUID REFERENCES public.patients(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS para patient_users
ALTER TABLE public.patient_users ENABLE ROW LEVEL SECURITY;

-- Políticas para patient_users
CREATE POLICY "Patient users can view their own data"
ON public.patient_users
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Patient users can update their own data"
ON public.patient_users
FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

-- Permitir inserção durante o registro
CREATE POLICY "Allow insert on registration"
ON public.patient_users
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Trigger para updated_at
CREATE TRIGGER update_patient_users_updated_at
BEFORE UPDATE ON public.patient_users
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Criar tabela de notificações por email
CREATE TABLE public.email_notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    recipient_email TEXT NOT NULL,
    recipient_name TEXT,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    notification_type TEXT NOT NULL,
    related_id UUID,
    status TEXT NOT NULL DEFAULT 'pending',
    sent_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE public.email_notifications ENABLE ROW LEVEL SECURITY;

-- Políticas
CREATE POLICY "Users can view their own notifications"
ON public.email_notifications
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users can create notifications"
ON public.email_notifications
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

-- Permitir que pacientes vejam consultas quando logados
CREATE POLICY "Patients can view their appointments"
ON public.appointments
FOR SELECT
TO authenticated
USING (
    auth.uid() = user_id 
    OR EXISTS (
        SELECT 1 FROM public.patient_users pu 
        WHERE pu.user_id = auth.uid() 
        AND pu.patient_id = appointments.patient_id
    )
);

-- Função para obter role de usuário
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  LIMIT 1
$$;