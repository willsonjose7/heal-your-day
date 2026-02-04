import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Check, Calendar, ArrowLeft, Loader2, Crown, Shield, Zap, Users, Clock, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

const features = [
  { icon: Calendar, text: "Agendamento ilimitado de consultas" },
  { icon: Users, text: "Cadastro ilimitado de pacientes" },
  { icon: FileText, text: "Prontuários eletrônicos completos" },
  { icon: Clock, text: "Lembretes automáticos" },
  { icon: Shield, text: "Segurança e backup de dados" },
  { icon: Zap, text: "Portal do paciente" },
];

export default function SubscriptionPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);

  const handleStartTrial = async () => {
    if (!user) {
      // Redirect to auth if not logged in
      navigate("/auth");
      return;
    }

    setIsLoading(true);
    
    // Simulate subscription start - in production, integrate with payment provider
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Período de teste iniciado!",
        description: "Você tem 14 dias grátis para explorar todos os recursos.",
      });
      navigate("/dashboard");
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      {/* Header */}
      <header className="border-b bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow">
              <Calendar className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">
              Clínica<span className="text-primary">Agenda</span>
            </span>
          </Link>
          <Link to="/" className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <Badge variant="secondary" className="mb-4">
            <Crown className="w-3 h-3 mr-1" />
            Plano Profissional
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
            Comece seu período de teste
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Experimente todos os recursos por 14 dias, sem compromisso. 
            Cancele a qualquer momento.
          </p>
        </div>

        {/* Pricing Card */}
        <div className="max-w-lg mx-auto">
          <Card className="relative overflow-hidden border-2 border-primary shadow-2xl">
            {/* Trial Badge */}
            <div className="absolute top-0 right-0 bg-primary text-primary-foreground px-4 py-1 text-sm font-semibold rounded-bl-lg">
              14 dias grátis
            </div>

            <CardHeader className="text-center pt-8 pb-4">
              <CardTitle className="text-2xl">Plano Completo</CardTitle>
              <CardDescription>
                Tudo que você precisa para gerenciar sua clínica
              </CardDescription>
              
              <div className="mt-6">
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-lg text-muted-foreground">R$</span>
                  <span className="text-6xl font-bold text-foreground">199</span>
                  <span className="text-muted-foreground">/mês</span>
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Após o período de teste
                </p>
              </div>
            </CardHeader>

            <CardContent className="px-8">
              <ul className="space-y-4">
                {features.map((feature, index) => (
                  <li key={index} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <feature.icon className="w-4 h-4 text-primary" />
                    </div>
                    <span className="text-foreground">{feature.text}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8 p-4 bg-muted/50 rounded-lg">
                <div className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-medium text-foreground">Sem cobrança nos primeiros 14 dias</p>
                    <p className="text-sm text-muted-foreground">
                      Você só será cobrado após o término do período de teste. 
                      Cancele a qualquer momento sem custos.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>

            <CardFooter className="px-8 pb-8 pt-4">
              <Button 
                onClick={handleStartTrial} 
                className="w-full h-14 text-lg bg-gradient-primary hover:opacity-90 transition-opacity"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Iniciando...
                  </>
                ) : (
                  <>
                    Começar teste grátis de 14 dias
                  </>
                )}
              </Button>
            </CardFooter>
          </Card>

          {/* Trust Indicators */}
          <div className="mt-8 text-center space-y-4">
            <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>Pagamento seguro</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4" />
                <span>Cancele quando quiser</span>
              </div>
            </div>
            <p className="text-sm text-muted-foreground">
              Dúvidas? Entre em contato: contato@clinicaagenda.com.br
            </p>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="max-w-2xl mx-auto mt-16">
          <h2 className="text-2xl font-bold text-center mb-8">Perguntas Frequentes</h2>
          
          <div className="space-y-6">
            <div className="bg-card rounded-lg p-6 border">
              <h3 className="font-semibold text-foreground mb-2">
                O que acontece após os 14 dias?
              </h3>
              <p className="text-muted-foreground">
                Após o período de teste, você será cobrado R$199/mês automaticamente. 
                Você pode cancelar a qualquer momento antes do término do teste sem nenhum custo.
              </p>
            </div>

            <div className="bg-card rounded-lg p-6 border">
              <h3 className="font-semibold text-foreground mb-2">
                Posso cancelar a assinatura?
              </h3>
              <p className="text-muted-foreground">
                Sim! Você pode cancelar sua assinatura a qualquer momento diretamente 
                no painel de configurações. Não há taxas de cancelamento.
              </p>
            </div>

            <div className="bg-card rounded-lg p-6 border">
              <h3 className="font-semibold text-foreground mb-2">
                Meus dados ficam seguros?
              </h3>
              <p className="text-muted-foreground">
                Absolutamente! Utilizamos criptografia de ponta a ponta e seguimos 
                todas as normas de proteção de dados médicos (LGPD).
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t mt-16 py-8">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          © 2024 ClínicaAgenda. Todos os direitos reservados.
        </div>
      </footer>
    </div>
  );
}
