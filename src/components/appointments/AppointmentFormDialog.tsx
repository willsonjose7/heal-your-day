import { useState, useEffect, useMemo } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Appointment, AppointmentInsert } from "@/hooks/useAppointments";
import { Patient } from "@/hooks/usePatients";
import { Professional } from "@/hooks/useProfessionals";
import { Loader2, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface AppointmentFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment?: Appointment | null;
  patients: Patient[];
  professionals: Professional[];
  onSubmit: (data: AppointmentInsert) => Promise<void>;
  defaultDate?: string;
  defaultTime?: string;
  isLoading?: boolean;
}

const appointmentTypes = [
  "Consulta",
  "Retorno",
  "Exame",
  "Procedimento",
  "Avaliação",
];

const appointmentStatuses = [
  { value: "scheduled", label: "Agendado" },
  { value: "confirmed", label: "Confirmado" },
  { value: "completed", label: "Realizado" },
  { value: "cancelled", label: "Cancelado" },
];

const dayOfWeekMap: Record<number, string> = {
  0: "sunday",
  1: "monday",
  2: "tuesday",
  3: "wednesday",
  4: "thursday",
  5: "friday",
  6: "saturday",
};

interface DaySchedule {
  start?: string;
  end?: string;
}

interface WorkingHoursMap {
  [key: string]: DaySchedule | undefined;
}

const AppointmentFormDialog = ({
  open,
  onOpenChange,
  appointment,
  patients,
  professionals,
  onSubmit,
  defaultDate,
  defaultTime,
  isLoading,
}: AppointmentFormDialogProps) => {
  const [formData, setFormData] = useState<AppointmentInsert & { professional_id?: string | null }>({
    patient_id: "",
    appointment_date: "",
    appointment_time: "",
    duration_minutes: 30,
    type: "Consulta",
    status: "scheduled",
    notes: null,
    professional_id: null,
  });

  const [availabilityError, setAvailabilityError] = useState<string | null>(null);

  useEffect(() => {
    if (appointment) {
      setFormData({
        patient_id: appointment.patient_id,
        appointment_date: appointment.appointment_date,
        appointment_time: appointment.appointment_time,
        duration_minutes: appointment.duration_minutes,
        type: appointment.type,
        status: appointment.status,
        notes: appointment.notes,
        professional_id: appointment.professional_id || null,
      });
    } else {
      setFormData({
        patient_id: "",
        appointment_date: defaultDate || "",
        appointment_time: defaultTime || "",
        duration_minutes: 30,
        type: "Consulta",
        status: "scheduled",
        notes: null,
        professional_id: null,
      });
    }
    setAvailabilityError(null);
  }, [appointment, open, defaultDate, defaultTime]);

  // Check professional availability
  const checkAvailability = useMemo(() => {
    if (!formData.professional_id || !formData.appointment_date || !formData.appointment_time) {
      return { available: true, message: null };
    }

    const professional = professionals.find(p => p.id === formData.professional_id);
    if (!professional || !professional.working_hours) {
      return { available: true, message: null };
    }

    const selectedDate = new Date(formData.appointment_date + "T12:00:00");
    const dayOfWeek = selectedDate.getDay();
    const dayName = dayOfWeekMap[dayOfWeek];

    const workingHours = professional.working_hours as unknown as WorkingHoursMap;
    const daySchedule = workingHours[dayName];

    if (!daySchedule || !daySchedule.start || !daySchedule.end) {
      return {
        available: false,
        message: `${professional.name} não atende neste dia da semana.`
      };
    }

    const appointmentTime = formData.appointment_time;
    const startTime = daySchedule.start;
    const endTime = daySchedule.end;

    if (appointmentTime < startTime || appointmentTime >= endTime) {
      return {
        available: false,
        message: `${professional.name} atende das ${startTime} às ${endTime} neste dia.`
      };
    }

    return { available: true, message: null };
  }, [formData.professional_id, formData.appointment_date, formData.appointment_time, professionals]);

  useEffect(() => {
    setAvailabilityError(checkAvailability.message);
  }, [checkAvailability]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkAvailability.available) {
      return;
    }
    await onSubmit(formData);
    onOpenChange(false);
  };

  const activeProfessionals = professionals.filter(p => p.is_active);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {appointment ? "Editar Consulta" : "Nova Consulta"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="col-span-1 sm:col-span-2 space-y-2">
              <Label htmlFor="patient">Paciente *</Label>
              <Select
                value={formData.patient_id}
                onValueChange={(value) => setFormData({ ...formData, patient_id: value })}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um paciente" />
                </SelectTrigger>
                <SelectContent>
                  {patients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.id}>
                      {patient.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="col-span-1 sm:col-span-2 space-y-2">
              <Label htmlFor="professional">Profissional</Label>
              <Select
                value={formData.professional_id || "none"}
                onValueChange={(value) => setFormData({ ...formData, professional_id: value === "none" ? null : value })}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um profissional (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Nenhum profissional</SelectItem>
                  {activeProfessionals.map((professional) => (
                    <SelectItem key={professional.id} value={professional.id}>
                      {professional.name} - {professional.specialty}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {availabilityError && (
              <div className="col-span-1 sm:col-span-2">
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{availabilityError}</AlertDescription>
                </Alert>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="date">Data *</Label>
              <Input
                id="date"
                type="date"
                value={formData.appointment_date}
                onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="time">Horário *</Label>
              <Input
                id="time"
                type="time"
                value={formData.appointment_time}
                onChange={(e) => setFormData({ ...formData, appointment_time: e.target.value })}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="type">Tipo *</Label>
              <Select
                value={formData.type}
                onValueChange={(value) => setFormData({ ...formData, type: value })}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {appointmentTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duração (min)</Label>
              <Input
                id="duration"
                type="number"
                min={15}
                step={15}
                value={formData.duration_minutes}
                onChange={(e) => setFormData({ ...formData, duration_minutes: parseInt(e.target.value) })}
                disabled={isLoading}
              />
            </div>

            <div className="col-span-1 sm:col-span-2 space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={formData.status}
                onValueChange={(value) => setFormData({ ...formData, status: value })}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {appointmentStatuses.map((status) => (
                    <SelectItem key={status.value} value={status.value}>
                      {status.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="col-span-1 sm:col-span-2 space-y-2">
              <Label htmlFor="notes">Observações</Label>
              <Textarea
                id="notes"
                value={formData.notes ?? ""}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value || null })}
                disabled={isLoading}
                rows={3}
              />
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={isLoading || !formData.patient_id || !checkAvailability.available}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : appointment ? (
                "Atualizar"
              ) : (
                "Agendar"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AppointmentFormDialog;
