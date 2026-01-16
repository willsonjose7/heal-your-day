import { useState, useEffect } from "react";
import { Loader2, Calendar, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { format, addDays, getDay } from "date-fns";

interface PatientBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientId: string | null;
  onSuccess: () => void;
}

interface Professional {
  id: string;
  name: string;
  specialty: string;
  user_id: string;
  working_hours: Record<string, { start: string; end: string }> | null;
}

interface ExistingAppointment {
  id: string;
  appointment_date: string;
  appointment_time: string;
  professional_id: string;
  duration_minutes: number;
}

const appointmentTypes = [
  "Consulta",
  "Retorno",
  "Exame",
  "Procedimento",
  "Avaliação",
];

const dayNames = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

export default function PatientBookingDialog({
  open,
  onOpenChange,
  patientId,
  onSuccess,
}: PatientBookingDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [existingAppointments, setExistingAppointments] = useState<ExistingAppointment[]>([]);
  const [availabilityError, setAvailabilityError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    professional_id: "",
    appointment_date: format(addDays(new Date(), 1), "yyyy-MM-dd"),
    appointment_time: "09:00",
    type: "Consulta",
    notes: "",
  });

  useEffect(() => {
    if (open) {
      fetchProfessionals();
      fetchExistingAppointments();
      setAvailabilityError(null);
    }
  }, [open]);

  useEffect(() => {
    if (formData.professional_id && formData.appointment_date && formData.appointment_time) {
      checkAvailability();
    } else {
      setAvailabilityError(null);
    }
  }, [formData.professional_id, formData.appointment_date, formData.appointment_time]);

  const fetchProfessionals = async () => {
    const { data, error } = await supabase
      .from("professionals")
      .select("id, name, specialty, user_id, working_hours")
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Error fetching professionals:", error);
      return;
    }

    setProfessionals((data || []).map(p => ({
      ...p,
      working_hours: p.working_hours as Record<string, { start: string; end: string }> | null
    })));
  };

  const fetchExistingAppointments = async () => {
    const { data, error } = await supabase
      .from("appointments")
      .select("id, appointment_date, appointment_time, professional_id, duration_minutes")
      .in("status", ["scheduled", "confirmed"]);

    if (error) {
      console.error("Error fetching appointments:", error);
      return;
    }

    setExistingAppointments(data || []);
  };

  const checkAvailability = () => {
    const professional = professionals.find(p => p.id === formData.professional_id);
    if (!professional) {
      setAvailabilityError(null);
      return;
    }

    // Check working hours
    const selectedDate = new Date(formData.appointment_date + "T12:00:00");
    const dayOfWeek = getDay(selectedDate);
    const dayName = dayNames[dayOfWeek];
    
    if (professional.working_hours) {
      const daySchedule = professional.working_hours[dayName];
      if (!daySchedule) {
        setAvailabilityError("Este profissional não atende neste dia da semana.");
        return;
      }

      const selectedTime = formData.appointment_time;
      if (selectedTime < daySchedule.start || selectedTime >= daySchedule.end) {
        setAvailabilityError(`Horário fora do expediente (${daySchedule.start} - ${daySchedule.end}).`);
        return;
      }
    }

    // Check for conflicting appointments
    const conflictingAppointment = existingAppointments.find(apt => {
      if (apt.professional_id !== formData.professional_id) return false;
      if (apt.appointment_date !== formData.appointment_date) return false;
      
      const aptTime = apt.appointment_time.slice(0, 5);
      const selectedTime = formData.appointment_time;
      
      // Simple overlap check - same time slot
      if (aptTime === selectedTime) return true;
      
      // Check if selected time falls within existing appointment duration
      const aptStartMinutes = parseInt(aptTime.split(":")[0]) * 60 + parseInt(aptTime.split(":")[1]);
      const aptEndMinutes = aptStartMinutes + apt.duration_minutes;
      const selectedMinutes = parseInt(selectedTime.split(":")[0]) * 60 + parseInt(selectedTime.split(":")[1]);
      
      return selectedMinutes >= aptStartMinutes && selectedMinutes < aptEndMinutes;
    });

    if (conflictingAppointment) {
      setAvailabilityError("Este horário já está ocupado. Por favor, escolha outro horário.");
      return;
    }

    setAvailabilityError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (availabilityError) {
      toast({
        title: "Horário indisponível",
        description: availabilityError,
        variant: "destructive",
      });
      return;
    }

    if (!patientId) {
      toast({
        title: "Erro",
        description: "Seu perfil de paciente não foi encontrado. Entre em contato com a clínica.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      const professional = professionals.find(p => p.id === formData.professional_id);
      if (!professional) throw new Error("Profissional não encontrado");

      const { error } = await supabase.from("appointments").insert({
        user_id: professional.user_id,
        patient_id: patientId,
        professional_id: formData.professional_id,
        appointment_date: formData.appointment_date,
        appointment_time: formData.appointment_time,
        type: formData.type,
        notes: formData.notes,
        status: "scheduled",
        duration_minutes: 30,
      });

      if (error) throw error;

      toast({
        title: "Consulta agendada!",
        description: "Sua consulta foi agendada com sucesso.",
      });
      onOpenChange(false);
      onSuccess();
    } catch (error: any) {
      toast({
        title: "Erro ao agendar",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            Agendar Consulta
          </DialogTitle>
          <DialogDescription>
            Escolha o profissional, data e horário para sua consulta
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="professional">Profissional *</Label>
            <Select
              value={formData.professional_id}
              onValueChange={(value) => setFormData({ ...formData, professional_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione um profissional" />
              </SelectTrigger>
              <SelectContent>
                {professionals.map((prof) => (
                  <SelectItem key={prof.id} value={prof.id}>
                    {prof.name} - {prof.specialty}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Tipo de Atendimento *</Label>
            <Select
              value={formData.type}
              onValueChange={(value) => setFormData({ ...formData, type: value })}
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

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">Data *</Label>
              <Input
                id="date"
                type="date"
                value={formData.appointment_date}
                min={format(addDays(new Date(), 1), "yyyy-MM-dd")}
                onChange={(e) => setFormData({ ...formData, appointment_date: e.target.value })}
                required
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
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Observações</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Descreva o motivo da consulta ou informações relevantes..."
              rows={3}
            />
          </div>

          {availabilityError && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{availabilityError}</AlertDescription>
            </Alert>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading || !formData.professional_id || !!availabilityError}>
              {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Agendar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
