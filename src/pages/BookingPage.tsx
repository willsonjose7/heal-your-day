import { useState } from "react";
import { Calendar, Clock, User, Phone, Mail, Building2, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";

const doctors = [
  { id: "1", name: "Dr. Carlos Silva", specialty: "Clínico Geral" },
  { id: "2", name: "Dra. Ana Santos", specialty: "Pediatra" },
  { id: "3", name: "Dr. Roberto Lima", specialty: "Cardiologista" },
];

const appointmentTypes = [
  { id: "primeira", name: "Primeira Consulta", duration: "45 min" },
  { id: "retorno", name: "Retorno", duration: "30 min" },
  { id: "exame", name: "Exame", duration: "60 min" },
];

const insurances = [
  { id: "particular", name: "Particular" },
  { id: "unimed", name: "Unimed" },
  { id: "bradesco", name: "Bradesco Saúde" },
  { id: "amil", name: "Amil" },
  { id: "sulamerica", name: "SulAmérica" },
];

const availableSlots = ["08:00", "08:30", "09:00", "10:00", "10:30", "14:00", "14:30", "15:00", "16:00", "16:30"];

export default function BookingPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    doctor: "",
    type: "",
    date: "",
    time: "",
    name: "",
    email: "",
    phone: "",
    insurance: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-hero flex items-center justify-center p-4">
        <Card className="max-w-md w-full border border-border">
          <CardContent className="p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-success" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Agendamento Confirmado!</h2>
            <p className="text-muted-foreground mb-6">
              Você receberá um lembrete via WhatsApp 24h antes da consulta.
            </p>
            <div className="bg-secondary/50 rounded-xl p-4 text-left space-y-2 mb-6">
              <p className="text-sm"><strong>Profissional:</strong> {doctors.find(d => d.id === formData.doctor)?.name}</p>
              <p className="text-sm"><strong>Tipo:</strong> {appointmentTypes.find(t => t.id === formData.type)?.name}</p>
              <p className="text-sm"><strong>Data:</strong> {formData.date}</p>
              <p className="text-sm"><strong>Horário:</strong> {formData.time}</p>
            </div>
            <Button variant="hero" className="w-full" onClick={() => window.location.href = "/"}>
              Voltar ao Início
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-hero">
      {/* Header */}
      <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 h-16 flex items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Calendar className="w-5 h-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold text-foreground">ClínicaAgenda</span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Progress Steps */}
          <div className="flex items-center justify-center mb-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all",
                  step >= s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                )}>
                  {s}
                </div>
                {s < 3 && (
                  <div className={cn(
                    "w-16 h-1 mx-2 rounded-full transition-all",
                    step > s ? "bg-primary" : "bg-muted"
                  )} />
                )}
              </div>
            ))}
          </div>

          <Card className="border border-border">
            <CardHeader>
              <CardTitle className="text-xl">
                {step === 1 && "Escolha o Profissional e Tipo de Consulta"}
                {step === 2 && "Selecione Data e Horário"}
                {step === 3 && "Seus Dados"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit}>
                {/* Step 1 */}
                {step === 1 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label>Profissional</Label>
                      <div className="grid gap-3">
                        {doctors.map((doctor) => (
                          <button
                            key={doctor.id}
                            type="button"
                            onClick={() => setFormData({ ...formData, doctor: doctor.id })}
                            className={cn(
                              "flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left",
                              formData.doctor === doctor.id
                                ? "border-primary bg-accent"
                                : "border-border hover:border-primary/30"
                            )}
                          >
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                              <User className="w-6 h-6 text-primary" />
                            </div>
                            <div>
                              <p className="font-semibold text-foreground">{doctor.name}</p>
                              <p className="text-sm text-muted-foreground">{doctor.specialty}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Tipo de Consulta</Label>
                      <div className="grid gap-3">
                        {appointmentTypes.map((type) => (
                          <button
                            key={type.id}
                            type="button"
                            onClick={() => setFormData({ ...formData, type: type.id })}
                            className={cn(
                              "flex items-center justify-between p-4 rounded-xl border-2 transition-all text-left",
                              formData.type === type.id
                                ? "border-primary bg-accent"
                                : "border-border hover:border-primary/30"
                            )}
                          >
                            <span className="font-medium text-foreground">{type.name}</span>
                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {type.duration}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <Button
                      type="button"
                      variant="hero"
                      className="w-full"
                      disabled={!formData.doctor || !formData.type}
                      onClick={() => setStep(2)}
                    >
                      Continuar
                    </Button>
                  </div>
                )}

                {/* Step 2 */}
                {step === 2 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="date">Data</Label>
                      <Input
                        id="date"
                        type="date"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                        min={new Date().toISOString().split("T")[0]}
                      />
                    </div>

                    {formData.date && (
                      <div className="space-y-2">
                        <Label>Horários Disponíveis</Label>
                        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                          {availableSlots.map((slot) => (
                            <button
                              key={slot}
                              type="button"
                              onClick={() => setFormData({ ...formData, time: slot })}
                              className={cn(
                                "p-3 rounded-lg border-2 text-sm font-medium transition-all",
                                formData.time === slot
                                  ? "border-primary bg-primary text-primary-foreground"
                                  : "border-border hover:border-primary/30"
                              )}
                            >
                              {slot}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <Button type="button" variant="outline" className="flex-1" onClick={() => setStep(1)}>
                        Voltar
                      </Button>
                      <Button
                        type="button"
                        variant="hero"
                        className="flex-1"
                        disabled={!formData.date || !formData.time}
                        onClick={() => setStep(3)}
                      >
                        Continuar
                      </Button>
                    </div>
                  </div>
                )}

                {/* Step 3 */}
                {step === 3 && (
                  <div className="space-y-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Nome Completo</Label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="name"
                          placeholder="Seu nome completo"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">E-mail</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          placeholder="seu@email.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="phone">WhatsApp</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          placeholder="(11) 99999-9999"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          className="pl-10"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label>Convênio</Label>
                      <Select
                        value={formData.insurance}
                        onValueChange={(value) => setFormData({ ...formData, insurance: value })}
                      >
                        <SelectTrigger>
                          <Building2 className="w-4 h-4 mr-2 text-muted-foreground" />
                          <SelectValue placeholder="Selecione seu convênio" />
                        </SelectTrigger>
                        <SelectContent>
                          {insurances.map((insurance) => (
                            <SelectItem key={insurance.id} value={insurance.id}>
                              {insurance.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="flex gap-3">
                      <Button type="button" variant="outline" className="flex-1" onClick={() => setStep(2)}>
                        Voltar
                      </Button>
                      <Button
                        type="submit"
                        variant="hero"
                        className="flex-1"
                        disabled={!formData.name || !formData.email || !formData.phone}
                      >
                        Confirmar Agendamento
                      </Button>
                    </div>
                  </div>
                )}
              </form>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
