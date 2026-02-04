import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Patient } from "@/hooks/usePatients";
import { useHealthPlans } from "@/hooks/useHealthPlans";
import { Loader2, AlertCircle } from "lucide-react";
import { formatCPF, validateCPF, cleanCPF } from "@/lib/cpfValidator";
import { formatPhone, cleanPhone } from "@/lib/inputMasks";

interface PatientFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: Patient | null;
  onSubmit: (data: Omit<Patient, "id" | "user_id" | "created_at" | "updated_at">) => Promise<void>;
  isLoading?: boolean;
}

interface PatientFormData {
  name: string;
  email: string | null;
  phone: string | null;
  birth_date: string | null;
  cpf: string | null;
  address: string | null;
  notes: string | null;
  health_plan_id: string | null;
}

const PatientFormDialog = ({
  open,
  onOpenChange,
  patient,
  onSubmit,
  isLoading,
}: PatientFormDialogProps) => {
  const { healthPlans } = useHealthPlans();
  const [formData, setFormData] = useState<PatientFormData>({
    name: "",
    email: null,
    phone: null,
    birth_date: null,
    cpf: null,
    address: null,
    notes: null,
    health_plan_id: null,
  });
  const [cpfError, setCpfError] = useState<string | null>(null);

  useEffect(() => {
    if (patient) {
      setFormData({
        name: patient.name,
        email: patient.email,
        phone: patient.phone ? formatPhone(patient.phone) : null,
        birth_date: patient.birth_date,
        cpf: patient.cpf ? formatCPF(patient.cpf) : null,
        address: patient.address,
        notes: patient.notes,
        health_plan_id: patient.health_plan_id || null,
      });
    } else {
      setFormData({
        name: "",
        email: null,
        phone: null,
        birth_date: null,
        cpf: null,
        address: null,
        notes: null,
        health_plan_id: null,
      });
    }
    setCpfError(null);
  }, [patient, open]);

  const handlePhoneChange = (value: string) => {
    const formatted = formatPhone(value);
    setFormData({ ...formData, phone: formatted || null });
  };

  const handleCPFChange = (value: string) => {
    const formatted = formatCPF(value);
    setFormData({ ...formData, cpf: formatted || null });
    
    const cleaned = cleanCPF(value);
    if (cleaned.length === 11) {
      if (!validateCPF(cleaned)) {
        setCpfError("CPF inválido");
      } else {
        setCpfError(null);
      }
    } else if (cleaned.length > 0) {
      setCpfError(null);
    } else {
      setCpfError(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate CPF if provided
    if (formData.cpf) {
      const cleaned = cleanCPF(formData.cpf);
      if (cleaned.length > 0 && !validateCPF(cleaned)) {
        setCpfError("CPF inválido. Por favor, verifique o número.");
        return;
      }
    }
    
    // Submit with cleaned CPF and phone
    const dataToSubmit = {
      ...formData,
      cpf: formData.cpf ? cleanCPF(formData.cpf) : null,
      phone: formData.phone ? cleanPhone(formData.phone) : null,
    };
    
    await onSubmit(dataToSubmit);
    onOpenChange(false);
  };

  const activeHealthPlans = healthPlans.filter(hp => hp.is_active);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {patient ? "Editar Paciente" : "Novo Paciente"}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="col-span-1 sm:col-span-2 space-y-2">
              <Label htmlFor="name">Nome completo *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email ?? ""}
                onChange={(e) => setFormData({ ...formData, email: e.target.value || null })}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Telefone</Label>
              <Input
                id="phone"
                value={formData.phone ?? ""}
                onChange={(e) => handlePhoneChange(e.target.value)}
                disabled={isLoading}
                placeholder="(00) 00000-0000"
                maxLength={15}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="birth_date">Data de nascimento</Label>
              <Input
                id="birth_date"
                type="date"
                value={formData.birth_date ?? ""}
                onChange={(e) => setFormData({ ...formData, birth_date: e.target.value || null })}
                disabled={isLoading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cpf">CPF</Label>
              <Input
                id="cpf"
                value={formData.cpf ?? ""}
                onChange={(e) => handleCPFChange(e.target.value)}
                disabled={isLoading}
                placeholder="000.000.000-00"
                maxLength={14}
                className={cpfError ? "border-destructive" : ""}
              />
              {cpfError && (
                <Alert variant="destructive" className="py-2">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{cpfError}</AlertDescription>
                </Alert>
              )}
            </div>

            <div className="col-span-1 sm:col-span-2 space-y-2">
              <Label htmlFor="health_plan">Convênio</Label>
              <Select
                value={formData.health_plan_id || "none"}
                onValueChange={(value) => setFormData({ ...formData, health_plan_id: value === "none" ? null : value })}
                disabled={isLoading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um convênio (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Particular / Sem convênio</SelectItem>
                  {activeHealthPlans.map((plan) => (
                    <SelectItem key={plan.id} value={plan.id}>
                      {plan.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="col-span-1 sm:col-span-2 space-y-2">
              <Label htmlFor="address">Endereço</Label>
              <Input
                id="address"
                value={formData.address ?? ""}
                onChange={(e) => setFormData({ ...formData, address: e.target.value || null })}
                disabled={isLoading}
              />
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
            <Button type="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Salvando...
                </>
              ) : patient ? (
                "Atualizar"
              ) : (
                "Cadastrar"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default PatientFormDialog;
