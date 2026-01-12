import { useState, useRef } from "react";
import { Paperclip, Upload, Trash2, Download, FileText, Image, File, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useMedicalRecordAttachments, MedicalRecordAttachment } from "@/hooks/useMedicalRecordAttachments";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface AttachmentsSectionProps {
  medicalRecordId: string;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export default function AttachmentsSection({ medicalRecordId }: AttachmentsSectionProps) {
  const { attachments, isLoading, uploadAttachment, deleteAttachment, getAttachmentUrl } = useMedicalRecordAttachments(medicalRecordId);
  const [description, setDescription] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > MAX_FILE_SIZE) {
      alert("Arquivo muito grande. O tamanho máximo é 10MB.");
      return;
    }

    setIsUploading(true);
    try {
      await uploadAttachment.mutateAsync({
        medicalRecordId,
        file,
        description: description || undefined,
      });
      setDescription("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch (error) {
      console.error("Upload failed:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDownload = async (attachment: MedicalRecordAttachment) => {
    const url = await getAttachmentUrl(attachment.file_path);
    if (url) {
      window.open(url, "_blank");
    }
  };

  const getFileIcon = (fileType: string) => {
    if (fileType.startsWith("image/")) return <Image className="w-4 h-4" />;
    if (fileType === "application/pdf") return <FileText className="w-4 h-4" />;
    return <File className="w-4 h-4" />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Paperclip className="w-4 h-4 text-muted-foreground" />
        <Label className="font-semibold">Anexos</Label>
      </div>

      {/* Upload area */}
      <div className="border-2 border-dashed rounded-lg p-4 space-y-3">
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            placeholder="Descrição do anexo (opcional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="flex-1"
          />
          <div className="relative">
            <input
              ref={fileInputRef}
              type="file"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx"
              disabled={isUploading}
            />
            <Button variant="outline" disabled={isUploading} className="w-full sm:w-auto">
              {isUploading ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Upload className="w-4 h-4 mr-2" />
              )}
              {isUploading ? "Enviando..." : "Enviar Arquivo"}
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Formatos aceitos: Imagens, PDF, Word, Excel. Tamanho máximo: 10MB
        </p>
      </div>

      {/* Attachments list */}
      {isLoading ? (
        <div className="flex justify-center py-4">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : attachments.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          Nenhum anexo adicionado.
        </p>
      ) : (
        <div className="space-y-2">
          {attachments.map((attachment) => (
            <div
              key={attachment.id}
              className="flex items-center justify-between p-3 bg-muted/50 rounded-lg"
            >
              <div className="flex items-center gap-3 min-w-0">
                {getFileIcon(attachment.file_type)}
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{attachment.file_name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{formatFileSize(attachment.file_size)}</span>
                    <span>•</span>
                    <span>{format(new Date(attachment.created_at), "dd/MM/yyyy HH:mm", { locale: ptBR })}</span>
                  </div>
                  {attachment.description && (
                    <p className="text-xs text-muted-foreground mt-1">{attachment.description}</p>
                  )}
                </div>
              </div>
              <div className="flex gap-1">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDownload(attachment)}
                >
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => deleteAttachment.mutate(attachment)}
                  className="text-destructive hover:text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
