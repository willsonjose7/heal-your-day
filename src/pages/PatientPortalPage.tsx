import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Calendar, Clock, User, LogOut, Loader2, Plus, FileText, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { usePatientAppointments } from "@/hooks/usePatientPortal";
import { format, parseISO, isFuture, isPast } from "date-fns";
import { ptBR } from "date-fns/locale";
import PatientBookingDialog from "@/components/patient-portal/PatientBookingDialog";

const statusConfig: Record<string, { label: string; icon: any; className: string }> = {
  scheduled: { label: "Agendado", icon: AlertCircle, className: "bg-blue-100 text-blue-800" },
  confirmed: { label: "Confirmado", icon: CheckCircle, className: "bg-green-100 text-green-800" },
  completed: { label: "Realizado", icon: CheckCircle, className: "bg-gray-100 text-gray-800" },
  cancelled: { label: "Cancelado", icon: XCircle, className: "bg-red-100 text-red-800" },
  no_show: { label: "Não compareceu", icon: XCircle, className: "bg-orange-100 text-orange-800" },
};

export default function PatientPortalPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [patientUser, setPatientUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isBookingOpen, setIsBookingOpen] = useState(false);

  const { data: appointments, isLoading: appointmentsLoading, refetch } = usePatientAppointments(patientUser?.patient_id);

  useEffect(() => {
    checkPatientUser();
  }, []);

  const checkPatientUser = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        navigate("/portal/auth");
        return;
      }

      const { data: patientData, error } = await supabase
        .from("patient_users")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle();

      if (error || !patientData) {
        await supabase.auth.signOut();
        navigate("/portal/auth");
        return;
      }

      setPatientUser(patientData);
    } catch (error) {
      console.error("Error checking patient user:", error);
      navigate("/portal/auth");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Logout realizado",
      description: "Você saiu da sua conta.",
    });
    navigate("/portal/auth");
  };

  const upcomingAppointments = appointments?.filter(apt => 
    isFuture(parseISO(apt.appointment_date)) && apt.status !== "cancelled"
  ) || [];

  const pastAppointments = appointments?.filter(apt => 
    isPast(parseISO(apt.appointment_date)) || apt.status === "completed"
  ) || [];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 via-background to-secondary/5">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">Portal do Paciente</h1>
              <p className="text-sm text-muted-foreground">Olá, {patientUser?.name}</p>
            </div>
          </div>
          <Button variant="ghost" onClick={handleLogout} className="gap-2">
            <LogOut className="w-4 h-4" />
            Sair
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="grid gap-6">
          {/* Quick Actions */}
          <div className="flex flex-wrap gap-4">
            <Button onClick={() => setIsBookingOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              Nova Consulta
            </Button>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Próximas Consultas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{upcomingAppointments.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Consultas Realizadas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{pastAppointments.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  Total de Consultas
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{appointments?.length || 0}</div>
              </CardContent>
            </Card>
          </div>

          {/* Appointments Tabs */}
          <Card>
            <CardHeader>
              <CardTitle>Minhas Consultas</CardTitle>
              <CardDescription>Acompanhe suas consultas agendadas e histórico</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="upcoming">
                <TabsList>
                  <TabsTrigger value="upcoming">Próximas</TabsTrigger>
                  <TabsTrigger value="history">Histórico</TabsTrigger>
                </TabsList>

                <TabsContent value="upcoming" className="mt-4">
                  {appointmentsLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : upcomingAppointments.length === 0 ? (
                    <div className="text-center py-8">
                      <Calendar className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">Nenhuma consulta agendada</p>
                      <Button className="mt-4" onClick={() => setIsBookingOpen(true)}>
                        Agendar Consulta
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {upcomingAppointments.map((apt) => (
                        <AppointmentCard key={apt.id} appointment={apt} />
                      ))}
                    </div>
                  )}
                </TabsContent>

                <TabsContent value="history" className="mt-4">
                  {appointmentsLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : pastAppointments.length === 0 ? (
                    <div className="text-center py-8">
                      <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">Nenhum histórico de consultas</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {pastAppointments.map((apt) => (
                        <AppointmentCard key={apt.id} appointment={apt} />
                      ))}
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </main>

      <PatientBookingDialog
        open={isBookingOpen}
        onOpenChange={setIsBookingOpen}
        patientId={patientUser?.patient_id}
        onSuccess={() => refetch()}
      />
    </div>
  );
}

function AppointmentCard({ appointment }: { appointment: any }) {
  const status = statusConfig[appointment.status] || statusConfig.scheduled;
  const StatusIcon = status.icon;

  return (
    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
          <Calendar className="w-6 h-6 text-primary" />
        </div>
        <div>
          <p className="font-medium">
            {format(parseISO(appointment.appointment_date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
          </p>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="w-3 h-3" />
            {appointment.appointment_time.slice(0, 5)}
            <span className="mx-1">•</span>
            {appointment.type}
          </div>
          {appointment.professionals && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
              <User className="w-3 h-3" />
              {appointment.professionals.name} - {appointment.professionals.specialty}
            </div>
          )}
        </div>
      </div>
      <Badge className={status.className}>
        <StatusIcon className="w-3 h-3 mr-1" />
        {status.label}
      </Badge>
    </div>
  );
}
