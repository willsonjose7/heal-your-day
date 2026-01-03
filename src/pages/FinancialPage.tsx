import { useState, useMemo, useEffect } from "react";
import { DollarSign, Plus, Trash2, Edit, TrendingUp, TrendingDown, Loader2, Download, CheckCircle2 } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { useFinancialTransactions, FinancialTransaction } from "@/hooks/useFinancialTransactions";
import { usePatients } from "@/hooks/usePatients";
import { format, subMonths, startOfMonth, endOfMonth, eachMonthOfInterval } from "date-fns";
import { ptBR } from "date-fns/locale";
import { exportToPDF } from "@/lib/pdfExport";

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

const CHART_COLORS = ["hsl(var(--primary))", "hsl(var(--success))", "hsl(var(--warning))", "hsl(var(--destructive))", "hsl(var(--muted-foreground))"];

export default function FinancialPage() {
  const [activeTab, setActiveTab] = useState<"receivable" | "payable">("receivable");
  const { transactions, isLoading, createTransaction, updateTransaction, deleteTransaction } = useFinancialTransactions();
  const { patients } = usePatients();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<FinancialTransaction | null>(null);
  const [formData, setFormData] = useState({
    type: activeTab as "receivable" | "payable",
    category: "",
    description: "",
    amount: "",
    due_date: format(new Date(), "yyyy-MM-dd"),
    patient_id: "",
    notes: "",
    status: "pending" as string,
    payment_date: "",
    payment_method: "",
  });

  // Reset form when dialog closes or tab changes
  const resetForm = () => {
    setFormData({
      type: activeTab,
      category: "",
      description: "",
      amount: "",
      due_date: format(new Date(), "yyyy-MM-dd"),
      patient_id: "",
      notes: "",
      status: "pending",
      payment_date: "",
      payment_method: "",
    });
    setEditingTransaction(null);
  };

  // Populate form when editing
  useEffect(() => {
    if (editingTransaction) {
      setFormData({
        type: editingTransaction.type as "receivable" | "payable",
        category: editingTransaction.category,
        description: editingTransaction.description,
        amount: String(editingTransaction.amount),
        due_date: editingTransaction.due_date,
        patient_id: editingTransaction.patient_id || "",
        notes: editingTransaction.notes || "",
        status: editingTransaction.status,
        payment_date: editingTransaction.payment_date || "",
        payment_method: editingTransaction.payment_method || "",
      });
    }
  }, [editingTransaction]);

  const filteredTransactions = useMemo(() => 
    transactions.filter(t => t.type === activeTab),
    [transactions, activeTab]
  );

  const handleEdit = (transaction: FinancialTransaction) => {
    setEditingTransaction(transaction);
    setIsDialogOpen(true);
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
      payment_date: formData.payment_date || null,
      payment_method: formData.payment_method || null,
      notes: formData.notes || null,
      status: formData.status as "pending" | "paid" | "overdue" | "cancelled",
    };

    if (editingTransaction) {
      await updateTransaction.mutateAsync({ id: editingTransaction.id, ...data });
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
    const total = filteredTransactions.reduce((sum, t) => sum + Number(t.amount), 0);
    const paid = filteredTransactions.filter(t => t.status === "paid").reduce((sum, t) => sum + Number(t.amount), 0);
    const pending = filteredTransactions.filter(t => t.status === "pending").reduce((sum, t) => sum + Number(t.amount), 0);
    return { total, paid, pending };
  }, [filteredTransactions]);

  const financialByMonth = useMemo(() => {
    const now = new Date();
    const intervals = eachMonthOfInterval({
      start: subMonths(now, 5),
      end: now,
    });

    return intervals.map(interval => {
      const monthStart = startOfMonth(interval);
      const monthEnd = endOfMonth(interval);
      
      const monthTransactions = transactions.filter(t => {
        const date = new Date(t.due_date);
        return date >= monthStart && date <= monthEnd;
      });

      const receitas = monthTransactions
        .filter(t => t.type === "receivable" && t.status === "paid")
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const despesas = monthTransactions
        .filter(t => t.type === "payable" && t.status === "paid")
        .reduce((sum, t) => sum + Number(t.amount), 0);

      return {
        month: format(interval, "MMM", { locale: ptBR }),
        receitas,
        despesas,
      };
    });
  }, [transactions]);

  const categoryBreakdown = useMemo(() => {
    const grouped = filteredTransactions.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + Number(t.amount);
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(grouped).map(([name, value]) => ({ name, value }));
  }, [filteredTransactions]);

  const chartConfig = {
    receitas: { label: "Receitas", color: "hsl(var(--success))" },
    despesas: { label: "Despesas", color: "hsl(var(--destructive))" },
  };

  const handleExport = () => {
    const statusLabels: Record<string, string> = {
      pending: "Pendente",
      paid: "Pago",
      overdue: "Vencido",
      cancelled: "Cancelado",
    };

    exportToPDF({
      title: activeTab === "receivable" ? "Contas a Receber" : "Contas a Pagar",
      columns: ["Descrição", "Categoria", "Valor (R$)", "Vencimento", "Status"],
      rows: filteredTransactions.map(t => [
        t.description,
        t.category,
        Number(t.amount).toLocaleString("pt-BR"),
        format(new Date(t.due_date), "dd/MM/yyyy", { locale: ptBR }),
        statusLabels[t.status] || t.status,
      ]),
      summary: [
        { label: "Total", value: `R$ ${summary.total.toLocaleString("pt-BR")}` },
        { label: "Pago", value: `R$ ${summary.paid.toLocaleString("pt-BR")}` },
        { label: "Pendente", value: `R$ ${summary.pending.toLocaleString("pt-BR")}` },
      ],
    });
  };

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
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Exportar PDF
            </Button>
            <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
              <DialogTrigger asChild>
                <Button variant="hero">
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Transação
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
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
                    <div>
                      <Label>Status</Label>
                      <Select value={formData.status} onValueChange={(v) => setFormData({ ...formData, status: v })}>
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">Pendente</SelectItem>
                          <SelectItem value="paid">Pago</SelectItem>
                          <SelectItem value="overdue">Vencido</SelectItem>
                          <SelectItem value="cancelled">Cancelado</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  {formData.status === "paid" && (
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Data de Pagamento</Label>
                        <Input type="date" value={formData.payment_date} onChange={(e) => setFormData({ ...formData, payment_date: e.target.value })} />
                      </div>
                      <div>
                        <Label>Método de Pagamento</Label>
                        <Select value={formData.payment_method} onValueChange={(v) => setFormData({ ...formData, payment_method: v })}>
                          <SelectTrigger><SelectValue placeholder="Selecionar" /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="dinheiro">Dinheiro</SelectItem>
                            <SelectItem value="pix">PIX</SelectItem>
                            <SelectItem value="cartao_credito">Cartão de Crédito</SelectItem>
                            <SelectItem value="cartao_debito">Cartão de Débito</SelectItem>
                            <SelectItem value="transferencia">Transferência</SelectItem>
                            <SelectItem value="boleto">Boleto</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                  {activeTab === "receivable" && (
                    <div>
                      <Label>Paciente</Label>
                      <Select value={formData.patient_id} onValueChange={(v) => setFormData({ ...formData, patient_id: v })}>
                        <SelectTrigger><SelectValue placeholder="Selecionar (opcional)" /></SelectTrigger>
                        <SelectContent>
                          {patients.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                  <div>
                    <Label>Observações</Label>
                    <Textarea value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} />
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); resetForm(); }}>Cancelar</Button>
                    <Button type="submit" disabled={createTransaction.isPending || updateTransaction.isPending}>
                      {editingTransaction ? "Atualizar" : "Salvar"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v as "receivable" | "payable"); resetForm(); }}>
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

          {/* Charts */}
          <div className="grid lg:grid-cols-2 gap-6 mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Receitas vs Despesas (6 meses)</CardTitle>
              </CardHeader>
              <CardContent>
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                  <BarChart data={financialByMonth}>
                    <XAxis dataKey="month" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v}`} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="receitas" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="despesas" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  {activeTab === "receivable" ? "Receitas" : "Despesas"} por Categoria
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[250px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={categoryBreakdown}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={80}
                        paddingAngle={2}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {categoryBreakdown.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <TabsContent value={activeTab} className="space-y-4 mt-4">
            {filteredTransactions.length === 0 ? (
              <Card><CardContent className="flex flex-col items-center justify-center py-12"><DollarSign className="w-12 h-12 text-muted-foreground mb-4" /><p className="text-muted-foreground">Nenhuma transação cadastrada.</p></CardContent></Card>
            ) : (
              filteredTransactions.map((t) => {
                const status = statusConfig[t.status as keyof typeof statusConfig];
                return (
                  <Card key={t.id}>
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-semibold">{t.description}</p>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{t.category}</span>
                          <span>•</span>
                          <span>{format(new Date(t.due_date), "dd/MM/yyyy", { locale: ptBR })}</span>
                          {t.patient?.name && <><span>•</span><span>{t.patient.name}</span></>}
                          {t.payment_method && <><span>•</span><span className="capitalize">{t.payment_method.replace("_", " ")}</span></>}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.className}`}>{status.label}</span>
                        <span className="text-lg font-bold">R$ {Number(t.amount).toLocaleString("pt-BR")}</span>
                        {t.status === "pending" && (
                          <Button size="sm" variant="outline" onClick={() => handleMarkAsPaid(t.id)}>
                            <CheckCircle2 className="w-4 h-4 mr-1" />
                            Pago
                          </Button>
                        )}
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(t)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => deleteTransaction.mutate(t.id)} className="text-destructive">
                          <Trash2 className="w-4 h-4" />
                        </Button>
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
