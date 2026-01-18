import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";

export interface Patient {
  id: string;
  user_id: string;
  name: string;
  email: string | null;
  phone: string | null;
  birth_date: string | null;
  cpf: string | null;
  address: string | null;
  notes: string | null;
  health_plan_id: string | null;
  created_at: string;
  updated_at: string;
  health_plan?: { id: string; name: string } | null;
}

export type PatientInsert = Omit<Patient, "id" | "user_id" | "created_at" | "updated_at">;
export type PatientUpdate = Partial<PatientInsert>;

export const usePatients = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const patientsQuery = useQuery({
    queryKey: ["patients", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("patients")
        .select("*, health_plan:health_plans(id, name)")
        .order("name", { ascending: true });

      if (error) throw error;
      return data as Patient[];
    },
    enabled: !!user,
  });

  const createPatient = useMutation({
    mutationFn: async (patient: PatientInsert) => {
      if (!user) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("patients")
        .insert({ ...patient, user_id: user.id })
        .select()
        .single();

      if (error) throw error;
      
      // If patient has email and CPF, create a user account for the patient portal
      if (patient.email && patient.cpf) {
        try {
          const response = await supabase.functions.invoke("register-patient-user", {
            body: {
              email: patient.email,
              cpf: patient.cpf,
              name: patient.name,
              phone: patient.phone,
              patient_id: data.id,
            },
          });
          
          if (response.error) {
            console.error("Error creating patient user account:", response.error);
          }
        } catch (err) {
          console.error("Failed to create patient user account:", err);
        }
      }
      
      return data as Patient;
    },
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      
      const hasPortalAccess = variables.email && variables.cpf;
      toast({
        title: "Paciente cadastrado",
        description: hasPortalAccess 
          ? `Paciente adicionado. Acesso ao portal: ${variables.email} / Senha: CPF`
          : "Paciente adicionado com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao cadastrar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updatePatient = useMutation({
    mutationFn: async ({ id, ...updates }: PatientUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("patients")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as Patient;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      toast({
        title: "Paciente atualizado",
        description: "Dados do paciente atualizados com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao atualizar",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deletePatient = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("patients").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["patients"] });
      toast({
        title: "Paciente removido",
        description: "Paciente removido com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao remover",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    patients: patientsQuery.data ?? [],
    isLoading: patientsQuery.isLoading,
    error: patientsQuery.error,
    createPatient,
    updatePatient,
    deletePatient,
  };
};
