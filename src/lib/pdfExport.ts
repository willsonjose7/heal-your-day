import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ExportData {
  title: string;
  subtitle?: string;
  columns: string[];
  rows: (string | number)[][];
  summary?: { label: string; value: string | number }[];
}

export function exportToPDF(data: ExportData) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  
  // Header
  doc.setFontSize(20);
  doc.setTextColor(40, 40, 40);
  doc.text(data.title, pageWidth / 2, 20, { align: "center" });
  
  if (data.subtitle) {
    doc.setFontSize(12);
    doc.setTextColor(100, 100, 100);
    doc.text(data.subtitle, pageWidth / 2, 28, { align: "center" });
  }
  
  // Date
  doc.setFontSize(10);
  doc.setTextColor(120, 120, 120);
  doc.text(
    `Gerado em: ${format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}`,
    pageWidth / 2,
    36,
    { align: "center" }
  );
  
  // Summary cards
  if (data.summary && data.summary.length > 0) {
    let yPos = 46;
    const cardWidth = (pageWidth - 40) / data.summary.length;
    
    data.summary.forEach((item, index) => {
      const xPos = 20 + index * cardWidth;
      
      doc.setFillColor(245, 245, 245);
      doc.roundedRect(xPos, yPos, cardWidth - 5, 20, 2, 2, "F");
      
      doc.setFontSize(9);
      doc.setTextColor(100, 100, 100);
      doc.text(item.label, xPos + (cardWidth - 5) / 2, yPos + 7, { align: "center" });
      
      doc.setFontSize(14);
      doc.setTextColor(40, 40, 40);
      doc.text(String(item.value), xPos + (cardWidth - 5) / 2, yPos + 15, { align: "center" });
    });
  }
  
  // Table
  const startY = data.summary ? 75 : 45;
  
  autoTable(doc, {
    head: [data.columns],
    body: data.rows,
    startY,
    styles: {
      fontSize: 9,
      cellPadding: 4,
    },
    headStyles: {
      fillColor: [79, 70, 229],
      textColor: 255,
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: [248, 248, 248],
    },
    margin: { left: 20, right: 20 },
  });
  
  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `Página ${i} de ${pageCount}`,
      pageWidth / 2,
      doc.internal.pageSize.getHeight() - 10,
      { align: "center" }
    );
  }
  
  // Download
  const fileName = `${data.title.toLowerCase().replace(/\s+/g, "-")}-${format(new Date(), "yyyy-MM-dd")}.pdf`;
  doc.save(fileName);
}

export function exportMedicalRecordToPDF(record: {
  patient_name: string;
  record_date: string;
  chief_complaint?: string | null;
  history?: string | null;
  physical_examination?: string | null;
  diagnosis?: string | null;
  treatment_plan?: string | null;
  prescription?: string | null;
  notes?: string | null;
}) {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  let yPos = 20;
  
  // Header
  doc.setFontSize(20);
  doc.setTextColor(40, 40, 40);
  doc.text("Prontuário Médico", pageWidth / 2, yPos, { align: "center" });
  yPos += 15;
  
  // Patient info
  doc.setFontSize(14);
  doc.text(`Paciente: ${record.patient_name}`, 20, yPos);
  yPos += 8;
  
  doc.setFontSize(11);
  doc.setTextColor(100, 100, 100);
  doc.text(`Data: ${format(new Date(record.record_date), "dd/MM/yyyy", { locale: ptBR })}`, 20, yPos);
  yPos += 15;
  
  // Sections
  const sections = [
    { label: "Queixa Principal", value: record.chief_complaint },
    { label: "Histórico", value: record.history },
    { label: "Exame Físico", value: record.physical_examination },
    { label: "Diagnóstico", value: record.diagnosis },
    { label: "Plano de Tratamento", value: record.treatment_plan },
    { label: "Prescrição", value: record.prescription },
    { label: "Observações", value: record.notes },
  ];
  
  sections.forEach((section) => {
    if (section.value) {
      // Check if we need a new page
      if (yPos > 260) {
        doc.addPage();
        yPos = 20;
      }
      
      doc.setFontSize(12);
      doc.setTextColor(79, 70, 229);
      doc.text(section.label, 20, yPos);
      yPos += 6;
      
      doc.setFontSize(10);
      doc.setTextColor(60, 60, 60);
      
      const lines = doc.splitTextToSize(section.value, pageWidth - 40);
      doc.text(lines, 20, yPos);
      yPos += lines.length * 5 + 10;
    }
  });
  
  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(
    `Gerado em: ${format(new Date(), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}`,
    pageWidth / 2,
    doc.internal.pageSize.getHeight() - 10,
    { align: "center" }
  );
  
  const fileName = `prontuario-${record.patient_name.toLowerCase().replace(/\s+/g, "-")}-${format(new Date(record.record_date), "yyyy-MM-dd")}.pdf`;
  doc.save(fileName);
}
