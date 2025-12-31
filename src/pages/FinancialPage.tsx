import { useState, useMemo } from "react";
import { DollarSign, Plus, Trash2, Edit, TrendingUp, TrendingDown, Loader2 } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useFinancialTransactions } from "@/hooks/useFinancialTransactions";
import { usePatients } from "@/hooks/usePatients";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const categories = {
  receivable: ["Consulta", "Procedimento", "Exame", "Retorno", "Outro"],
  payable: ["Aluguel", "Salários", "Materiais", "Equipamentos", "Serviços", "Impostos", "Outro"],
};

const statusConfig = {
  pending: { label: "Pendente", className: "text-warning bg-warning/10" },
  paid: { label: "Pago", className: "text-success bg-success/10" },
  overdue: { label: "Vencido", className: "text-destructive bg-destructive/10" },
  cancelled: { label: "Cancelado", className: "text-muted-foreground bg-muted" },
};

export default function FinancialPage() {
  const [activeTab, setActiveTab] = useState<"receivable" | "payable">("receivable");
  const { transactions, isLoading, createTransaction, updateTransaction, deleteTransaction } = useFinancialTransactions(activeTab);
  const { patients } = usePatients();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    type: activeTab as "receivable" | "payable",
    category: "",
    description: "",
    amount: "",
    due_date: format(new Date(), "yyyy-MM-dd"),
    patient_id: "",
    notes: "",
  });

  const resetForm = () => {
    setFormData({
      type: activeTab,
      category: "",
      description: "",
      amount: "",
      due_date: format(new Date(), "yyyy-MM-dd"),
      patient_id: "",
      notes: "",
    });
    setEditingTransaction(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      type: activeTab,
      category: formData.category,
      description: formData.description,
      amount: parseFloat(formData.amount),
      due_date: formData.due_date,
      patient_id: formData.patient_id || null,
      appointment_id: null,
      payment_date: null,
      payment_method: null,
      notes: formData.notes || null,
      status: "pending" as const,
    };

    if (editingTransaction) {
      await updateTransaction.mutateAsync({ id: editingTransaction, ...data });
    } else {
      await createTransaction.mutateAsync(data);
    }
    setIsDialogOpen(false);
    resetForm();
  };

  const handleMarkAsPaid = async (id: string) => {
    await updateTransaction.mutateAsync({ id, status: "paid", payment_date: format(new Date(), "yyyy-MM-dd") });
  };

  const summary = useMemo(() => {
    const total = transactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const paid = transactions.filter(t => t.status === "paid").reduce((sum, t) => sum + Number(t.amount), 0);
    const pending = transactions.filter(t => t.status === "pending").reduce((sum, t) => sum + Number(t.amount), 0);
    return { total, paid, pending };
  }, [transactions]);

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Financeiro</h1>
            <p className="text-muted-foreground">Gerencie contas a pagar e receber</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button variant="hero">
                <Plus className="w-4 h-4 mr-2" />
                Nova Transação
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingTransaction ? "Editar" : "Nova"} {activeTab === "receivable" ? "Conta a Receber" : "Conta a Pagar"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Categoria *</Label>
                    <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                      <SelectTrigger><SelectValue placeholder="Selecionar" /></SelectTrigger>
                      <SelectContent>
                        {categories[activeTab].map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Valor *</Label>
                    <Input type="number" step="0.01" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} required />
                  </div>
                </div>
                <div>
                  <Label>Descrição *</Label>
                  <Input value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Vencimento *</Label>
                    <Input type="date" value={formData.due_date} onChange={(e) => setFormData({ ...formData, due_date: e.target.value })} required />
                  </div>
                  {activeTab === "receivable" && (
                    <div>
                      <Label>Paciente</Label>
                      <Select value={formData.patient_id} onValueChange={(v) => setFormData({ ...formData, patient_id: v })}>
                        <SelectTrigger><SelectValue placeholder="Selecionar" /></SelectTrigger>
                        <SelectContent>
                          {patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
                <div>
                  <Label>Observações</Label>
                  <Textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); resetForm(); }}>Cancelar</Button>
                  <Button type="submit" disabled={createTransaction.isPending}>Salvar</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as "receivable" | "payable")}>
          <TabsList>
            <TabsTrigger value="receivable" className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Contas a Receber
            </TabsTrigger>
            <TabsTrigger value="payable" className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4" /> Contas a Pagar
            </TabsTrigger>
          </TabsList>

          <div className="grid grid-cols-3 gap-4 mt-4">
            <Card><CardContent className="p-4 text-center"><p className="text-sm text-muted-foreground">Total</p><p className="text-2xl font-bold">R$ {summary.total.toLocaleString("pt-BR")}</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-sm text-muted-foreground">Pago</p><p className="text-2xl font-bold text-success">R$ {summary.paid.toLocaleString("pt-BR")}</p></CardContent></Card>
            <Card><CardContent className="p-4 text-center"><p className="text-sm text-muted-foreground">Pendente</p><p className="text-2xl font-bold text-warning">R$ {summary.pending.toLocaleString("pt-BR")}</p></CardContent></Card>
          </div>

          <TabsContent value={activeTab} className="space-y-4 mt-4">
            {transactions.length === 0 ? (
              <Card><CardContent className="flex flex-col items-center justify-center py-12"><DollarSign className="w-12 h-12 text-muted-foreground mb-4" /><p className="text-muted-foreground">Nenhuma transação cadastrada.</p></CardContent></Card>
            ) : (
              transactions.map((t) => {
                const status = statusConfig[t.status as keyof typeof statusConfig];
                return (
                  <Card key={t.id}>
                    <CardContent className="p-4 flex items-center justify-between">
                      <div>
                        <p className="font-semibold">{t.description}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{t.category}</span>
                          <span>•</span>
                          <span>{format(new Date(t.due_date), "dd/MM/yyyy", { locale: ptBR })}</span>
                          {t.patient?.name && <><span>•</span><span>{t.patient.name}</span></>}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.className}`}>{status.label}</span>
                        <span className="text-lg font-bold">R$ {Number(t.amount).toLocaleString("pt-BR")}</span>
                        {t.status === "pending" && (
                          <Button size="sm" variant="outline" onClick={() => handleMarkAsPaid(t.id)}>Pago</Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => deleteTransaction.mutate(t.id)} className="text-destructive"><Trash2 className="w-4 h-4" /></Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
