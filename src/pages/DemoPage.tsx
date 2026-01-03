import { useState } from "react";
import { Calendar, Users, Bell, FileText, DollarSign, Clock, CheckCircle2, XCircle, AlertTriangle, TrendingUp, ArrowUpCircle, ArrowDownCircle, Plus, Search, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { AreaChart, Area, XAxis, YAxis, BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer } from "recharts";

const demoAppointments = [
  { time: "08:00", patient: "Maria Silva", type: "Consulta", status: "confirmed" },
  { time: "09:00", patient: "João Santos", type: "Retorno", status: "scheduled" },
  { time: "10:30", patient: "Ana Costa", type: "Exame", status: "completed" },
  { time: "11:00", patient: "Pedro Oliveira", type: "Consulta", status: "cancelled" },
  { time: "14:00", patient: "Carla Mendes", type: "Procedimento", status: "confirmed" },
];

const demoPatients = [
  { name: "Maria Silva", email: "maria@email.com", phone: "(11) 99999-1234", lastVisit: "15/12/2024" },
  { name: "João Santos", email: "joao@email.com", phone: "(11) 98888-5678", lastVisit: "10/12/2024" },
  { name: "Ana Costa", email: "ana@email.com", phone: "(11) 97777-9012", lastVisit: "05/12/2024" },
  { name: "Pedro Oliveira", email: "pedro@email.com", phone: "(11) 96666-3456", lastVisit: "01/12/2024" },
];

const demoFinancialData = [
  { month: "Jul", receitas: 12000, despesas: 8000 },
  { month: "Ago", receitas: 15000, despesas: 9000 },
  { month: "Set", receitas: 18000, despesas: 10000 },
  { month: "Out", receitas: 14000, despesas: 8500 },
  { month: "Nov", receitas: 20000, despesas: 11000 },
  { month: "Dez", receitas: 22000, despesas: 12000 },
];

const demoAppointmentsChart = [
  { label: "Jul", consultas: 45 },
  { label: "Ago", consultas: 52 },
  { label: "Set", consultas: 48 },
  { label: "Out", consultas: 60 },
  { label: "Nov", consultas: 55 },
  { label: "Dez", consultas: 65 },
];

const demoCategoryData = [
  { name: "Consulta", value: 45 },
  { name: "Retorno", value: 25 },
  { name: "Exame", value: 15 },
  { name: "Procedimento", value: 15 },
];

const CHART_COLORS = ["hsl(var(--primary))", "hsl(var(--success))", "hsl(var(--warning))", "hsl(var(--destructive))"];

const statusConfig = {
  scheduled: { label: "Agendado", icon: Clock, className: "text-warning bg-warning/10" },
  confirmed: { label: "Confirmado", icon: CheckCircle2, className: "text-success bg-success/10" },
  completed: { label: "Concluído", icon: CheckCircle2, className: "text-primary bg-primary/10" },
  cancelled: { label: "Cancelado", icon: XCircle, className: "text-destructive bg-destructive/10" },
};

const chartConfig = {
  consultas: { label: "Consultas", color: "hsl(var(--primary))" },
  receitas: { label: "Receitas", color: "hsl(var(--success))" },
  despesas: { label: "Despesas", color: "hsl(var(--destructive))" },
};

export default function DemoPage() {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">ClínicaAgenda</span>
            <Badge variant="secondary" className="ml-2">Demo</Badge>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link to="/">Voltar ao Início</Link>
            </Button>
            <Button variant="hero" asChild>
              <Link to="/auth">Criar Conta Grátis</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Demo Content */}
      <main className="pt-24 pb-12 px-4">
        <div className="container mx-auto">
          {/* Demo Notice */}
          <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-primary" />
              <p className="text-sm">
                <strong>Modo Demonstração:</strong> Explore todas as funcionalidades do sistema com dados fictícios.
              </p>
            </div>
            <Button size="sm" asChild>
              <Link to="/auth">Começar Agora</Link>
            </Button>
          </div>

          {/* Tabs Navigation */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid grid-cols-5 w-full max-w-2xl">
              <TabsTrigger value="dashboard" className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </TabsTrigger>
              <TabsTrigger value="agenda" className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span className="hidden sm:inline">Agenda</span>
              </TabsTrigger>
              <TabsTrigger value="pacientes" className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span className="hidden sm:inline">Pacientes</span>
              </TabsTrigger>
              <TabsTrigger value="financeiro" className="flex items-center gap-2">
                <DollarSign className="w-4 h-4" />
                <span className="hidden sm:inline">Financeiro</span>
              </TabsTrigger>
              <TabsTrigger value="prontuarios" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span className="hidden sm:inline">Prontuários</span>
              </TabsTrigger>
            </TabsList>

            {/* Dashboard Tab */}
            <TabsContent value="dashboard" className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Consultas Hoje</p>
                        <p className="text-3xl font-bold">12</p>
                        <p className="text-xs text-success">4 concluídas, 8 pendentes</p>
                      </div>
                      <div className="p-3 rounded-xl bg-primary/10 text-primary">
                        <Calendar className="w-5 h-5" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Pacientes</p>
                        <p className="text-3xl font-bold">248</p>
                        <p className="text-xs text-success">+12 esta semana</p>
                      </div>
                      <div className="p-3 rounded-xl bg-success/10 text-success">
                        <Users className="w-5 h-5" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Taxa Cancelamento</p>
                        <p className="text-3xl font-bold">8%</p>
                        <p className="text-xs text-success">-2% vs mês anterior</p>
                      </div>
                      <div className="p-3 rounded-xl bg-warning/10 text-warning">
                        <AlertTriangle className="w-5 h-5" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Receita Mensal</p>
                        <p className="text-3xl font-bold">R$ 22k</p>
                        <p className="text-xs text-success">+15% vs mês anterior</p>
                      </div>
                      <div className="p-3 rounded-xl bg-accent text-accent-foreground">
                        <DollarSign className="w-5 h-5" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Financial Summary */}
              <Card className="bg-gradient-to-r from-primary/5 to-success/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-primary" />
                    Resumo Financeiro do Dia
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-4 rounded-xl bg-success/10 border border-success/20">
                      <div className="flex items-center gap-2 mb-2">
                        <ArrowUpCircle className="w-4 h-4 text-success" />
                        <span className="text-sm text-muted-foreground">A Receber</span>
                      </div>
                      <p className="text-2xl font-bold text-success">R$ 4.500</p>
                    </div>
                    <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                      <div className="flex items-center gap-2 mb-2">
                        <ArrowDownCircle className="w-4 h-4 text-destructive" />
                        <span className="text-sm text-muted-foreground">A Pagar</span>
                      </div>
                      <p className="text-2xl font-bold text-destructive">R$ 1.200</p>
                    </div>
                    <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                      <div className="flex items-center gap-2 mb-2">
                        <CheckCircle2 className="w-4 h-4 text-primary" />
                        <span className="text-sm text-muted-foreground">Recebido</span>
                      </div>
                      <p className="text-2xl font-bold text-primary">R$ 2.800</p>
                    </div>
                    <div className="p-4 rounded-xl bg-success/10 border border-success/20">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-4 h-4 text-success" />
                        <span className="text-sm text-muted-foreground">Saldo</span>
                      </div>
                      <p className="text-2xl font-bold text-success">R$ 3.300</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Charts */}
              <div className="grid lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Evolução de Consultas</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ChartContainer config={chartConfig} className="h-[250px] w-full">
                      <AreaChart data={demoAppointmentsChart}>
                        <defs>
                          <linearGradient id="fillDemo" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="label" tickLine={false} axisLine={false} />
                        <YAxis tickLine={false} axisLine={false} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Area type="monotone" dataKey="consultas" stroke="hsl(var(--primary))" fill="url(#fillDemo)" />
                      </AreaChart>
                    </ChartContainer>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Consultas por Categoria</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-[250px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={demoCategoryData}
                            cx="50%"
                            cy="50%"
                            innerRadius={50}
                            outerRadius={80}
                            paddingAngle={2}
                            dataKey="value"
                            label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          >
                            {demoCategoryData.map((_, index) => (
                              <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Agenda Tab */}
            <TabsContent value="agenda" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Agenda de Hoje</h2>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Consulta
                </Button>
              </div>
              <div className="space-y-3">
                {demoAppointments.map((apt, index) => {
                  const status = statusConfig[apt.status as keyof typeof statusConfig];
                  const StatusIcon = status.icon;
                  return (
                    <Card key={index}>
                      <CardContent className="p-4 flex items-center gap-4">
                        <div className="text-center min-w-[60px]">
                          <p className="text-lg font-bold">{apt.time}</p>
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{apt.patient}</p>
                          <p className="text-sm text-muted-foreground">{apt.type}</p>
                        </div>
                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.className}`}>
                          <StatusIcon className="w-3.5 h-3.5" />
                          <span>{status.label}</span>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            {/* Pacientes Tab */}
            <TabsContent value="pacientes" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Pacientes</h2>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input placeholder="Buscar paciente..." className="pl-9 w-64" />
                  </div>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Novo Paciente
                  </Button>
                </div>
              </div>
              <div className="grid gap-4">
                {demoPatients.map((patient, index) => (
                  <Card key={index}>
                    <CardContent className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {patient.name.split(" ").map(n => n[0]).join("")}
                        </div>
                        <div>
                          <p className="font-medium">{patient.name}</p>
                          <p className="text-sm text-muted-foreground">{patient.email}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm">{patient.phone}</p>
                        <p className="text-xs text-muted-foreground">Última visita: {patient.lastVisit}</p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Financeiro Tab */}
            <TabsContent value="financeiro" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Financeiro</h2>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Nova Transação
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-muted-foreground">Total</p>
                    <p className="text-2xl font-bold">R$ 101.000</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-muted-foreground">Recebido</p>
                    <p className="text-2xl font-bold text-success">R$ 85.000</p>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4 text-center">
                    <p className="text-sm text-muted-foreground">Pendente</p>
                    <p className="text-2xl font-bold text-warning">R$ 16.000</p>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle>Receitas vs Despesas (6 meses)</CardTitle>
                </CardHeader>
                <CardContent>
                  <ChartContainer config={chartConfig} className="h-[250px] w-full">
                    <BarChart data={demoFinancialData}>
                      <XAxis dataKey="month" tickLine={false} axisLine={false} />
                      <YAxis tickLine={false} axisLine={false} tickFormatter={(v) => `R$${v/1000}k`} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="receitas" fill="hsl(var(--success))" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="despesas" fill="hsl(var(--destructive))" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Prontuários Tab */}
            <TabsContent value="prontuarios" className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold">Prontuários Médicos</h2>
                <Button>
                  <Plus className="w-4 h-4 mr-2" />
                  Novo Prontuário
                </Button>
              </div>
              
              <div className="grid gap-4">
                {[
                  { patient: "Maria Silva", date: "15/12/2024", complaint: "Dor de cabeça frequente", diagnosis: "Cefaleia tensional" },
                  { patient: "João Santos", date: "10/12/2024", complaint: "Dores nas costas", diagnosis: "Lombalgia" },
                  { patient: "Ana Costa", date: "05/12/2024", complaint: "Fadiga crônica", diagnosis: "Anemia" },
                ].map((record, index) => (
                  <Card key={index}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-2">
                            <FileText className="w-4 h-4 text-primary" />
                            <span className="font-medium">{record.patient}</span>
                            <span className="text-sm text-muted-foreground">• {record.date}</span>
                          </div>
                          <p className="text-sm"><strong>Queixa:</strong> {record.complaint}</p>
                          <p className="text-sm"><strong>Diagnóstico:</strong> {record.diagnosis}</p>
                        </div>
                        <Button variant="outline" size="sm">Ver Detalhes</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          {/* CTA Section */}
          <Card className="mt-12 bg-gradient-primary text-primary-foreground">
            <CardContent className="p-8 text-center">
              <h2 className="text-2xl font-bold mb-4">Gostou do que viu?</h2>
              <p className="mb-6 opacity-90">
                Crie sua conta agora e comece a transformar a gestão da sua clínica.
              </p>
              <Button variant="secondary" size="lg" asChild>
                <Link to="/auth">
                  Começar Grátis — 14 dias de teste
                  <CheckCircle2 className="w-5 h-5 ml-2" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
