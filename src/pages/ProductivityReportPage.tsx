import { useState, useMemo } from "react";
import { Loader2, TrendingUp, Users, Calendar, Clock, Download } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Progress } from "@/components/ui/progress";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useProfessionals } from "@/hooks/useProfessionals";
import { useAppointments } from "@/hooks/useAppointments";
import { useFinancialTransactions } from "@/hooks/useFinancialTransactions";
import { format, subDays, subMonths, isAfter, parseISO, startOfMonth, endOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { exportToPDF } from "@/lib/pdfExport";

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "#8884d8", "#82ca9d"];

type PeriodFilter = "7days" | "30days" | "90days" | "12months";

const periodOptions: { value: PeriodFilter; label: string }[] = [
  { value: "7days", label: "Últimos 7 dias" },
  { value: "30days", label: "Últimos 30 dias" },
  { value: "90days", label: "Últimos 90 dias" },
  { value: "12months", label: "Últimos 12 meses" },
];

export default function ProductivityReportPage() {
  const [period, setPeriod] = useState<PeriodFilter>("30days");
  const { professionals, isLoading: profLoading } = useProfessionals();
  const { appointments, isLoading: aptLoading } = useAppointments();
  const { transactions, isLoading: finLoading } = useFinancialTransactions();

  const isLoading = profLoading || aptLoading || finLoading;

  const dateFilter = useMemo(() => {
    const now = new Date();
    switch (period) {
      case "7days": return subDays(now, 7);
      case "30days": return subDays(now, 30);
      case "90days": return subDays(now, 90);
      case "12months": return subMonths(now, 12);
    }
  }, [period]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter(apt => isAfter(parseISO(apt.appointment_date), dateFilter));
  }, [appointments, dateFilter]);

  const professionalStats = useMemo(() => {
    return professionals.map(prof => {
      const profAppointments = filteredAppointments.filter(
        apt => (apt as any).professional_id === prof.id
      );
      
      const completed = profAppointments.filter(apt => apt.status === "completed").length;
      const cancelled = profAppointments.filter(apt => apt.status === "cancelled").length;
      const noShow = profAppointments.filter(apt => apt.status === "no_show").length;
      const total = profAppointments.length;
      
      const profRevenue = transactions
        .filter(t => 
          t.type === "receivable" && 
          t.status === "paid" &&
          profAppointments.some(apt => apt.id === t.appointment_id)
        )
        .reduce((sum, t) => sum + Number(t.amount), 0);

      const completionRate = total > 0 ? (completed / total) * 100 : 0;
      const cancellationRate = total > 0 ? (cancelled / total) * 100 : 0;

      return {
        id: prof.id,
        name: prof.name,
        specialty: prof.specialty,
        totalAppointments: total,
        completed,
        cancelled,
        noShow,
        revenue: profRevenue,
        completionRate,
        cancellationRate,
        averagePerDay: total / (period === "7days" ? 7 : period === "30days" ? 30 : period === "90days" ? 90 : 365),
      };
    }).sort((a, b) => b.totalAppointments - a.totalAppointments);
  }, [professionals, filteredAppointments, transactions, period]);

  const chartData = useMemo(() => {
    return professionalStats.slice(0, 6).map(stat => ({
      name: stat.name.split(" ")[0],
      consultas: stat.totalAppointments,
      realizadas: stat.completed,
      canceladas: stat.cancelled,
    }));
  }, [professionalStats]);

  const statusDistribution = useMemo(() => {
    const completed = filteredAppointments.filter(apt => apt.status === "completed").length;
    const cancelled = filteredAppointments.filter(apt => apt.status === "cancelled").length;
    const noShow = filteredAppointments.filter(apt => apt.status === "no_show").length;
    const scheduled = filteredAppointments.filter(apt => apt.status === "scheduled" || apt.status === "confirmed").length;

    return [
      { name: "Realizadas", value: completed, color: "#22c55e" },
      { name: "Canceladas", value: cancelled, color: "#ef4444" },
      { name: "Não compareceu", value: noShow, color: "#f97316" },
      { name: "Agendadas", value: scheduled, color: "#3b82f6" },
    ].filter(item => item.value > 0);
  }, [filteredAppointments]);

  const totalStats = useMemo(() => {
    const total = filteredAppointments.length;
    const completed = filteredAppointments.filter(apt => apt.status === "completed").length;
    const revenue = professionalStats.reduce((sum, p) => sum + p.revenue, 0);
    const avgPerProf = professionals.length > 0 ? total / professionals.length : 0;

    return {
      total,
      completed,
      completionRate: total > 0 ? (completed / total) * 100 : 0,
      revenue,
      avgPerProf,
    };
  }, [filteredAppointments, professionalStats, professionals]);

  const handleExport = () => {
    const columns = ["Profissional", "Especialidade", "Total", "Realizadas", "Canceladas", "Taxa"];
    const rows = professionalStats.map(stat => [
      stat.name,
      stat.specialty,
      stat.totalAppointments,
      stat.completed,
      stat.cancelled,
      `${stat.completionRate.toFixed(1)}%`,
    ]);
    
    exportToPDF({
      title: "Relatório de Produtividade",
      subtitle: periodOptions.find(p => p.value === period)?.label,
      columns,
      rows,
      summary: [
        { label: "Total Consultas", value: totalStats.total },
        { label: "Taxa Conclusão", value: `${totalStats.completionRate.toFixed(1)}%` },
        { label: "Profissionais", value: professionals.filter(p => p.is_active).length },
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
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Relatório de Produtividade</h1>
            <p className="text-muted-foreground">Análise de desempenho por profissional</p>
          </div>
          <div className="flex gap-3">
            <Select value={period} onValueChange={(v) => setPeriod(v as PeriodFilter)}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {periodOptions.map(opt => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={handleExport} variant="outline" className="gap-2">
              <Download className="w-4 h-4" />
              Exportar
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                Total de Consultas
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Taxa de Conclusão
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStats.completionRate.toFixed(1)}%</div>
              <Progress value={totalStats.completionRate} className="mt-2" />
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="w-4 h-4" />
                Profissionais Ativos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{professionals.filter(p => p.is_active).length}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Média por Profissional
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalStats.avgPerProf.toFixed(1)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Consultas por Profissional</CardTitle>
              <CardDescription>Comparativo de atendimentos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="realizadas" fill="#22c55e" name="Realizadas" />
                    <Bar dataKey="canceladas" fill="#ef4444" name="Canceladas" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Distribuição de Status</CardTitle>
              <CardDescription>Status das consultas no período</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Table */}
        <Card>
          <CardHeader>
            <CardTitle>Detalhamento por Profissional</CardTitle>
            <CardDescription>Métricas individuais de produtividade</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Profissional</TableHead>
                    <TableHead>Especialidade</TableHead>
                    <TableHead className="text-center">Total</TableHead>
                    <TableHead className="text-center">Realizadas</TableHead>
                    <TableHead className="text-center">Canceladas</TableHead>
                    <TableHead className="text-center">Não Compareceu</TableHead>
                    <TableHead className="text-center">Taxa Conclusão</TableHead>
                    <TableHead className="text-right">Receita</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {professionalStats.map((stat) => (
                    <TableRow key={stat.id}>
                      <TableCell className="font-medium">{stat.name}</TableCell>
                      <TableCell>{stat.specialty}</TableCell>
                      <TableCell className="text-center">{stat.totalAppointments}</TableCell>
                      <TableCell className="text-center text-green-600">{stat.completed}</TableCell>
                      <TableCell className="text-center text-red-600">{stat.cancelled}</TableCell>
                      <TableCell className="text-center text-orange-600">{stat.noShow}</TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center gap-2">
                          <Progress value={stat.completionRate} className="w-16" />
                          <span className="text-sm">{stat.completionRate.toFixed(0)}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        R$ {stat.revenue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
