import { useState } from "react";
import { Bell, Plus, Trash2, Edit, CheckCircle2, Clock, Loader2 } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useReminders } from "@/hooks/useReminders";
import { usePatients } from "@/hooks/usePatients";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const reminderTypes = [
  { value: "general", label: "Geral" },
  { value: "appointment", label: "Consulta" },
  { value: "follow_up", label: "Retorno" },
  { value: "payment", label: "Pagamento" },
];

const statusConfig = {
  pending: { label: "Pendente", icon: Clock, className: "text-warning bg-warning/10" },
  completed: { label: "Concluído", icon: CheckCircle2, className: "text-success bg-success/10" },
};

export default function RemindersPage() {
  const { reminders, isLoading, createReminder, updateReminder, deleteReminder } = useReminders();
  const { patients } = usePatients();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    reminder_date: format(new Date(), "yyyy-MM-dd"),
    reminder_time: "",
    type: "general",
    patient_id: "",
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      reminder_date: format(new Date(), "yyyy-MM-dd"),
      reminder_time: "",
      type: "general",
      patient_id: "",
    });
    setEditingReminder(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = {
      ...formData,
      patient_id: formData.patient_id || null,
      appointment_id: null,
      reminder_time: formData.reminder_time || null,
      status: "pending",
    };

    if (editingReminder) {
      await updateReminder.mutateAsync({ id: editingReminder, ...data });
    } else {
      await createReminder.mutateAsync(data);
    }
    setIsDialogOpen(false);
    resetForm();
  };

  const handleEdit = (reminder: typeof reminders[0]) => {
    setFormData({
      title: reminder.title,
      description: reminder.description || "",
      reminder_date: reminder.reminder_date,
      reminder_time: reminder.reminder_time || "",
      type: reminder.type,
      patient_id: reminder.patient_id || "",
    });
    setEditingReminder(reminder.id);
    setIsDialogOpen(true);
  };

  const handleToggleStatus = async (reminder: typeof reminders[0]) => {
    const newStatus = reminder.status === "pending" ? "completed" : "pending";
    await updateReminder.mutateAsync({ id: reminder.id, status: newStatus });
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Lembretes</h1>
            <p className="text-muted-foreground">Gerencie seus lembretes e tarefas</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button variant="hero">
                <Plus className="w-4 h-4 mr-2" />
                Novo Lembrete
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingReminder ? "Editar Lembrete" : "Novo Lembrete"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Título *</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Descrição</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="reminder_date">Data *</Label>
                    <Input
                      id="reminder_date"
                      type="date"
                      value={formData.reminder_date}
                      onChange={(e) => setFormData({ ...formData, reminder_date: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="reminder_time">Hora</Label>
                    <Input
                      id="reminder_time"
                      type="time"
                      value={formData.reminder_time}
                      onChange={(e) => setFormData({ ...formData, reminder_time: e.target.value })}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="type">Tipo</Label>
                    <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {reminderTypes.map((type) => (
                          <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="patient_id">Paciente</Label>
                    <Select value={formData.patient_id} onValueChange={(value) => setFormData({ ...formData, patient_id: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar..." />
                      </SelectTrigger>
                      <SelectContent>
                        {patients.map((patient) => (
                          <SelectItem key={patient.id} value={patient.id}>{patient.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); resetForm(); }}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={createReminder.isPending || updateReminder.isPending}>
                    {editingReminder ? "Salvar" : "Criar"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4">
          {reminders.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <Bell className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Nenhum lembrete cadastrado.</p>
              </CardContent>
            </Card>
          ) : (
            reminders.map((reminder) => {
              const status = statusConfig[reminder.status as keyof typeof statusConfig] || statusConfig.pending;
              const StatusIcon = status.icon;
              const typeLabel = reminderTypes.find(t => t.value === reminder.type)?.label || "Geral";

              return (
                <Card key={reminder.id} className="border border-border hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => handleToggleStatus(reminder)}
                          className={`mt-1 p-1.5 rounded-full transition-colors ${status.className}`}
                        >
                          <StatusIcon className="w-4 h-4" />
                        </button>
                        <div className="flex-1">
                          <h3 className={`font-semibold ${reminder.status === "completed" ? "line-through text-muted-foreground" : "text-foreground"}`}>
                            {reminder.title}
                          </h3>
                          {reminder.description && (
                            <p className="text-sm text-muted-foreground mt-1">{reminder.description}</p>
                          )}
                          <div className="flex flex-wrap items-center gap-2 mt-2 text-xs text-muted-foreground">
                            <span>{format(new Date(reminder.reminder_date), "dd/MM/yyyy", { locale: ptBR })}</span>
                            {reminder.reminder_time && <span>às {reminder.reminder_time.slice(0, 5)}</span>}
                            <span className="px-2 py-0.5 bg-secondary rounded-full">{typeLabel}</span>
                            {reminder.patient?.name && (
                              <span className="px-2 py-0.5 bg-primary/10 text-primary rounded-full">
                                {reminder.patient.name}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(reminder)}>
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteReminder.mutate(reminder.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
