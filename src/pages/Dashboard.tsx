import { Calendar, Users, Clock, TrendingUp, AlertTriangle, CheckCircle2, XCircle, Loader2, DollarSign, ArrowUpCircle, ArrowDownCircle, RefreshCw } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { usePatients } from "@/hooks/usePatients";
import { useAppointments } from "@/hooks/useAppointments";
import { useFinancialTransactions } from "@/hooks/useFinancialTransactions";
import { useMemo, useState, useEffect } from "react";
import { format, startOfWeek, endOfWeek, startOfMonth, subMonths, eachMonthOfInterval, subDays, eachDayOfInterval, eachWeekOfInterval } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useNavigate } from "react-router-dom";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, BarChart, Bar } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";

const statusConfig = {
  scheduled: { label: "Agendado", icon: Clock, className: "text-warning bg-warning/10" },
  confirmed: { label: "Confirmado", icon: CheckCircle2, className: "text-success bg-success/10" },
  completed: { label: "Concluído", icon: CheckCircle2, className: "text-primary bg-primary/10" },
  cancelled: { label: "Cancelado", icon: XCircle, className: "text-destructive bg-destructive/10" },
  no_show: { label: "Não compareceu", icon: AlertTriangle, className: "text-destructive bg-destructive/10" },
};

type PeriodFilter = "7d" | "30d" | "6m" | "1y";

const periodOptions: { value: PeriodFilter; label: string }[] = [
  { value: "7d", label: "7 dias" },
  { value: "30d", label: "30 dias" },
  { value: "6m", label: "6 meses" },
  { value: "1y", label: "1 ano" },
];

export default function DashboardHome() {
  const { patients, isLoading: loadingPatients } = usePatients();
  const { appointments, isLoading: loadingAppointments } = useAppointments();
  const { transactions, isLoading: loadingTransactions } = useFinancialTransactions();
  const navigate = useNavigate();
  const [chartPeriod, setChartPeriod] = useState<PeriodFilter>("6m");
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const queryClient = useQueryClient();
  
  const isLoading = loadingPatients || loadingAppointments || loadingTransactions;

  // Real-time subscriptions
  useEffect(() => {
    const channel = supabase
      .channel('dashboard-realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'appointments' }, () => {
        queryClient.invalidateQueries({ queryKey: ['appointments'] });
        setLastUpdate(new Date());
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'patients' }, () => {
        queryClient.invalidateQueries({ queryKey: ['patients'] });
        setLastUpdate(new Date());
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'financial_transactions' }, () => {
        queryClient.invalidateQueries({ queryKey: ['financial_transactions'] });
        setLastUpdate(new Date());
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queryClient]);

  // Daily financial summary
  const financialSummary = useMemo(() => {
    const todayStr = format(new Date(), "yyyy-MM-dd");
    
    const todayReceivables = transactions.filter(t => 
      t.type === "receivable" && t.due_date === todayStr
    );
    const todayPayables = transactions.filter(t => 
      t.type === "payable" && t.due_date === todayStr
    );
    
    const totalReceivableToday = todayReceivables.reduce((sum, t) => sum + Number(t.amount), 0);
    const totalPayableToday = todayPayables.reduce((sum, t) => sum + Number(t.amount), 0);
    const paidToday = todayReceivables.filter(t => t.status === "paid").reduce((sum, t) => sum + Number(t.amount), 0);
    const pendingToday = todayReceivables.filter(t => t.status === "pending").reduce((sum, t) => sum + Number(t.amount), 0);
    
    // Overall pending amounts
    const totalPendingReceivables = transactions
      .filter(t => t.type === "receivable" && t.status === "pending")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const totalOverdue = transactions
      .filter(t => t.status === "overdue")
      .reduce((sum, t) => sum + Number(t.amount), 0);
    
    return {
      totalReceivableToday,
      totalPayableToday,
      paidToday,
      pendingToday,
      balanceToday: totalReceivableToday - totalPayableToday,
      totalPendingReceivables,
      totalOverdue,
      receivablesCount: todayReceivables.length,
      payablesCount: todayPayables.length,
    };
  }, [transactions]);

  const stats = useMemo(() => {
    const today = new Date();
    const todayStr = format(today, "yyyy-MM-dd");
    
    // Today's appointments
    const todayAppointments = appointments.filter(a => a.appointment_date === todayStr);
    
    // This week's appointments for comparison
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
    const thisWeekPatients = patients.filter(p => {
      const created = new Date(p.created_at);
      return created >= weekStart && created <= weekEnd;
    });
    
    // No-show rate (this month vs last month)
    const thisMonth = startOfMonth(today);
    const lastMonth = startOfMonth(subMonths(today, 1));
    
    const thisMonthAppointments = appointments.filter(a => new Date(a.appointment_date) >= thisMonth);
    const lastMonthAppointments = appointments.filter(a => {
      const date = new Date(a.appointment_date);
      return date >= lastMonth && date < thisMonth;
    });
    
    const thisMonthNoShows = thisMonthAppointments.filter(a => a.status === "no_show" || a.status === "cancelled").length;
    const lastMonthNoShows = lastMonthAppointments.filter(a => a.status === "no_show" || a.status === "cancelled").length;
    
    const thisMonthNoShowRate = thisMonthAppointments.length > 0 
      ? Math.round((thisMonthNoShows / thisMonthAppointments.length) * 100) 
      : 0;
    const lastMonthNoShowRate = lastMonthAppointments.length > 0 
      ? Math.round((lastMonthNoShows / lastMonthAppointments.length) * 100) 
      : 0;
    
    const noShowDiff = thisMonthNoShowRate - lastMonthNoShowRate;
    
    // Completed appointments today
    const completedToday = todayAppointments.filter(a => a.status === "completed").length;
    
    return {
      todayCount: todayAppointments.length,
      patientsCount: patients.length,
      newPatientsThisWeek: thisWeekPatients.length,
      noShowRate: thisMonthNoShowRate,
      noShowDiff,
      completedToday,
      pendingToday: todayAppointments.filter(a => a.status === "scheduled" || a.status === "confirmed").length,
    };
  }, [appointments, patients]);

  const upcomingAppointments = useMemo(() => {
    const todayStr = format(new Date(), "yyyy-MM-dd");
    return appointments
      .filter(a => a.appointment_date >= todayStr && a.status !== "cancelled")
      .slice(0, 5)
      .map(a => ({
        time: a.appointment_time.slice(0, 5),
        patient: a.patient?.name || "Paciente",
        type: a.type,
        status: a.status,
        date: a.appointment_date,
      }));
  }, [appointments]);

  // Chart data based on selected period
  const chartData = useMemo(() => {
    const today = new Date();
    
    const getIntervalConfig = () => {
      switch (chartPeriod) {
        case "7d":
          return {
            start: subDays(today, 6),
            intervals: eachDayOfInterval({ start: subDays(today, 6), end: today }),
            formatLabel: (d: Date) => format(d, "dd/MM", { locale: ptBR }),
            isInInterval: (date: Date, intervalDate: Date) => 
              format(date, "yyyy-MM-dd") === format(intervalDate, "yyyy-MM-dd"),
          };
        case "30d":
          return {
            start: subDays(today, 29),
            intervals: eachWeekOfInterval({ start: subDays(today, 29), end: today }, { weekStartsOn: 1 }),
            formatLabel: (d: Date) => format(d, "dd/MM", { locale: ptBR }),
            isInInterval: (date: Date, intervalDate: Date) => {
              const weekStart = startOfWeek(intervalDate, { weekStartsOn: 1 });
              const weekEnd = endOfWeek(intervalDate, { weekStartsOn: 1 });
              return date >= weekStart && date <= weekEnd;
            },
          };
        case "6m":
          return {
            start: subMonths(today, 5),
            intervals: eachMonthOfInterval({ start: subMonths(today, 5), end: today }),
            formatLabel: (d: Date) => format(d, "MMM", { locale: ptBR }),
            isInInterval: (date: Date, intervalDate: Date) => {
              const monthStart = startOfMonth(intervalDate);
              const monthEnd = startOfMonth(subMonths(intervalDate, -1));
              return date >= monthStart && date < monthEnd;
            },
          };
        case "1y":
          return {
            start: subMonths(today, 11),
            intervals: eachMonthOfInterval({ start: subMonths(today, 11), end: today }),
            formatLabel: (d: Date) => format(d, "MMM", { locale: ptBR }),
            isInInterval: (date: Date, intervalDate: Date) => {
              const monthStart = startOfMonth(intervalDate);
              const monthEnd = startOfMonth(subMonths(intervalDate, -1));
              return date >= monthStart && date < monthEnd;
            },
          };
      }
    };

    const config = getIntervalConfig();
    
    const appointmentsData = config.intervals.map(interval => {
      const count = appointments.filter(a => {
        const date = new Date(a.appointment_date);
        return config.isInInterval(date, interval);
      }).length;
      
      return {
        label: config.formatLabel(interval),
        consultas: count,
      };
    });

    const patientsData = config.intervals.map(interval => {
      const count = patients.filter(p => {
        const date = new Date(p.created_at);
        return config.isInInterval(date, interval);
      }).length;
      
      return {
        label: config.formatLabel(interval),
        pacientes: count,
      };
    });

    return { appointmentsData, patientsData };
  }, [appointments, patients, chartPeriod]);

  const chartConfig = {
    consultas: {
      label: "Consultas",
      color: "hsl(var(--primary))",
    },
    pacientes: {
      label: "Pacientes",
      color: "hsl(var(--success))",
    },
  };

  const statsCards = [
    {
      title: "Consultas Hoje",
      value: stats.todayCount.toString(),
      change: `${stats.completedToday} concluídas, ${stats.pendingToday} pendentes`,
      trend: "neutral" as const,
      icon: Calendar,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Pacientes Cadastrados",
      value: stats.patientsCount.toString(),
      change: `+${stats.newPatientsThisWeek} esta semana`,
      trend: "up" as const,
      icon: Users,
      color: "bg-success/10 text-success",
    },
    {
      title: "Taxa de Cancelamento",
      value: `${stats.noShowRate}%`,
      change: stats.noShowDiff <= 0 ? `${stats.noShowDiff}% vs mês anterior` : `+${stats.noShowDiff}% vs mês anterior`,
      trend: stats.noShowDiff <= 0 ? "down" as const : "up" as const,
      icon: AlertTriangle,
      color: "bg-warning/10 text-warning",
    },
    {
      title: "Total de Consultas",
      value: appointments.length.toString(),
      change: "Todos os agendamentos",
      trend: "neutral" as const,
      icon: TrendingUp,
      color: "bg-accent text-accent-foreground",
    },
  ];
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
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">Visão geral da sua clínica hoje</p>
          </div>
          <Button variant="hero" onClick={() => navigate("/dashboard/agenda")}>
            <Calendar className="w-4 h-4 mr-2" />
            Novo Agendamento
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statsCards.map((stat) => (
            <Card key={stat.title} className="border border-border hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold text-foreground">{stat.value}</p>
                    <p className={`text-xs mt-1 ${stat.trend === 'up' ? 'text-success' : stat.trend === 'down' ? 'text-destructive' : 'text-muted-foreground'}`}>
                      {stat.change}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl ${stat.color}`}>
                    <stat.icon className="w-5 h-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Financial Summary Today */}
        <Card className="border border-border bg-gradient-to-r from-primary/5 to-success/5">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg font-semibold flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-primary" />
                Resumo Financeiro do Dia
              </CardTitle>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <RefreshCw className="w-3 h-3" />
                Atualizado: {format(lastUpdate, "HH:mm:ss")}
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-success/10 border border-success/20">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowUpCircle className="w-4 h-4 text-success" />
                  <span className="text-sm text-muted-foreground">A Receber Hoje</span>
                </div>
                <p className="text-2xl font-bold text-success">
                  R$ {financialSummary.totalReceivableToday.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {financialSummary.receivablesCount} lançamento(s)
                </p>
              </div>
              
              <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                <div className="flex items-center gap-2 mb-2">
                  <ArrowDownCircle className="w-4 h-4 text-destructive" />
                  <span className="text-sm text-muted-foreground">A Pagar Hoje</span>
                </div>
                <p className="text-2xl font-bold text-destructive">
                  R$ {financialSummary.totalPayableToday.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {financialSummary.payablesCount} lançamento(s)
                </p>
              </div>
              
              <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                <div className="flex items-center gap-2 mb-2">
                  <CheckCircle2 className="w-4 h-4 text-primary" />
                  <span className="text-sm text-muted-foreground">Recebido Hoje</span>
                </div>
                <p className="text-2xl font-bold text-primary">
                  R$ {financialSummary.paidToday.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Pendente: R$ {financialSummary.pendingToday.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
              
              <div className={`p-4 rounded-xl border ${financialSummary.balanceToday >= 0 ? 'bg-success/10 border-success/20' : 'bg-destructive/10 border-destructive/20'}`}>
                <div className="flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4" />
                  <span className="text-sm text-muted-foreground">Saldo do Dia</span>
                </div>
                <p className={`text-2xl font-bold ${financialSummary.balanceToday >= 0 ? 'text-success' : 'text-destructive'}`}>
                  R$ {financialSummary.balanceToday.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {financialSummary.totalOverdue > 0 && (
                    <span className="text-destructive">Vencido: R$ {financialSummary.totalOverdue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</span>
                  )}
                </p>
              </div>
            </div>
            
            {financialSummary.totalPendingReceivables > 0 && (
              <div className="mt-4 p-3 rounded-lg bg-warning/10 border border-warning/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-warning" />
                  <span className="text-sm">
                    Total a receber pendente: <strong>R$ {financialSummary.totalPendingReceivables.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
                  </span>
                </div>
                <Button variant="outline" size="sm" onClick={() => navigate("/financeiro")}>
                  Ver detalhes
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Upcoming Appointments */}
          <Card className="lg:col-span-2 border border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">Próximas Consultas</CardTitle>
                <Button variant="ghost" size="sm" onClick={() => navigate("/agenda")}>Ver todas</Button>
              </div>
            </CardHeader>
            <CardContent>
              {upcomingAppointments.length === 0 ? (
                <p className="text-muted-foreground text-center py-8">Nenhuma consulta agendada.</p>
              ) : (
                <div className="space-y-3">
                  {upcomingAppointments.map((appointment, index) => {
                    const status = statusConfig[appointment.status as keyof typeof statusConfig] || statusConfig.scheduled;
                    const StatusIcon = status.icon;
                    const isAppointmentToday = appointment.date === format(new Date(), "yyyy-MM-dd");
                    
                    return (
                      <div 
                        key={index}
                        className="flex items-center gap-4 p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
                      >
                        <div className="text-center min-w-[60px]">
                          <p className="text-lg font-bold text-foreground">{appointment.time}</p>
                          {!isAppointmentToday && (
                            <p className="text-xs text-muted-foreground">
                              {format(new Date(appointment.date), "dd/MM")}
                            </p>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-foreground truncate">{appointment.patient}</p>
                          <p className="text-sm text-muted-foreground">{appointment.type}</p>
                        </div>
                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.className}`}>
                          <StatusIcon className="w-3.5 h-3.5" />
                          <span className="hidden sm:inline">{status.label}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold">Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate("/dashboard/pacientes")}>
                <Users className="w-4 h-4 mr-3" />
                Cadastrar Paciente
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate("/dashboard/agenda")}>
                <Calendar className="w-4 h-4 mr-3" />
                Agendar Consulta
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate("/dashboard/prontuarios")}>
                <Clock className="w-4 h-4 mr-3" />
                Novo Prontuário
              </Button>
              <Button variant="outline" className="w-full justify-start" onClick={() => navigate("/dashboard/financeiro")}>
                <TrendingUp className="w-4 h-4 mr-3" />
                Ver Financeiro
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="space-y-4">
          {/* Period Filter */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Período:</span>
            <div className="flex gap-1">
              {periodOptions.map((option) => (
                <Button
                  key={option.value}
                  variant={chartPeriod === option.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => setChartPeriod(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Appointments Evolution Chart */}
            <Card className="border border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold">Evolução de Consultas</CardTitle>
              </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[250px] w-full">
                <AreaChart data={chartData.appointmentsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="fillConsultas" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="label" 
                    tickLine={false} 
                    axisLine={false} 
                    tickMargin={8}
                    className="text-xs text-muted-foreground"
                  />
                  <YAxis 
                    tickLine={false} 
                    axisLine={false} 
                    tickMargin={8}
                    className="text-xs text-muted-foreground"
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="consultas"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    fill="url(#fillConsultas)"
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>

            {/* Patients Evolution Chart */}
            <Card className="border border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-semibold">Novos Pacientes</CardTitle>
              </CardHeader>
            <CardContent>
                <ChartContainer config={chartConfig} className="h-[250px] w-full">
                  <BarChart data={chartData.patientsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis 
                      dataKey="label" 
                    tickLine={false} 
                    axisLine={false} 
                    tickMargin={8}
                    className="text-xs text-muted-foreground"
                  />
                    <YAxis 
                      tickLine={false} 
                      axisLine={false} 
                      tickMargin={8}
                      className="text-xs text-muted-foreground"
                  />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar
                      dataKey="pacientes"
                      fill="hsl(var(--success))"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ChartContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
