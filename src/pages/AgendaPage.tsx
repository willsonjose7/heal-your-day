import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Clock } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const daysOfWeek = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const months = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

const timeSlots = [
  "08:00", "08:30", "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
  "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30"
];

const sampleAppointments = [
  { time: "08:00", patient: "Maria Silva", type: "Primeira Consulta", doctor: "Dr. Carlos", color: "bg-primary" },
  { time: "09:30", patient: "João Santos", type: "Retorno", doctor: "Dra. Ana", color: "bg-success" },
  { time: "14:00", patient: "Ana Costa", type: "Exame", doctor: "Dr. Carlos", color: "bg-warning" },
  { time: "16:00", patient: "Pedro Oliveira", type: "Primeira Consulta", doctor: "Dra. Ana", color: "bg-primary" },
];

export default function AgendaPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());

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

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Agenda</h1>
            <p className="text-muted-foreground">Gerencie os agendamentos da clínica</p>
          </div>
          <Button variant="hero">
            <Plus className="w-4 h-4 mr-2" />
            Novo Agendamento
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Calendar */}
          <Card className="border border-border">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Button variant="ghost" size="icon" onClick={() => navigateMonth(-1)}>
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <CardTitle className="text-lg font-semibold">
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
                      "aspect-square flex items-center justify-center text-sm rounded-lg transition-all",
                      !day && "invisible",
                      day && "hover:bg-accent cursor-pointer",
                      isToday(day!) && "border-2 border-primary",
                      isSelected(day!) && "bg-primary text-primary-foreground hover:bg-primary/90"
                    )}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Day Schedule */}
          <Card className="lg:col-span-2 border border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg font-semibold">
                {selectedDate.getDate()} de {months[selectedDate.getMonth()]} de {selectedDate.getFullYear()}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-2">
                {timeSlots.map((time) => {
                  const appointment = sampleAppointments.find(a => a.time === time);
                  
                  return (
                    <div 
                      key={time}
                      className={cn(
                        "flex items-center gap-4 p-3 rounded-xl transition-all",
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
                        <div className="flex-1 flex items-center gap-3">
                          <div className={cn("w-1 h-10 rounded-full", appointment.color)} />
                          <div>
                            <p className="font-medium text-foreground">{appointment.patient}</p>
                            <p className="text-sm text-muted-foreground">
                              {appointment.type} • {appointment.doctor}
                            </p>
                          </div>
                        </div>
                      ) : (
                        <button className="flex-1 text-left text-muted-foreground hover:text-primary transition-colors">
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
    </DashboardLayout>
  );
}
