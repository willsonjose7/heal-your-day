import { Calendar, Users, Clock, TrendingUp, AlertTriangle, CheckCircle2, XCircle } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const statsCards = [
  {
    title: "Consultas Hoje",
    value: "24",
    change: "+3 vs ontem",
    trend: "up",
    icon: Calendar,
    color: "bg-primary/10 text-primary",
  },
  {
    title: "Pacientes Ativos",
    value: "1,248",
    change: "+12 esta semana",
    trend: "up",
    icon: Users,
    color: "bg-success/10 text-success",
  },
  {
    title: "Taxa de No-Show",
    value: "8%",
    change: "-2% vs mês anterior",
    trend: "down",
    icon: AlertTriangle,
    color: "bg-warning/10 text-warning",
  },
  {
    title: "Tempo Médio de Espera",
    value: "12min",
    change: "Dentro da meta",
    trend: "neutral",
    icon: Clock,
    color: "bg-accent text-accent-foreground",
  },
];

const upcomingAppointments = [
  { time: "08:00", patient: "Maria Silva", type: "Primeira Consulta", status: "confirmed", doctor: "Dr. Carlos" },
  { time: "08:30", patient: "João Santos", type: "Retorno", status: "pending", doctor: "Dra. Ana" },
  { time: "09:00", patient: "Ana Costa", type: "Exame", status: "confirmed", doctor: "Dr. Carlos" },
  { time: "09:30", patient: "Pedro Oliveira", type: "Primeira Consulta", status: "cancelled", doctor: "Dra. Ana" },
  { time: "10:00", patient: "Lucia Ferreira", type: "Retorno", status: "confirmed", doctor: "Dr. Carlos" },
];

const statusConfig = {
  confirmed: { label: "Confirmado", icon: CheckCircle2, className: "text-success bg-success/10" },
  pending: { label: "Pendente", icon: Clock, className: "text-warning bg-warning/10" },
  cancelled: { label: "Cancelado", icon: XCircle, className: "text-destructive bg-destructive/10" },
};

export default function DashboardHome() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground">Visão geral da sua clínica hoje</p>
          </div>
          <Button variant="hero">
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

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Upcoming Appointments */}
          <Card className="lg:col-span-2 border border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-semibold">Próximas Consultas</CardTitle>
                <Button variant="ghost" size="sm">Ver todas</Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {upcomingAppointments.map((appointment, index) => {
                  const status = statusConfig[appointment.status as keyof typeof statusConfig];
                  const StatusIcon = status.icon;
                  
                  return (
                    <div 
                      key={index}
                      className="flex items-center gap-4 p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors"
                    >
                      <div className="text-center min-w-[60px]">
                        <p className="text-lg font-bold text-foreground">{appointment.time}</p>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{appointment.patient}</p>
                        <p className="text-sm text-muted-foreground">{appointment.type} • {appointment.doctor}</p>
                      </div>
                      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.className}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">{status.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold">Ações Rápidas</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full justify-start">
                <Users className="w-4 h-4 mr-3" />
                Cadastrar Paciente
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Calendar className="w-4 h-4 mr-3" />
                Agendar Consulta
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <Clock className="w-4 h-4 mr-3" />
                Lista de Espera
              </Button>
              <Button variant="outline" className="w-full justify-start">
                <TrendingUp className="w-4 h-4 mr-3" />
                Ver Relatórios
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
