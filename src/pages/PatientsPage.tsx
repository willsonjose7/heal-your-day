import { useState } from "react";
import { Search, Plus, Phone, Mail, Calendar, MoreHorizontal, User, Pencil, Trash2, Loader2, Shield, History } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { usePatients, Patient, PatientInsert } from "@/hooks/usePatients";
import { useAppointments } from "@/hooks/useAppointments";
import PatientFormDialog from "@/components/patients/PatientFormDialog";
import PatientHistoryDialog from "@/components/patients/PatientHistoryDialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { format, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";

const avatarColors = [
  "bg-primary",
  "bg-success",
  "bg-warning",
  "bg-accent",
  "bg-destructive",
];

const getInitials = (name: string) => {
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
};

export default function PatientsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [deletePatient, setDeletePatient] = useState<Patient | null>(null);
  const [historyPatient, setHistoryPatient] = useState<{ id: string; name: string } | null>(null);
  
  const { patients, isLoading, createPatient, updatePatient, deletePatient: deletePatientMutation } = usePatients();
  const { appointments } = useAppointments();

  const filteredPatients = patients.filter((patient) =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone?.includes(searchTerm)
  );

  const handleSubmit = async (data: PatientInsert) => {
    if (editingPatient) {
      await updatePatient.mutateAsync({ id: editingPatient.id, ...data });
    } else {
      await createPatient.mutateAsync(data);
    }
    setEditingPatient(null);
  };

  const handleEdit = (patient: Patient) => {
    setEditingPatient(patient);
    setIsFormOpen(true);
  };

  const handleDelete = async () => {
    if (deletePatient) {
      await deletePatientMutation.mutateAsync(deletePatient.id);
      setDeletePatient(null);
    }
  };

  const thisMonthAppointments = appointments.filter((apt) => {
    const aptDate = parseISO(apt.appointment_date);
    const now = new Date();
    return aptDate.getMonth() === now.getMonth() && aptDate.getFullYear() === now.getFullYear();
  });

  const thisMonthPatients = patients.filter((patient) => {
    const createdDate = parseISO(patient.created_at);
    const now = new Date();
    return createdDate.getMonth() === now.getMonth() && createdDate.getFullYear() === now.getFullYear();
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Pacientes</h1>
            <p className="text-muted-foreground">Gerencie o cadastro de pacientes</p>
          </div>
          <Button variant="hero" onClick={() => { setEditingPatient(null); setIsFormOpen(true); }}>
            <Plus className="w-4 h-4 mr-2" />
            Novo Paciente
          </Button>
        </div>

        {/* Search and Filters */}
        <Card className="border border-border">
          <CardContent className="p-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome, email ou telefone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="border border-border">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-primary/10">
                <User className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{patients.length}</p>
                <p className="text-sm text-muted-foreground">Total de pacientes</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-success/10">
                <Calendar className="w-5 h-5 text-success" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{thisMonthAppointments.length}</p>
                <p className="text-sm text-muted-foreground">Consultas este mês</p>
              </div>
            </CardContent>
          </Card>
          <Card className="border border-border">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="p-3 rounded-xl bg-accent">
                <User className="w-5 h-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-2xl font-bold text-foreground">{thisMonthPatients.length}</p>
                <p className="text-sm text-muted-foreground">Novos este mês</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Patients List */}
        <Card className="border border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold">
              Lista de Pacientes ({filteredPatients.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {filteredPatients.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                {patients.length === 0 ? (
                  <>
                    <User className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Nenhum paciente cadastrado ainda.</p>
                    <p className="text-sm">Clique em "Novo Paciente" para começar.</p>
                  </>
                ) : (
                  <p>Nenhum paciente encontrado com esses critérios.</p>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPatients.map((patient, index) => (
                  <div 
                    key={patient.id}
                    className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30 hover:bg-secondary/60 transition-colors"
                  >
                    {/* Avatar */}
                    <div className={`w-12 h-12 rounded-full ${avatarColors[index % avatarColors.length]} flex items-center justify-center text-primary-foreground font-semibold flex-shrink-0`}>
                      {getInitials(patient.name)}
                    </div>
                    
                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-semibold text-foreground truncate">{patient.name}</p>
                        {patient.health_plan && (
                          <Badge variant="secondary" className="flex items-center gap-1 text-xs">
                            <Shield className="w-3 h-3" />
                            {patient.health_plan.name}
                          </Badge>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-muted-foreground">
                        {patient.email && (
                          <span className="flex items-center gap-1">
                            <Mail className="w-3.5 h-3.5" />
                            <span className="truncate max-w-[150px] sm:max-w-none">{patient.email}</span>
                          </span>
                        )}
                        {patient.phone && (
                          <span className="flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5" />
                            {patient.phone}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="hidden md:flex items-center gap-6 text-sm">
                      <div className="text-center">
                        <p className="font-semibold text-foreground">
                          {appointments.filter(a => a.patient_id === patient.id).length}
                        </p>
                        <p className="text-muted-foreground">Consultas</p>
                      </div>
                      {patient.birth_date && (
                        <div className="text-center">
                          <p className="font-semibold text-foreground">
                            {format(parseISO(patient.birth_date), "dd/MM/yyyy")}
                          </p>
                          <p className="text-muted-foreground">Nascimento</p>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="w-5 h-5" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => setHistoryPatient({ id: patient.id, name: patient.name })}>
                          <History className="w-4 h-4 mr-2" />
                          Histórico
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleEdit(patient)}>
                          <Pencil className="w-4 h-4 mr-2" />
                          Editar
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => setDeletePatient(patient)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Trash2 className="w-4 h-4 mr-2" />
                          Excluir
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <PatientFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        patient={editingPatient}
        onSubmit={handleSubmit}
        isLoading={createPatient.isPending || updatePatient.isPending}
      />

      <AlertDialog open={!!deletePatient} onOpenChange={() => setDeletePatient(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o paciente "{deletePatient?.name}"? 
              Esta ação não pode ser desfeita e todas as consultas associadas serão removidas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <PatientHistoryDialog
        open={!!historyPatient}
        onOpenChange={() => setHistoryPatient(null)}
        patient={historyPatient}
      />
    </DashboardLayout>
  );
}
