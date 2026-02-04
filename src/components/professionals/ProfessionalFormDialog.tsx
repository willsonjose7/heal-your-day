import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Professional, ProfessionalInsert } from "@/hooks/useProfessionals";
import { formatPhone, cleanPhone } from "@/lib/inputMasks";
import { formatCRM } from "@/lib/inputMasks";

interface ProfessionalFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  professional?: Professional | null;
  onSubmit: (data: ProfessionalInsert) => Promise<void>;
  isLoading?: boolean;
}

const defaultWorkingHours = {
  monday: { start: "08:00", end: "18:00" },
  tuesday: { start: "08:00", end: "18:00" },
  wednesday: { start: "08:00", end: "18:00" },
  thursday: { start: "08:00", end: "18:00" },
  friday: { start: "08:00", end: "18:00" },
};

const daysOfWeek = [
  { key: "monday", label: "Segunda" },
  { key: "tuesday", label: "Terça" },
  { key: "wednesday", label: "Quarta" },
  { key: "thursday", label: "Quinta" },
  { key: "friday", label: "Sexta" },
  { key: "saturday", label: "Sábado" },
  { key: "sunday", label: "Domingo" },
];

export default function ProfessionalFormDialog({
  open,
  onOpenChange,
  professional,
  onSubmit,
  isLoading,
}: ProfessionalFormDialogProps) {
  const [formData, setFormData] = useState<ProfessionalInsert>({
    name: "",
    specialty: "",
    crm: null,
    email: null,
    phone: null,
    avatar_url: null,
    is_active: true,
    working_hours: defaultWorkingHours,
  });

  useEffect(() => {
    if (professional) {
      setFormData({
        name: professional.name,
        specialty: professional.specialty,
        crm: professional.crm,
        email: professional.email,
        phone: professional.phone ? formatPhone(professional.phone) : null,
        avatar_url: professional.avatar_url,
        is_active: professional.is_active,
        working_hours: professional.working_hours || defaultWorkingHours,
      });
    } else {
      setFormData({
        name: "",
        specialty: "",
        crm: null,
        email: null,
        phone: null,
        avatar_url: null,
        is_active: true,
        working_hours: defaultWorkingHours,
      });
    }
  }, [professional, open]);

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhone(value);
    setFormData({ ...formData, phone: formatted || null });
  };

  const handleCRMChange = (value: string) => {
    const formatted = formatCRM(value);
    setFormData({ ...formData, crm: formatted || null });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // Clean phone before submitting
    const dataToSubmit = {
      ...formData,
      phone: formData.phone ? cleanPhone(formData.phone) : null,
    };
    await onSubmit(dataToSubmit);
  };

  const updateWorkingHours = (day: string, field: "start" | "end", value: string) => {
    setFormData((prev) => ({
      ...prev,
      working_hours: {
        ...prev.working_hours,
        [day]: {
          ...(prev.working_hours?.[day] || { start: "", end: "" }),
          [field]: value,
        },
      },
    }));
  };

  const toggleDay = (day: string, enabled: boolean) => {
    if (enabled) {
      setFormData((prev) => ({
        ...prev,
        working_hours: {
          ...prev.working_hours,
          [day]: { start: "08:00", end: "18:00" },
        },
      }));
    } else {
      const { [day]: _, ...rest } = formData.working_hours || {};
      setFormData((prev) => ({
        ...prev,
        working_hours: rest,
      }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {professional ? "Editar Profissional" : "Novo Profissional"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nome *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="specialty">Especialidade *</Label>
              <Input
                id="specialty"
                value={formData.specialty}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="crm">CRM</Label>
              <Input
                id="crm"
                value={formData.crm || ""}
                onChange={(e) => handleCRMChange(e.target.value)}
                placeholder="CRM/UF 123456"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email || ""}
                onChange={(e) => setFormData({ ...formData, email: e.target.value || null })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                value={formData.phone || ""}
                onChange={(e) => handlePhoneChange(e.target.value)}
                placeholder="(00) 00000-0000"
                maxLength={15}
              />
            </div>
            <div className="flex items-center gap-4 pt-6">
              <Switch
                id="is_active"
                checked={formData.is_active}
                onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
              />
              <Label htmlFor="is_active">Ativo</Label>
            </div>
          </div>

          <div className="space-y-4">
            <Label className="text-base font-semibold">Horários de Trabalho</Label>
            <div className="space-y-3">
              {daysOfWeek.map(({ key, label }) => {
                const isEnabled = !!formData.working_hours?.[key];
                const hours = formData.working_hours?.[key];
                
                return (
                  <div key={key} className="flex items-center gap-4">
                    <div className="w-24 flex items-center gap-2">
                      <Switch
                        checked={isEnabled}
                        onCheckedChange={(checked) => toggleDay(key, checked)}
                      />
                      <span className="text-sm font-medium">{label}</span>
                    </div>
                    {isEnabled && (
                      <>
                        <Input
                          type="time"
                          value={hours?.start || "08:00"}
                          onChange={(e) => updateWorkingHours(key, "start", e.target.value)}
                          className="w-32"
                        />
                        <span className="text-muted-foreground">até</span>
                        <Input
                          type="time"
                          value={hours?.end || "18:00"}
                          onChange={(e) => updateWorkingHours(key, "end", e.target.value)}
                          className="w-32"
                        />
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {professional ? "Atualizar" : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
