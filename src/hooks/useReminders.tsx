import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface Reminder {
  id: string;
  user_id: string;
  patient_id: string | null;
  appointment_id: string | null;
  title: string;
  description: string | null;
  reminder_date: string;
  reminder_time: string | null;
  type: string;
  status: string;
  created_at: string;
  updated_at: string;
  patient?: { name: string } | null;
}

export type ReminderInsert = Omit<Reminder, "id" | "created_at" | "updated_at" | "patient">;
export type ReminderUpdate = Partial<ReminderInsert>;

export function useReminders() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: reminders = [], isLoading } = useQuery({
    queryKey: ["reminders", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const { data, error } = await supabase
        .from("reminders")
        .select("*, patient:patients(name)")
        .eq("user_id", user.id)
        .order("reminder_date", { ascending: true });
      if (error) throw error;
      return data as Reminder[];
    },
    enabled: !!user?.id,
  });

  const createReminder = useMutation({
    mutationFn: async (reminder: Omit<ReminderInsert, "user_id">) => {
      if (!user?.id) throw new Error("User not authenticated");
      const { data, error } = await supabase
        .from("reminders")
        .insert({ ...reminder, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      toast({ title: "Lembrete criado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao criar lembrete", variant: "destructive" });
    },
  });

  const updateReminder = useMutation({
    mutationFn: async ({ id, ...updates }: ReminderUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("reminders")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      toast({ title: "Lembrete atualizado com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao atualizar lembrete", variant: "destructive" });
    },
  });

  const deleteReminder = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("reminders").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      toast({ title: "Lembrete removido com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao remover lembrete", variant: "destructive" });
    },
  });

  return {
    reminders,
    isLoading,
    createReminder,
    updateReminder,
    deleteReminder,
  };
}
