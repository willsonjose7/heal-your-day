import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface HealthPlan {
  id: string;
  user_id: string;
  name: string;
  code: string | null;
  contact_phone: string | null;
  contact_email: string | null;
  notes: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export type HealthPlanInsert = Omit<HealthPlan, "id" | "created_at" | "updated_at">;
export type HealthPlanUpdate = Partial<HealthPlanInsert>;

export function useHealthPlans() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: healthPlans = [], isLoading } = useQuery({
    queryKey: ["health_plans", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("health_plans")
        .select("*")
        .eq("user_id", user.id)
        .order("name");
      if (error) throw error;
      return data as HealthPlan[];
    },
    enabled: !!user?.id,
  });

  const createHealthPlan = useMutation({
    mutationFn: async (plan: Omit<HealthPlanInsert, "user_id">) => {
      if (!user?.id) throw new Error("User not authenticated");
      const { data, error } = await supabase
        .from("health_plans")
        .insert({ ...plan, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health_plans"] });
      toast({ title: "Convênio cadastrado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao cadastrar convênio", variant: "destructive" });
    },
  });

  const updateHealthPlan = useMutation({
    mutationFn: async ({ id, ...updates }: HealthPlanUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("health_plans")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health_plans"] });
      toast({ title: "Convênio atualizado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao atualizar convênio", variant: "destructive" });
    },
  });

  const deleteHealthPlan = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("health_plans").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health_plans"] });
      toast({ title: "Convênio removido com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao remover convênio", variant: "destructive" });
    },
  });

  return {
    healthPlans,
    isLoading,
    createHealthPlan,
    updateHealthPlan,
    deleteHealthPlan,
  };
}
