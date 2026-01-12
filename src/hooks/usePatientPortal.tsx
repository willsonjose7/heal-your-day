import { useState, useEffect, createContext, useContext, ReactNode } from "react";
import { User, Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";

interface PatientUser {
  id: string;
  user_id: string;
  patient_id: string | null;
  name: string;
  email: string;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

interface PatientPortalContextType {
  user: User | null;
  session: Session | null;
  patientUser: PatientUser | null;
  isLoading: boolean;
  isPatient: boolean;
  signOut: () => Promise<void>;
}

const PatientPortalContext = createContext<PatientPortalContextType | undefined>(undefined);

export const PatientPortalProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setIsLoading(false);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const patientUserQuery = useQuery({
    queryKey: ["patient_user", user?.id],
    queryFn: async () => {
      if (!user) return null;
      const { data, error } = await supabase
        .from("patient_users")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error) throw error;
      return data as PatientUser | null;
    },
    enabled: !!user,
  });

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const isPatient = !!patientUserQuery.data;

  return (
    <PatientPortalContext.Provider value={{ 
      user, 
      session, 
      patientUser: patientUserQuery.data ?? null, 
      isLoading: isLoading || patientUserQuery.isLoading, 
      isPatient,
      signOut 
    }}>
      {children}
    </PatientPortalContext.Provider>
  );
};

export const usePatientPortal = () => {
  const context = useContext(PatientPortalContext);
  if (context === undefined) {
    throw new Error("usePatientPortal must be used within a PatientPortalProvider");
  }
  return context;
};

// Hook para obter consultas do paciente
export const usePatientAppointments = (patientId: string | null | undefined) => {
  return useQuery({
    queryKey: ["patient_appointments", patientId],
    queryFn: async () => {
      if (!patientId) return [];
      const { data, error } = await supabase
        .from("appointments")
        .select(`
          *,
          professionals:professional_id (name, specialty)
        `)
        .eq("patient_id", patientId)
        .order("appointment_date", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!patientId,
  });
};
