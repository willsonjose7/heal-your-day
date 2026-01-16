import { Loader2, Calendar, Clock, User, CheckCircle, XCircle, AlertCircle, DoorOpen, DollarSign } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAppointments, Appointment } from "@/hooks/useAppointments";
import { useProfessionals } from "@/hooks/useProfessionals";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

interface PatientHistoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient: {
    id: string;
    name: string;
  } | null;
}

const statusConfig: Record<string, { label: string; icon: React.ElementType; className: string }> = {
  scheduled: { label: "Agendada", icon: Calendar, className: "bg-primary/10 text-primary" },
  confirmed: { label: "Confirmada", icon: CheckCircle, className: "bg-success/10 text-success" },
  completed: { label: "Realizada", icon: CheckCircle, className: "bg-success/10 text-success" },
  cancelled: { label: "Cancelada", icon: XCircle, className: "bg-destructive/10 text-destructive" },
  no_show: { label: "Não compareceu", icon: AlertCircle, className: "bg-warning/10 text-warning" },
};

export default function PatientHistoryDialog({
  open,
  onOpenChange,
  patient,
}: PatientHistoryDialogProps) {
  const { appointments, isLoading } = useAppointments();
  const { professionals } = useProfessionals();

  const patientAppointments = appointments
    .filter((apt) => apt.patient_id === patient?.id)
    .sort((a, b) => {
      const dateA = new Date(`${a.appointment_date}T${a.appointment_time}`);
      const dateB = new Date(`${b.appointment_date}T${b.appointment_time}`);
      return dateB.getTime() - dateA.getTime();
    });

  const getProfessionalName = (professionalId: string | null) => {
    if (!professionalId) return null;
    const prof = professionals.find((p) => p.id === professionalId);
    return prof ? prof.name : null;
  };

  const formatCurrency = (value: number | null | undefined) => {
    if (value === null || value === undefined) return null;
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(value);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Histórico de Atendimentos
          </DialogTitle>
          <DialogDescription>
            {patient?.name} - {patientAppointments.length} consulta(s) registrada(s)
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : patientAppointments.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Nenhum atendimento registrado para este paciente.</p>
          </div>
        ) : (
          <ScrollArea className="h-[400px] pr-4">
            <div className="space-y-4">
              {patientAppointments.map((appointment) => {
                const status = statusConfig[appointment.status] || statusConfig.scheduled;
                const StatusIcon = status.icon;
                const professionalName = getProfessionalName(appointment.professional_id);

                return (
                  <div
                    key={appointment.id}
                    className="p-4 rounded-xl bg-secondary/30 border border-border space-y-3"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="text-center min-w-[60px]">
                          <p className="text-2xl font-bold text-foreground">
                            {format(parseISO(appointment.appointment_date), "dd")}
                          </p>
                          <p className="text-sm text-muted-foreground uppercase">
                            {format(parseISO(appointment.appointment_date), "MMM", { locale: ptBR })}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {format(parseISO(appointment.appointment_date), "yyyy")}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="font-semibold text-foreground">{appointment.type}</p>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            {appointment.appointment_time.slice(0, 5)} - {appointment.duration_minutes}min
                          </div>
                          {professionalName && (
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <User className="w-4 h-4" />
                              {professionalName}
                            </div>
                          )}
                        </div>
                      </div>
                      <Badge className={status.className}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {status.label}
                      </Badge>
                    </div>

                    {(appointment.room || appointment.service_value) && (
                      <div className="flex flex-wrap items-center gap-4 text-sm pt-2 border-t border-border">
                        {appointment.room && (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <DoorOpen className="w-4 h-4" />
                            {appointment.room}
                          </div>
                        )}
                        {appointment.service_value && (
                          <div className="flex items-center gap-1 text-muted-foreground">
                            <DollarSign className="w-4 h-4" />
                            {formatCurrency(appointment.service_value)}
                          </div>
                        )}
                      </div>
                    )}

                    {appointment.notes && (
                      <p className="text-sm text-muted-foreground pt-2 border-t border-border">
                        {appointment.notes}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </ScrollArea>
        )}
      </DialogContent>
    </Dialog>
  );
}
