import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Check, Calendar, ArrowLeft, Loader2, Crown, Shield, Zap, Users, Clock, FileText, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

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
  const [isCheckingSubscription, setIsCheckingSubscription] = useState(false);
  const [subscriptionStatus, setSubscriptionStatus] = useState<{
    subscribed: boolean;
    subscription_end: string | null;
    is_trial: boolean;
  } | null>(null);

  useEffect(() => {
    if (user) {
      checkSubscription();
    }
  }, [user]);

  const checkSubscription = async () => {
    setIsCheckingSubscription(true);
    try {
      const { data, error } = await supabase.functions.invoke("check-subscription");
      if (error) throw error;
      setSubscriptionStatus(data);
    } catch {
      // User may not have a subscription yet
    } finally {
      setIsCheckingSubscription(false);
    }
  };

  const handleStartTrial = async () => {
    if (!user) {
      navigate("/auth");
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout");
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch {
      toast({
        title: "Erro ao iniciar checkout",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("customer-portal");
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
      }
    } catch {
      toast({
        title: "Erro ao abrir portal",
        description: "Tente novamente mais tarde.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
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
            {subscriptionStatus?.subscribed ? "Sua Assinatura" : "Comece seu período de teste"}
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            {subscriptionStatus?.subscribed
              ? subscriptionStatus.is_trial
                ? "Você está no período de teste gratuito."
                : "Você tem acesso completo a todos os recursos."
              : "Experimente todos os recursos por 14 dias, sem compromisso. Cancele a qualquer momento."}
          </p>
        </div>

        {/* Subscription Status Banner */}
        {subscriptionStatus?.subscribed && (
          <div className="max-w-lg mx-auto mb-8">
            <div className="bg-primary/10 border border-primary/20 rounded-lg p-4 text-center">
              <p className="font-semibold text-foreground">
                {subscriptionStatus.is_trial ? "✨ Período de teste ativo" : "✅ Assinatura ativa"}
              </p>
              {subscriptionStatus.subscription_end && (
                <p className="text-sm text-muted-foreground mt-1">
                  {subscriptionStatus.is_trial ? "Teste termina em" : "Próxima cobrança em"}:{" "}
                  {new Date(subscriptionStatus.subscription_end).toLocaleDateString("pt-BR")}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Pricing Card */}
        <div className="max-w-lg mx-auto">
          <Card className="relative overflow-hidden border-2 border-primary shadow-2xl">
            {!subscriptionStatus?.subscribed && (
              <div className="absolute top-0 right-0 bg-primary text-primary-foreground px-4 py-1 text-sm font-semibold rounded-bl-lg">
                14 dias grátis
              </div>
            )}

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
                {!subscriptionStatus?.subscribed && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Após o período de teste
                  </p>
                )}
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

              {!subscriptionStatus?.subscribed && (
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
              )}
            </CardContent>

            <CardFooter className="px-8 pb-8 pt-4 flex flex-col gap-3">
              {subscriptionStatus?.subscribed ? (
                <Button
                  onClick={handleManageSubscription}
                  className="w-full h-14 text-lg"
                  variant="outline"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Abrindo...</>
                  ) : (
                    <><Settings className="w-5 h-5 mr-2" /> Gerenciar Assinatura</>
                  )}
                </Button>
              ) : (
                <Button
                  onClick={handleStartTrial}
                  className="w-full h-14 text-lg bg-gradient-primary hover:opacity-90 transition-opacity"
                  disabled={isLoading || isCheckingSubscription}
                >
                  {isLoading ? (
                    <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Redirecionando...</>
                  ) : (
                    <>Começar teste grátis de 14 dias</>
                  )}
                </Button>
              )}
            </CardFooter>
          </Card>

          {/* Trust Indicators */}
          <div className="mt-8 text-center space-y-4">
            <div className="flex items-center justify-center gap-6 text-sm text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>Pagamento seguro via Stripe</span>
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
              <h3 className="font-semibold text-foreground mb-2">O que acontece após os 14 dias?</h3>
              <p className="text-muted-foreground">
                Após o período de teste, você será cobrado R$199/mês automaticamente. 
                Você pode cancelar a qualquer momento antes do término do teste sem nenhum custo.
              </p>
            </div>
            <div className="bg-card rounded-lg p-6 border">
              <h3 className="font-semibold text-foreground mb-2">Posso cancelar a assinatura?</h3>
              <p className="text-muted-foreground">
                Sim! Você pode cancelar sua assinatura a qualquer momento diretamente 
                no painel de gerenciamento. Não há taxas de cancelamento.
              </p>
            </div>
            <div className="bg-card rounded-lg p-6 border">
              <h3 className="font-semibold text-foreground mb-2">Meus dados ficam seguros?</h3>
              <p className="text-muted-foreground">
                Absolutamente! Utilizamos criptografia de ponta a ponta e seguimos 
                todas as normas de proteção de dados médicos (LGPD). Pagamentos são processados pelo Stripe.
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
