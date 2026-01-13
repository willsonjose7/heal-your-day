import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";
import { Json } from "@/integrations/supabase/types";

export interface WorkingHours {
  start: string;
  end: string;
}

export interface Professional {
  id: string;
  user_id: string;
  name: string;
  specialty: string;
  crm: string | null;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;
  working_hours: Record<string, WorkingHours> | null;
  created_at: string;
  updated_at: string;
}

export type ProfessionalInsert = Omit<Professional, "id" | "user_id" | "created_at" | "updated_at">;
export type ProfessionalUpdate = Partial<ProfessionalInsert>;

export const useProfessionals = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const professionalsQuery = useQuery({
    queryKey: ["professionals", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("professionals")
        .select("*")
        .order("name", { ascending: true });

      if (error) throw error;
      return data as unknown as Professional[];
    },
    enabled: !!user,
  });

  const createProfessional = useMutation({
    mutationFn: async (professional: ProfessionalInsert) => {
      if (!user) throw new Error("User not authenticated");

      const { data, error } = await supabase
        .from("professionals")
        .insert({ ...professional, user_id: user.id, working_hours: professional.working_hours as unknown as Json })
        .select()
        .single();

      if (error) throw error;
      return data as unknown as Professional;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["professionals"] });
      toast({
        title: "Profissional cadastrado",
        description: "Profissional adicionado com sucesso.",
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

  const updateProfessional = useMutation({
    mutationFn: async ({ id, ...updates }: ProfessionalUpdate & { id: string }) => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { working_hours, ...restUpdates } = updates;
      const updateData = working_hours 
        ? { ...restUpdates, working_hours: working_hours as unknown as Json }
        : restUpdates;
      const { data, error } = await supabase
        .from("professionals")
        .update(updateData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data as unknown as Professional;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["professionals"] });
      toast({
        title: "Profissional atualizado",
        description: "Dados do profissional atualizados com sucesso.",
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

  const deleteProfessional = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("professionals").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["professionals"] });
      toast({
        title: "Profissional removido",
        description: "Profissional removido com sucesso.",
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
    professionals: professionalsQuery.data ?? [],
    isLoading: professionalsQuery.isLoading,
    error: professionalsQuery.error,
    createProfessional,
    updateProfessional,
    deleteProfessional,
  };
};
