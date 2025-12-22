import { useState } from "react";
import { Search, Plus, Phone, Mail, Calendar, MoreHorizontal, User } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const patients = [
  {
    id: 1,
    name: "Maria Silva",
    email: "maria.silva@email.com",
    phone: "(11) 99999-1234",
    birthDate: "15/03/1985",
    lastVisit: "20/12/2024",
    totalVisits: 12,
    insurance: "Unimed",
    initials: "MS",
  },
  {
    id: 2,
    name: "João Santos",
    email: "joao.santos@email.com",
    phone: "(11) 98888-5678",
    birthDate: "22/07/1990",
    lastVisit: "18/12/2024",
    totalVisits: 8,
    insurance: "Bradesco Saúde",
    initials: "JS",
  },
  {
    id: 3,
    name: "Ana Costa",
    email: "ana.costa@email.com",
    phone: "(11) 97777-9012",
    birthDate: "08/11/1978",
    lastVisit: "15/12/2024",
    totalVisits: 24,
    insurance: "Particular",
    initials: "AC",
  },
  {
    id: 4,
    name: "Pedro Oliveira",
    email: "pedro.oliveira@email.com",
    phone: "(11) 96666-3456",
    birthDate: "30/05/1995",
    lastVisit: "10/12/2024",
    totalVisits: 5,
    insurance: "SulAmérica",
    initials: "PO",
  },
  {
    id: 5,
    name: "Lucia Ferreira",
    email: "lucia.ferreira@email.com",
    phone: "(11) 95555-7890",
    birthDate: "12/09/1982",
    lastVisit: "05/12/2024",
    totalVisits: 18,
    insurance: "Amil",
    initials: "LF",
  },
];

const avatarColors = [
  "bg-primary",
  "bg-success",
  "bg-warning",
  "bg-accent",
  "bg-destructive",
];

export default function PatientsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone.includes(searchTerm)
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Pacientes</h1>
            <p className="text-muted-foreground">Gerencie o cadastro de pacientes</p>
          </div>
          <Button variant="hero">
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
                <p className="text-2xl font-bold text-foreground">67</p>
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
                <p className="text-2xl font-bold text-foreground">12</p>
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
            <div className="space-y-3">
              {filteredPatients.map((patient, index) => (
                <div 
                  key={patient.id}
                  className="flex items-center gap-4 p-4 rounded-xl bg-secondary/30 hover:bg-secondary/60 transition-colors"
                >
                  {/* Avatar */}
                  <div className={`w-12 h-12 rounded-full ${avatarColors[index % avatarColors.length]} flex items-center justify-center text-primary-foreground font-semibold flex-shrink-0`}>
                    {patient.initials}
                  </div>
                  
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-foreground truncate">{patient.name}</p>
                      <span className="px-2 py-0.5 text-xs rounded-full bg-accent text-accent-foreground">
                        {patient.insurance}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5" />
                        {patient.email}
                      </span>
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        {patient.phone}
                      </span>
                    </div>
                  </div>

                  {/* Stats */}
                  <div className="hidden md:flex items-center gap-6 text-sm">
                    <div className="text-center">
                      <p className="font-semibold text-foreground">{patient.totalVisits}</p>
                      <p className="text-muted-foreground">Consultas</p>
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-foreground">{patient.lastVisit}</p>
                      <p className="text-muted-foreground">Última visita</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal className="w-5 h-5" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
