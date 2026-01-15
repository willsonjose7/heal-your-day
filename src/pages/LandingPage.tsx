import { Calendar, Users, Bell, BarChart3, Clock, Shield, Smartphone, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import heroImage from "@/assets/hero-clinic.jpg";

const features = [
  {
    icon: Calendar,
    title: "Agenda Inteligente",
    description: "Gerencie múltiplos profissionais, salas e tipos de consulta em uma única plataforma.",
  },
  {
    icon: Smartphone,
    title: "Agendamento Online 24/7",
    description: "Seus pacientes agendam consultas a qualquer hora, direto pelo celular.",
  },
  {
    icon: Bell,
    title: "Lembretes via WhatsApp",
    description: "Reduza faltas com lembretes automáticos e confirmação de consultas.",
  },
  {
    icon: Users,
    title: "Gestão de Pacientes",
    description: "Cadastro completo com histórico de consultas e anotações clínicas.",
  },
  {
    icon: Shield,
    title: "Convênios Integrados",
    description: "Validação prévia de planos de saúde para agilizar o atendimento.",
  },
  {
    icon: BarChart3,
    title: "Relatórios Detalhados",
    description: "Acompanhe taxas de no-show, fluxo de consultas e desempenho.",
  },
];

const stats = [
  { value: "40%", label: "Redução de faltas" },
  { value: "24/7", label: "Agendamento online" },
  { value: "2min", label: "Tempo médio de agendamento" },
  { value: "98%", label: "Satisfação dos clientes" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">ClínicaAgenda</span>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Recursos</a>
            <a href="#benefits" className="text-muted-foreground hover:text-foreground transition-colors">Benefícios</a>
            <a href="#pricing" className="text-muted-foreground hover:text-foreground transition-colors">Preços</a>
          </nav>
          <div className="flex items-center gap-2 sm:gap-3">
            <Button variant="ghost" size="sm" asChild className="text-xs sm:text-sm">
              <Link to="/patient-portal">Portal Paciente</Link>
            </Button>
            <Button variant="ghost" size="sm" asChild className="text-xs sm:text-sm">
              <Link to="/auth">Entrar</Link>
            </Button>
            <Button variant="hero" size="sm" asChild className="hidden sm:inline-flex">
              <Link to="/dashboard">Começar Grátis</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="container mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-slide-up">
              <div className="inline-flex items-center gap-2 bg-accent text-accent-foreground px-4 py-2 rounded-full text-sm font-medium mb-6">
                <Clock className="w-4 h-4" />
                <span>Simplifique a gestão da sua clínica</span>
              </div>
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground leading-tight mb-6">
                Sua agenda clínica no{" "}
                <span className="text-gradient">piloto automático</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8 max-w-lg">
                Sistema completo de agendamento e gestão para clínicas médicas, odontológicas e de saúde. 
                Reduza faltas, automatize lembretes e encante seus pacientes.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button variant="hero" size="xl" asChild>
                  <Link to="/dashboard">
                    Experimente Grátis
                    <CheckCircle2 className="w-5 h-5 ml-1" />
                  </Link>
                </Button>
                <Button variant="outline" size="xl" asChild>
                  <Link to="/demo">Ver Demonstração</Link>
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                ✓ 14 dias grátis · ✓ Sem cartão de crédito · ✓ Suporte em português
              </p>
            </div>
            <div className="relative animate-fade-in" style={{ animationDelay: "0.2s" }}>
              <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                <img 
                  src={heroImage} 
                  alt="Clínica moderna com ambiente acolhedor" 
                  className="w-full h-auto object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent" />
              </div>
              {/* Floating Stats Card */}
              <div className="absolute -bottom-6 -left-6 bg-card rounded-xl shadow-xl p-4 animate-float">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-success/10 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-success" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-foreground">+2.500</p>
                    <p className="text-sm text-muted-foreground">Consultas agendadas hoje</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-card border-y border-border">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div 
                key={stat.label} 
                className="text-center animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <p className="text-3xl md:text-4xl font-bold text-gradient mb-2">{stat.value}</p>
                <p className="text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-4">
        <div className="container mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Tudo que sua clínica precisa em um só lugar
            </h2>
            <p className="text-lg text-muted-foreground">
              Ferramentas poderosas para otimizar sua rotina e melhorar a experiência dos pacientes.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div 
                key={feature.title}
                className="group p-6 rounded-2xl bg-card border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300 animate-scale-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className="w-14 h-14 rounded-xl bg-accent flex items-center justify-center mb-4 group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                  <feature.icon className="w-7 h-7 text-accent-foreground group-hover:text-primary-foreground transition-colors" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 bg-gradient-primary">
        <div className="container mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-primary-foreground mb-4">
            Pronto para transformar sua clínica?
          </h2>
          <p className="text-lg text-primary-foreground/80 mb-8 max-w-xl mx-auto">
            Junte-se a milhares de profissionais de saúde que já modernizaram sua gestão de agendamentos.
          </p>
          <Button variant="secondary" size="xl" asChild>
            <Link to="/dashboard">
              Começar Agora — É Grátis
            </Link>
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-sidebar text-sidebar-foreground">
        <div className="container mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
                <Calendar className="w-4 h-4 text-sidebar-primary-foreground" />
              </div>
              <span className="font-semibold">ClínicaAgenda</span>
            </div>
            <p className="text-sm text-sidebar-foreground/60">
              © 2024 ClínicaAgenda. Todos os direitos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
