import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface FinancialTransaction {
  id: string;
  user_id: string;
  patient_id: string | null;
  appointment_id: string | null;
  type: "receivable" | "payable";
  category: string;
  description: string;
  amount: number;
  due_date: string;
  payment_date: string | null;
  status: "pending" | "paid" | "overdue" | "cancelled";
  payment_method: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  patient?: { name: string } | null;
}

export type TransactionInsert = Omit<FinancialTransaction, "id" | "created_at" | "updated_at" | "patient">;
export type TransactionUpdate = Partial<TransactionInsert>;

export function useFinancialTransactions(type?: "receivable" | "payable") {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["financial_transactions", user?.id, type],
    queryFn: async () => {
      if (!user?.id) return [];
      let query = supabase
        .from("financial_transactions")
        .select("*, patient:patients(name)")
        .eq("user_id", user.id)
        .order("due_date", { ascending: true });
      
      if (type) {
        query = query.eq("type", type);
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data as FinancialTransaction[];
    },
    enabled: !!user?.id,
  });

  const createTransaction = useMutation({
    mutationFn: async (transaction: Omit<TransactionInsert, "user_id">) => {
      if (!user?.id) throw new Error("User not authenticated");
      const { data, error } = await supabase
        .from("financial_transactions")
        .insert({ ...transaction, user_id: user.id })
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["financial_transactions"] });
      toast({ title: "Transação criada com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao criar transação", variant: "destructive" });
    },
  });

  const updateTransaction = useMutation({
    mutationFn: async ({ id, ...updates }: TransactionUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("financial_transactions")
        .update(updates)
        .eq("id", id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["financial_transactions"] });
      toast({ title: "Transação atualizada com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao atualizar transação", variant: "destructive" });
    },
  });

  const deleteTransaction = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("financial_transactions").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["financial_transactions"] });
      toast({ title: "Transação removida com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao remover transação", variant: "destructive" });
    },
  });

  return {
    transactions,
    isLoading,
    createTransaction,
    updateTransaction,
    deleteTransaction,
  };
}
