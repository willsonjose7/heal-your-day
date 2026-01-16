import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface AppointmentType {
  id: string;
  user_id: string;
  name: string;
  description: string | null;
  duration_minutes: number;
  default_value: number | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AppointmentTypeInsert {
  name: string;
  description?: string | null;
  duration_minutes?: number;
  default_value?: number | null;
  is_active?: boolean;
}

export function useAppointmentTypes() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const appointmentTypesQuery = useQuery({
    queryKey: ["appointment_types"],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("appointment_types")
        .select("*")
        .order("name");
      if (error) throw error;
      return data as AppointmentType[];
    },
    enabled: !!user?.id,
  });

  const createAppointmentType = useMutation({
    mutationFn: async (appointmentType: AppointmentTypeInsert) => {
      if (!user?.id) throw new Error("Usuário não autenticado");
      const { data, error } = await supabase
        .from("appointment_types")
        .insert({ ...appointmentType, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointment_types"] });
      toast({ title: "Tipo de atendimento criado com sucesso!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao criar tipo de atendimento",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateAppointmentType = useMutation({
    mutationFn: async ({ id, ...data }: AppointmentTypeInsert & { id: string }) => {
      const { data: updated, error } = await supabase
        .from("appointment_types")
        .update(data)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return updated;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointment_types"] });
      toast({ title: "Tipo de atendimento atualizado com sucesso!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao atualizar tipo de atendimento",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteAppointmentType = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("appointment_types")
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointment_types"] });
      toast({ title: "Tipo de atendimento excluído com sucesso!" });
    },
    onError: (error: Error) => {
      toast({
        title: "Erro ao excluir tipo de atendimento",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    appointmentTypes: appointmentTypesQuery.data || [],
    isLoading: appointmentTypesQuery.isLoading,
    createAppointmentType,
    updateAppointmentType,
    deleteAppointmentType,
  };
}
