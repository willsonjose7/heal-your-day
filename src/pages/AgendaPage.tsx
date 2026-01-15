import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Clock, Loader2, Pencil, Trash2, User, Filter, DoorOpen, DollarSign } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useAppointments, Appointment, AppointmentInsert } from "@/hooks/useAppointments";
import { usePatients } from "@/hooks/usePatients";
import { useProfessionals } from "@/hooks/useProfessionals";
import { useFinancialTransactions } from "@/hooks/useFinancialTransactions";
import AppointmentFormDialog from "@/components/appointments/AppointmentFormDialog";
import { format, parseISO, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const daysOfWeek = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const months = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

const timeSlots = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30"
];

const statusColors: Record<string, string> = {
  scheduled: "bg-primary",
  confirmed: "bg-success",
  completed: "bg-muted-foreground",
  cancelled: "bg-destructive",
};

const statusLabels: Record<string, string> = {
  scheduled: "Agendado",
  confirmed: "Confirmado",
  completed: "Realizado",
  cancelled: "Cancelado",
};

export default function AgendaPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [deleteAppointment, setDeleteAppointment] = useState<Appointment | null>(null);
  const [prefillTime, setPrefillTime] = useState<string | null>(null);
  const [filterProfessional, setFilterProfessional] = useState<string>("all");

  const { appointments, isLoading, createAppointment, updateAppointment, deleteAppointment: deleteAppointmentMutation } = useAppointments();
  const { patients } = usePatients();
  const { professionals } = useProfessionals();
  const { createTransaction } = useFinancialTransactions();

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDay = firstDay.getDay();
    
    const days = [];
    for (let i = 0; i < startingDay; i++) {
      days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    return days;
  };

  const navigateMonth = (direction: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + direction, 1));
  };

  const isToday = (day: number) => {
    const today = new Date();
    return day === today.getDate() && 
           currentDate.getMonth() === today.getMonth() && 
           currentDate.getFullYear() === today.getFullYear();
  };

  const isSelected = (day: number) => {
    return day === selectedDate.getDate() && 
           currentDate.getMonth() === selectedDate.getMonth() && 
           currentDate.getFullYear() === selectedDate.getFullYear();
  };

  const hasAppointments = (day: number) => {
    const checkDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return appointments.some(apt => isSameDay(parseISO(apt.appointment_date), checkDate));
  };

  const filteredAppointments = appointments.filter((apt) => {
    if (filterProfessional !== "all" && apt.professional_id !== filterProfessional) {
      return false;
    }
    return true;
  });

  const selectedDayAppointments = filteredAppointments.filter((apt) =>
    isSameDay(parseISO(apt.appointment_date), selectedDate)
  );

  const handleSubmit = async (data: AppointmentInsert) => {
    let result: Appointment | undefined;
    if (editingAppointment) {
      result = await updateAppointment.mutateAsync({ id: editingAppointment.id, ...data });
      
      // If status changed to 'completed' and has service_value, create financial transaction
      if (data.status === "completed" && editingAppointment.status !== "completed" && data.service_value) {
        const patient = patients.find(p => p.id === data.patient_id);
        await createTransaction.mutateAsync({
          type: "receivable" as const,
          category: "Consulta",
          description: `Atendimento - ${patient?.name || "Paciente"}`,
          amount: data.service_value,
          due_date: data.appointment_date,
          status: "pending" as const,
          patient_id: data.patient_id,
          appointment_id: editingAppointment.id,
          payment_date: null,
          payment_method: null,
          notes: null,
        });
      }
    } else {
      result = await createAppointment.mutateAsync(data);
      
      // If created with status 'completed' and has service_value, create financial transaction
      if (data.status === "completed" && data.service_value && result) {
        const patient = patients.find(p => p.id === data.patient_id);
        await createTransaction.mutateAsync({
          type: "receivable" as const,
          category: "Consulta",
          description: `Atendimento - ${patient?.name || "Paciente"}`,
          amount: data.service_value,
          due_date: data.appointment_date,
          status: "pending" as const,
          patient_id: data.patient_id,
          appointment_id: result.id,
          payment_date: null,
          payment_method: null,
          notes: null,
        });
      }
    }
    setEditingAppointment(null);
    setPrefillTime(null);
  };

  const handleNewAppointment = (time?: string) => {
    setEditingAppointment(null);
    if (time) {
      setPrefillTime(time);
    }
    setIsFormOpen(true);
  };

  const handleEdit = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setPrefillTime(null);
    setIsFormOpen(true);
  };

  const handleDelete = async () => {
    if (deleteAppointment) {
      await deleteAppointmentMutation.mutateAsync(deleteAppointment.id);
      setDeleteAppointment(null);
    }
  };

  const getAppointmentForTime = (time: string) => {
    return selectedDayAppointments.find((apt) => {
      const aptTime = apt.appointment_time.slice(0, 5);
      return aptTime === time;
    });
  };

  const getProfessionalName = (professionalId: string | null) => {
    if (!professionalId) return null;
    const professional = professionals.find(p => p.id === professionalId);
    return professional?.name;
  };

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
      <div className="space-y-4 sm:space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-foreground">Agenda</h1>
            <p className="text-sm sm:text-base text-muted-foreground">Gerencie os agendamentos da clínica</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3">
            <Select value={filterProfessional} onValueChange={setFilterProfessional}>
              <SelectTrigger className="w-full sm:w-[200px]">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Filtrar profissional" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os profissionais</SelectItem>
                {professionals.filter(p => p.is_active).map((prof) => (
                  <SelectItem key={prof.id} value={prof.id}>
                    {prof.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="hero" onClick={() => handleNewAppointment()} className="w-full sm:w-auto">
              <Plus className="w-4 h-4 mr-2" />
              Novo Agendamento
            </Button>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Calendar */}
          <Card className="border border-border">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Button variant="ghost" size="icon" onClick={() => navigateMonth(-1)}>
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <CardTitle className="text-base sm:text-lg font-semibold">
                  {months[currentDate.getMonth()]} {currentDate.getFullYear()}
                </CardTitle>
                <Button variant="ghost" size="icon" onClick={() => navigateMonth(1)}>
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-7 gap-1 mb-2">
                {daysOfWeek.map((day) => (
                  <div key={day} className="text-center text-xs font-medium text-muted-foreground py-2">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {getDaysInMonth(currentDate).map((day, index) => (
                  <button
                    key={index}
                    onClick={() => day && setSelectedDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day))}
                    disabled={!day}
                    className={cn(
                      "aspect-square flex items-center justify-center text-sm rounded-lg transition-all relative",
                      !day && "invisible",
                      day && "hover:bg-accent cursor-pointer",
                      isToday(day!) && "border-2 border-primary",
                      isSelected(day!) && "bg-primary text-primary-foreground hover:bg-primary/90"
                    )}
                  >
                    {day}
                    {day && hasAppointments(day) && !isSelected(day) && (
                      <span className="absolute bottom-1 w-1 h-1 rounded-full bg-primary" />
                    )}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Day Schedule */}
          <Card className="lg:col-span-2 border border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base sm:text-lg font-semibold">
                {format(selectedDate, "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[400px] sm:max-h-[500px] overflow-y-auto pr-2">
                {timeSlots.map((time) => {
                  const appointment = getAppointmentForTime(time);
                  const professionalName = appointment ? getProfessionalName(appointment.professional_id) : null;
                  
                  return (
                    <div 
                      key={time}
                      className={cn(
                        "flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3 rounded-xl transition-all group",
                        appointment 
                          ? "bg-secondary/50 hover:bg-secondary" 
                          : "hover:bg-muted/50 border border-dashed border-border"
                      )}
                    >
                      <div className="flex items-center gap-2 min-w-[80px]">
                        <Clock className="w-4 h-4 text-muted-foreground" />
                        <span className="font-medium text-foreground">{time}</span>
                      </div>
                      
                      {appointment ? (
                        <>
                          <div className="flex-1 flex items-start sm:items-center gap-3">
                            <div className={cn("w-1 h-10 rounded-full flex-shrink-0", statusColors[appointment.status])} />
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-foreground truncate">
                                {appointment.patient?.name || "Paciente"}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {appointment.type} • {statusLabels[appointment.status]}
                              </p>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                {professionalName && (
                                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                                    <User className="w-3 h-3" />
                                    {professionalName}
                                  </span>
                                )}
                                {appointment.room && (
                                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                                    <DoorOpen className="w-3 h-3" />
                                    {appointment.room}
                                  </span>
                                )}
                                {appointment.service_value && (
                                  <span className="text-xs text-success flex items-center gap-1">
                                    <DollarSign className="w-3 h-3" />
                                    R$ {appointment.service_value.toFixed(2)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-1 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" onClick={() => handleEdit(appointment)}>
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => setDeleteAppointment(appointment)}
                              className="hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </>
                      ) : (
                        <button 
                          className="flex-1 text-left text-muted-foreground hover:text-primary transition-colors"
                          onClick={() => handleNewAppointment(time)}
                        >
                          + Agendar horário
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <AppointmentFormDialog
        open={isFormOpen}
        onOpenChange={(open) => {
          setIsFormOpen(open);
          if (!open) {
            setPrefillTime(null);
            setEditingAppointment(null);
          }
        }}
        appointment={editingAppointment}
        patients={patients}
        professionals={professionals}
        existingAppointments={appointments}
        defaultDate={format(selectedDate, "yyyy-MM-dd")}
        defaultTime={prefillTime || ""}
        onSubmit={handleSubmit}
        isLoading={createAppointment.isPending || updateAppointment.isPending}
      />

      <AlertDialog open={!!deleteAppointment} onOpenChange={() => setDeleteAppointment(null)}>
        <AlertDialogContent className="max-w-[90vw] sm:max-w-lg">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir esta consulta? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="w-full sm:w-auto">Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="w-full sm:w-auto bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
