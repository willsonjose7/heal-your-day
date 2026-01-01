import { useMemo, useState } from "react";
import { BarChart3, TrendingUp, TrendingDown, Users, Calendar, DollarSign, Loader2, Download } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { usePatients } from "@/hooks/usePatients";
import { useAppointments } from "@/hooks/useAppointments";
import { useFinancialTransactions } from "@/hooks/useFinancialTransactions";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { BarChart, Bar, XAxis, YAxis, PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, AreaChart, Area } from "recharts";
import { format, subMonths, startOfMonth, endOfMonth, eachMonthOfInterval } from "date-fns";
import { ptBR } from "date-fns/locale";
import { exportToPDF } from "@/lib/pdfExport";

const COLORS = ["hsl(var(--primary))", "hsl(var(--success))", "hsl(var(--warning))", "hsl(var(--destructive))", "hsl(var(--muted-foreground))"];

type PeriodFilter = "3m" | "6m" | "1y";

export default function ReportsPage() {
  const { patients, isLoading: loadingPatients } = usePatients();
  const { appointments, isLoading: loadingAppointments } = useAppointments();
  const { transactions, isLoading: loadingTransactions } = useFinancialTransactions();
  const [period, setPeriod] = useState<PeriodFilter>("6m");

  const isLoading = loadingPatients || loadingAppointments || loadingTransactions;

  const periodMonths = period === "3m" ? 3 : period === "6m" ? 6 : 12;

  const stats = useMemo(() => {
    const now = new Date();
    const startDate = subMonths(now, periodMonths);

    const periodAppointments = appointments.filter(a => new Date(a.appointment_date) >= startDate);
    const periodPatients = patients.filter(p => new Date(p.created_at) >= startDate);
    const periodTransactions = transactions.filter(t => new Date(t.due_date) >= startDate);

    const totalRevenue = periodTransactions
      .filter(t => t.type === "receivable" && t.status === "paid")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const totalExpenses = periodTransactions
      .filter(t => t.type === "payable" && t.status === "paid")
      .reduce((sum, t) => sum + Number(t.amount), 0);

    const completedAppointments = periodAppointments.filter(a => a.status === "completed").length;
    const cancelledAppointments = periodAppointments.filter(a => a.status === "cancelled" || a.status === "no_show").length;

    return {
      totalAppointments: periodAppointments.length,
      completedAppointments,
      cancelledAppointments,
      completionRate: periodAppointments.length > 0 ? Math.round((completedAppointments / periodAppointments.length) * 100) : 0,
      newPatients: periodPatients.length,
      totalRevenue,
      totalExpenses,
      profit: totalRevenue - totalExpenses,
    };
  }, [appointments, patients, transactions, periodMonths]);

  const appointmentsByMonth = useMemo(() => {
    const now = new Date();
    const intervals = eachMonthOfInterval({
      start: subMonths(now, periodMonths - 1),
      end: now,
    });

    return intervals.map(interval => {
      const monthStart = startOfMonth(interval);
      const monthEnd = endOfMonth(interval);
      const count = appointments.filter(a => {
        const date = new Date(a.appointment_date);
        return date >= monthStart && date <= monthEnd;
      }).length;

      return {
        month: format(interval, "MMM", { locale: ptBR }),
        consultas: count,
      };
    });
  }, [appointments, periodMonths]);

  const financialByMonth = useMemo(() => {
    const now = new Date();
    const intervals = eachMonthOfInterval({
      start: subMonths(now, periodMonths - 1),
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
        lucro: receitas - despesas,
      };
    });
  }, [transactions, periodMonths]);

  const appointmentsByStatus = useMemo(() => {
    const statusCounts = appointments.reduce((acc, a) => {
      acc[a.status] = (acc[a.status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const statusLabels: Record<string, string> = {
      scheduled: "Agendado",
      confirmed: "Confirmado",
      completed: "Concluído",
      cancelled: "Cancelado",
      no_show: "Não compareceu",
    };

    return Object.entries(statusCounts).map(([status, count]) => ({
      name: statusLabels[status] || status,
      value: count,
    }));
  }, [appointments]);

  const chartConfig = {
    consultas: { label: "Consultas", color: "hsl(var(--primary))" },
    receitas: { label: "Receitas", color: "hsl(var(--success))" },
    despesas: { label: "Despesas", color: "hsl(var(--destructive))" },
    lucro: { label: "Lucro", color: "hsl(var(--primary))" },
  };

  const handleExportAppointments = () => {
    exportToPDF({
      title: "Relatório de Consultas",
      subtitle: `Período: ${period === "3m" ? "3 meses" : period === "6m" ? "6 meses" : "1 ano"}`,
      columns: ["Mês", "Consultas"],
      rows: appointmentsByMonth.map(item => [item.month, item.consultas]),
      summary: [
        { label: "Total Consultas", value: stats.totalAppointments },
        { label: "Concluídas", value: stats.completedAppointments },
        { label: "Taxa Conclusão", value: `${stats.completionRate}%` },
      ],
    });
  };

  const handleExportFinancial = () => {
    exportToPDF({
      title: "Relatório Financeiro",
      subtitle: `Período: ${period === "3m" ? "3 meses" : period === "6m" ? "6 meses" : "1 ano"}`,
      columns: ["Mês", "Receitas (R$)", "Despesas (R$)", "Lucro (R$)"],
      rows: financialByMonth.map(item => [
        item.month,
        item.receitas.toLocaleString("pt-BR"),
        item.despesas.toLocaleString("pt-BR"),
        item.lucro.toLocaleString("pt-BR"),
      ]),
      summary: [
        { label: "Receita Total", value: `R$ ${stats.totalRevenue.toLocaleString("pt-BR")}` },
        { label: "Despesas", value: `R$ ${stats.totalExpenses.toLocaleString("pt-BR")}` },
        { label: "Lucro", value: `R$ ${stats.profit.toLocaleString("pt-BR")}` },
      ],
    });
  };

  const handleExportPatients = () => {
    exportToPDF({
      title: "Relatório de Pacientes",
      subtitle: `Período: ${period === "3m" ? "3 meses" : period === "6m" ? "6 meses" : "1 ano"}`,
      columns: ["Nome", "Email", "Telefone", "Data Cadastro"],
      rows: patients.map(p => [
        p.name,
        p.email || "-",
        p.phone || "-",
        format(new Date(p.created_at), "dd/MM/yyyy", { locale: ptBR }),
      ]),
      summary: [
        { label: "Total Pacientes", value: patients.length },
        { label: "Novos no Período", value: stats.newPatients },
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
            <h1 className="text-2xl font-bold text-foreground">Relatórios</h1>
            <p className="text-muted-foreground">Análise de desempenho da clínica</p>
          </div>
          <div className="flex gap-2 flex-wrap">
            {(["3m", "6m", "1y"] as PeriodFilter[]).map((p) => (
              <Button
                key={p}
                variant={period === p ? "default" : "outline"}
                size="sm"
                onClick={() => setPeriod(p)}
              >
                {p === "3m" ? "3 meses" : p === "6m" ? "6 meses" : "1 ano"}
              </Button>
            ))}
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex gap-2 flex-wrap">
          <Button variant="outline" size="sm" onClick={handleExportAppointments}>
            <Download className="w-4 h-4 mr-2" />
            Exportar Consultas
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportFinancial}>
            <Download className="w-4 h-4 mr-2" />
            Exportar Financeiro
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportPatients}>
            <Download className="w-4 h-4 mr-2" />
            Exportar Pacientes
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Calendar className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Consultas</p>
                  <p className="text-2xl font-bold">{stats.totalAppointments}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-success/10">
                  <Users className="w-5 h-5 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Novos Pacientes</p>
                  <p className="text-2xl font-bold">{stats.newPatients}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-success/10">
                  <TrendingUp className="w-5 h-5 text-success" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Receita</p>
                  <p className="text-2xl font-bold">R$ {stats.totalRevenue.toLocaleString("pt-BR")}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${stats.profit >= 0 ? "bg-success/10" : "bg-destructive/10"}`}>
                  {stats.profit >= 0 ? (
                    <TrendingUp className="w-5 h-5 text-success" />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-destructive" />
                  )}
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Lucro</p>
                  <p className={`text-2xl font-bold ${stats.profit >= 0 ? "text-success" : "text-destructive"}`}>
                    R$ {stats.profit.toLocaleString("pt-BR")}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row 1 */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Consultas por Mês</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <BarChart data={appointmentsByMonth}>
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="consultas" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status das Consultas</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={appointmentsByStatus}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {appointmentsByStatus.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Financial Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Receitas vs Despesas</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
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
              <CardTitle className="text-lg">Evolução do Lucro</CardTitle>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
                <AreaChart data={financialByMonth}>
                  <XAxis dataKey="month" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v}`} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area 
                    type="monotone" 
                    dataKey="lucro" 
                    stroke="hsl(var(--primary))" 
                    fill="hsl(var(--primary))" 
                    fillOpacity={0.2} 
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Métricas de Desempenho</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-3 gap-6">
              <div className="text-center p-4 bg-secondary/50 rounded-lg">
                <p className="text-3xl font-bold text-primary">{stats.completionRate}%</p>
                <p className="text-sm text-muted-foreground mt-1">Taxa de Conclusão</p>
              </div>
              <div className="text-center p-4 bg-secondary/50 rounded-lg">
                <p className="text-3xl font-bold text-success">{stats.completedAppointments}</p>
                <p className="text-sm text-muted-foreground mt-1">Consultas Realizadas</p>
              </div>
              <div className="text-center p-4 bg-secondary/50 rounded-lg">
                <p className="text-3xl font-bold text-destructive">{stats.cancelledAppointments}</p>
                <p className="text-sm text-muted-foreground mt-1">Cancelamentos</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
