import { useState, useEffect } from "react";
import { Loader2, Calendar } from "lucide-react";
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
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { format, addDays } from "date-fns";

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
}

const appointmentTypes = [
  "Consulta",
  "Retorno",
  "Exame",
  "Procedimento",
  "Avaliação",
];

export default function PatientBookingDialog({
  open,
  onOpenChange,
  patientId,
  onSuccess,
}: PatientBookingDialogProps) {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [professionals, setProfessionals] = useState<Professionals[]>([]);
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
    }
  }, [open]);

  const fetchProfessionals = async () => {
    const { data, error } = await supabase
      .from("professionals")
      .select("id, name, specialty")
      .eq("is_active", true)
      .order("name");

    if (error) {
      console.error("Error fetching professionals:", error);
      return;
    }

    setProfessionals(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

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
      // Get the professional's user_id (clinic staff who owns this professional)
      const professional = professionals.find(p => p.id === formData.professional_id);
      if (!professional) throw new Error("Profissional não encontrado");

      const { data: profData } = await supabase
        .from("professionals")
        .select("user_id")
        .eq("id", formData.professional_id)
        .single();

      if (!profData) throw new Error("Profissional não encontrado");

      const { error } = await supabase.from("appointments").insert({
        user_id: profData.user_id,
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

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading || !formData.professional_id}>
              {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Agendar
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
