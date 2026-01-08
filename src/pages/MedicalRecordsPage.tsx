import { useState } from "react";
import { FileText, Plus, Trash2, Eye, Search, Loader2, Download, Pencil } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useMedicalRecords, MedicalRecord } from "@/hooks/useMedicalRecords";
import { usePatients } from "@/hooks/usePatients";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { exportMedicalRecordToPDF } from "@/lib/pdfExport";
import AttachmentsSection from "@/components/medical-records/AttachmentsSection";
import HistorySection from "@/components/medical-records/HistorySection";

export default function MedicalRecordsPage() {
  const [selectedPatient, setSelectedPatient] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const { records, isLoading, createRecord, updateRecord, deleteRecord } = useMedicalRecords(selectedPatient || undefined);
  const { patients } = usePatients();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [viewingRecord, setViewingRecord] = useState<MedicalRecord | null>(null);
  const [editingRecord, setEditingRecord] = useState<MedicalRecord | null>(null);
  const [formData, setFormData] = useState({
    patient_id: "",
    record_date: format(new Date(), "yyyy-MM-dd"),
    chief_complaint: "",
    history: "",
    physical_examination: "",
    diagnosis: "",
    treatment_plan: "",
    prescription: "",
    notes: "",
  });
  const [editFormData, setEditFormData] = useState({
    patient_id: "",
    record_date: "",
    chief_complaint: "",
    history: "",
    physical_examination: "",
    diagnosis: "",
    treatment_plan: "",
    prescription: "",
    notes: "",
  });

  const resetForm = () => {
    setFormData({
      patient_id: "",
      record_date: format(new Date(), "yyyy-MM-dd"),
      chief_complaint: "",
      history: "",
      physical_examination: "",
      diagnosis: "",
      treatment_plan: "",
      prescription: "",
      notes: "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await createRecord.mutateAsync({
      ...formData,
      chief_complaint: formData.chief_complaint || null,
      history: formData.history || null,
      physical_examination: formData.physical_examination || null,
      diagnosis: formData.diagnosis || null,
      treatment_plan: formData.treatment_plan || null,
      prescription: formData.prescription || null,
      notes: formData.notes || null,
      appointment_id: null,
    });
    setIsDialogOpen(false);
    resetForm();
  };

  const handleEditClick = (record: MedicalRecord) => {
    setEditingRecord(record);
    setEditFormData({
      patient_id: record.patient_id,
      record_date: record.record_date,
      chief_complaint: record.chief_complaint || "",
      history: record.history || "",
      physical_examination: record.physical_examination || "",
      diagnosis: record.diagnosis || "",
      treatment_plan: record.treatment_plan || "",
      prescription: record.prescription || "",
      notes: record.notes || "",
    });
    setIsEditDialogOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;
    await updateRecord.mutateAsync({
      id: editingRecord.id,
      patient_id: editFormData.patient_id,
      record_date: editFormData.record_date,
      chief_complaint: editFormData.chief_complaint || null,
      history: editFormData.history || null,
      physical_examination: editFormData.physical_examination || null,
      diagnosis: editFormData.diagnosis || null,
      treatment_plan: editFormData.treatment_plan || null,
      prescription: editFormData.prescription || null,
      notes: editFormData.notes || null,
    });
    setIsEditDialogOpen(false);
    setEditingRecord(null);
  };

  const filteredRecords = records.filter((record) => {
    if (!searchTerm) return true;
    const search = searchTerm.toLowerCase();
    return (
      record.patient?.name?.toLowerCase().includes(search) ||
      record.diagnosis?.toLowerCase().includes(search) ||
      record.chief_complaint?.toLowerCase().includes(search)
    );
  });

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
            <h1 className="text-2xl font-bold text-foreground">Prontuários</h1>
            <p className="text-muted-foreground">Registros médicos dos pacientes</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button variant="hero">
                <Plus className="w-4 h-4 mr-2" />
                Novo Prontuário
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Novo Prontuário</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="patient_id">Paciente *</Label>
                    <Select value={formData.patient_id} onValueChange={(value) => setFormData({ ...formData, patient_id: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Selecionar paciente" />
                      </SelectTrigger>
                      <SelectContent>
                        {patients.map((patient) => (
                          <SelectItem key={patient.id} value={patient.id}>{patient.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="record_date">Data *</Label>
                    <Input
                      id="record_date"
                      type="date"
                      value={formData.record_date}
                      onChange={(e) => setFormData({ ...formData, record_date: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="chief_complaint">Queixa Principal</Label>
                  <Textarea
                    id="chief_complaint"
                    value={formData.chief_complaint}
                    onChange={(e) => setFormData({ ...formData, chief_complaint: e.target.value })}
                    rows={2}
                  />
                </div>
                <div>
                  <Label htmlFor="history">Histórico</Label>
                  <Textarea
                    id="history"
                    value={formData.history}
                    onChange={(e) => setFormData({ ...formData, history: e.target.value })}
                    rows={2}
                  />
                </div>
                <div>
                  <Label htmlFor="physical_examination">Exame Físico</Label>
                  <Textarea
                    id="physical_examination"
                    value={formData.physical_examination}
                    onChange={(e) => setFormData({ ...formData, physical_examination: e.target.value })}
                    rows={2}
                  />
                </div>
                <div>
                  <Label htmlFor="diagnosis">Diagnóstico</Label>
                  <Textarea
                    id="diagnosis"
                    value={formData.diagnosis}
                    onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                    rows={2}
                  />
                </div>
                <div>
                  <Label htmlFor="treatment_plan">Plano de Tratamento</Label>
                  <Textarea
                    id="treatment_plan"
                    value={formData.treatment_plan}
                    onChange={(e) => setFormData({ ...formData, treatment_plan: e.target.value })}
                    rows={2}
                  />
                </div>
                <div>
                  <Label htmlFor="prescription">Prescrição</Label>
                  <Textarea
                    id="prescription"
                    value={formData.prescription}
                    onChange={(e) => setFormData({ ...formData, prescription: e.target.value })}
                    rows={2}
                  />
                </div>
                <div>
                  <Label htmlFor="notes">Observações</Label>
                  <Textarea
                    id="notes"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    rows={2}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => { setIsDialogOpen(false); resetForm(); }}>
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={createRecord.isPending || !formData.patient_id}>
                    Criar Prontuário
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por paciente, diagnóstico..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={selectedPatient || "all"} onValueChange={(value) => setSelectedPatient(value === "all" ? "" : value)}>
            <SelectTrigger className="w-full sm:w-[250px]">
              <SelectValue placeholder="Filtrar por paciente" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os pacientes</SelectItem>
              {patients.filter(p => p.id).map((patient) => (
                <SelectItem key={patient.id} value={patient.id}>{patient.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Records List */}
        <div className="space-y-4">
          {filteredRecords.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="w-12 h-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Nenhum prontuário encontrado.</p>
              </CardContent>
            </Card>
          ) : (
            filteredRecords.map((record) => (
              <Card key={record.id} className="border hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-foreground">{record.patient?.name}</h3>
                        <span className="text-sm text-muted-foreground">
                          {format(new Date(record.record_date), "dd/MM/yyyy", { locale: ptBR })}
                        </span>
                      </div>
                      {record.chief_complaint && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          <strong>Queixa:</strong> {record.chief_complaint}
                        </p>
                      )}
                      {record.diagnosis && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          <strong>Diagnóstico:</strong> {record.diagnosis}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="ghost" size="icon" onClick={() => setViewingRecord(record)}>
                            <Eye className="w-4 h-4" />
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="flex items-center justify-between">
                              <span>Prontuário - {record.patient?.name}</span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => exportMedicalRecordToPDF({
                                  patient_name: record.patient?.name || "Paciente",
                                  record_date: record.record_date,
                                  chief_complaint: record.chief_complaint,
                                  history: record.history,
                                  physical_examination: record.physical_examination,
                                  diagnosis: record.diagnosis,
                                  treatment_plan: record.treatment_plan,
                                  prescription: record.prescription,
                                  notes: record.notes,
                                })}
                              >
                                <Download className="w-4 h-4 mr-2" />
                                PDF
                              </Button>
                            </DialogTitle>
                          </DialogHeader>
                          <Tabs defaultValue="details" className="w-full">
                            <TabsList className="grid w-full grid-cols-3">
                              <TabsTrigger value="details">Detalhes</TabsTrigger>
                              <TabsTrigger value="attachments">Anexos</TabsTrigger>
                              <TabsTrigger value="history">Histórico</TabsTrigger>
                            </TabsList>
                            <TabsContent value="details" className="space-y-4 mt-4">
                              <p className="text-sm text-muted-foreground">
                                Data: {format(new Date(record.record_date), "dd/MM/yyyy", { locale: ptBR })}
                              </p>
                              {record.chief_complaint && (
                                <div>
                                  <Label className="font-semibold">Queixa Principal</Label>
                                  <p className="text-sm mt-1">{record.chief_complaint}</p>
                                </div>
                              )}
                              {record.history && (
                                <div>
                                  <Label className="font-semibold">Histórico</Label>
                                  <p className="text-sm mt-1">{record.history}</p>
                                </div>
                              )}
                              {record.physical_examination && (
                                <div>
                                  <Label className="font-semibold">Exame Físico</Label>
                                  <p className="text-sm mt-1">{record.physical_examination}</p>
                                </div>
                              )}
                              {record.diagnosis && (
                                <div>
                                  <Label className="font-semibold">Diagnóstico</Label>
                                  <p className="text-sm mt-1">{record.diagnosis}</p>
                                </div>
                              )}
                              {record.treatment_plan && (
                                <div>
                                  <Label className="font-semibold">Plano de Tratamento</Label>
                                  <p className="text-sm mt-1">{record.treatment_plan}</p>
                                </div>
                              )}
                              {record.prescription && (
                                <div>
                                  <Label className="font-semibold">Prescrição</Label>
                                  <p className="text-sm mt-1 whitespace-pre-wrap">{record.prescription}</p>
                                </div>
                              )}
                              {record.notes && (
                                <div>
                                  <Label className="font-semibold">Observações</Label>
                                  <p className="text-sm mt-1">{record.notes}</p>
                                </div>
                              )}
                            </TabsContent>
                            <TabsContent value="attachments" className="mt-4">
                              <AttachmentsSection medicalRecordId={record.id} />
                            </TabsContent>
                            <TabsContent value="history" className="mt-4">
                              <HistorySection medicalRecordId={record.id} />
                            </TabsContent>
                          </Tabs>
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleEditClick(record)}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteRecord.mutate(record.id)}
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Edit Dialog */}
        <Dialog open={isEditDialogOpen} onOpenChange={(open) => { setIsEditDialogOpen(open); if (!open) setEditingRecord(null); }}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Editar Prontuário</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit_patient_id">Paciente *</Label>
                  <Select value={editFormData.patient_id} onValueChange={(value) => setEditFormData({ ...editFormData, patient_id: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecionar paciente" />
                    </SelectTrigger>
                    <SelectContent>
                      {patients.map((patient) => (
                        <SelectItem key={patient.id} value={patient.id}>{patient.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="edit_record_date">Data *</Label>
                  <Input
                    id="edit_record_date"
                    type="date"
                    value={editFormData.record_date}
                    onChange={(e) => setEditFormData({ ...editFormData, record_date: e.target.value })}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="edit_chief_complaint">Queixa Principal</Label>
                <Textarea
                  id="edit_chief_complaint"
                  value={editFormData.chief_complaint}
                  onChange={(e) => setEditFormData({ ...editFormData, chief_complaint: e.target.value })}
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="edit_history">Histórico</Label>
                <Textarea
                  id="edit_history"
                  value={editFormData.history}
                  onChange={(e) => setEditFormData({ ...editFormData, history: e.target.value })}
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="edit_physical_examination">Exame Físico</Label>
                <Textarea
                  id="edit_physical_examination"
                  value={editFormData.physical_examination}
                  onChange={(e) => setEditFormData({ ...editFormData, physical_examination: e.target.value })}
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="edit_diagnosis">Diagnóstico</Label>
                <Textarea
                  id="edit_diagnosis"
                  value={editFormData.diagnosis}
                  onChange={(e) => setEditFormData({ ...editFormData, diagnosis: e.target.value })}
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="edit_treatment_plan">Plano de Tratamento</Label>
                <Textarea
                  id="edit_treatment_plan"
                  value={editFormData.treatment_plan}
                  onChange={(e) => setEditFormData({ ...editFormData, treatment_plan: e.target.value })}
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="edit_prescription">Prescrição</Label>
                <Textarea
                  id="edit_prescription"
                  value={editFormData.prescription}
                  onChange={(e) => setEditFormData({ ...editFormData, prescription: e.target.value })}
                  rows={2}
                />
              </div>
              <div>
                <Label htmlFor="edit_notes">Observações</Label>
                <Textarea
                  id="edit_notes"
                  value={editFormData.notes}
                  onChange={(e) => setEditFormData({ ...editFormData, notes: e.target.value })}
                  rows={2}
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => { setIsEditDialogOpen(false); setEditingRecord(null); }}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={updateRecord.isPending || !editFormData.patient_id}>
                  Salvar Alterações
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}