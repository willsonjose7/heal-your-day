import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface MedicalRecord {
  id: string;
  user_id: string;
  patient_id: string;
  appointment_id: string | null;
  record_date: string;
  chief_complaint: string | null;
  history: string | null;
  physical_examination: string | null;
  diagnosis: string | null;
  treatment_plan: string | null;
  prescription: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  patient?: { name: string } | null;
}

export type MedicalRecordInsert = Omit<MedicalRecord, "id" | "created_at" | "updated_at" | "patient">;
export type MedicalRecordUpdate = Partial<MedicalRecordInsert>;

export function useMedicalRecords(patientId?: string) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: records = [], isLoading } = useQuery({
    queryKey: ["medical_records", user?.id, patientId],
    queryFn: async () => {
      if (!user?.id) return [];
      let query = supabase
        .from("medical_records")
        .select("*, patient:patients(name)")
        .eq("user_id", user.id)
        .order("record_date", { ascending: false });
      
      if (patientId) {
        query = query.eq("patient_id", patientId);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data as MedicalRecord[];
    },
    enabled: !!user?.id,
  });

  const createRecord = useMutation({
    mutationFn: async (record: Omit<MedicalRecordInsert, "user_id">) => {
      if (!user?.id) throw new Error("User not authenticated");
      const { data, error } = await supabase
        .from("medical_records")
        .insert({ ...record, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medical_records"] });
      toast({ title: "Prontuário criado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao criar prontuário", variant: "destructive" });
    },
  });

  const updateRecord = useMutation({
    mutationFn: async ({ id, ...updates }: MedicalRecordUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("medical_records")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medical_records"] });
      toast({ title: "Prontuário atualizado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao atualizar prontuário", variant: "destructive" });
    },
  });

  const deleteRecord = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("medical_records").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medical_records"] });
      toast({ title: "Prontuário removido com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao remover prontuário", variant: "destructive" });
    },
  });

  return {
    records,
    isLoading,
    createRecord,
    updateRecord,
    deleteRecord,
  };
}
