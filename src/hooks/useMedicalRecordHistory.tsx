import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface MedicalRecordHistory {
  id: string;
  user_id: string;
  medical_record_id: string;
  action: string;
  changes: Record<string, { old: unknown; new: unknown }>;
  created_at: string;
}

export function useMedicalRecordHistory(medicalRecordId?: string) {
  const { user } = useAuth();

  const { data: history = [], isLoading } = useQuery({
    queryKey: ["medical_record_history", medicalRecordId],
    queryFn: async () => {
      if (!user?.id || !medicalRecordId) return [];
      const { data, error } = await supabase
        .from("medical_record_history")
        .select("*")
        .eq("medical_record_id", medicalRecordId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as MedicalRecordHistory[];
    },
    enabled: !!user?.id && !!medicalRecordId,
  });

  return {
    history,
    isLoading,
  };
}

export const fieldLabels: Record<string, string> = {
  chief_complaint: "Queixa Principal",
  history: "Histórico",
  physical_examination: "Exame Físico",
  diagnosis: "Diagnóstico",
  treatment_plan: "Plano de Tratamento",
  prescription: "Prescrição",
  notes: "Observações",
  record_date: "Data",
  patient_id: "Paciente",
};
