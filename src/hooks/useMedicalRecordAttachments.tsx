import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

export interface MedicalRecordAttachment {
  id: string;
  user_id: string;
  medical_record_id: string;
  file_name: string;
  file_path: string;
  file_type: string;
  file_size: number;
  description: string | null;
  created_at: string;
}

export function useMedicalRecordAttachments(medicalRecordId?: string) {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: attachments = [], isLoading } = useQuery({
    queryKey: ["medical_record_attachments", medicalRecordId],
    queryFn: async () => {
      if (!user?.id || !medicalRecordId) return [];
      const { data, error } = await supabase
        .from("medical_record_attachments")
        .select("*")
        .eq("medical_record_id", medicalRecordId)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as MedicalRecordAttachment[];
    },
    enabled: !!user?.id && !!medicalRecordId,
  });

  const uploadAttachment = useMutation({
    mutationFn: async ({ 
      medicalRecordId, 
      file, 
      description 
    }: { 
      medicalRecordId: string; 
      file: File; 
      description?: string;
    }) => {
      if (!user?.id) throw new Error("User not authenticated");
      
      // Upload file to storage
      const fileExt = file.name.split('.').pop();
      const sanitizedFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}-${sanitizedFileName}`;
      const filePath = `${user.id}/${medicalRecordId}/${fileName}`;
      
      console.log("Uploading to path:", filePath);
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from("medical_attachments")
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });
      
      if (uploadError) {
        console.error("Storage upload error:", uploadError);
        throw uploadError;
      }
      
      console.log("Upload successful:", uploadData);
      
      // Save attachment record
      const { data, error } = await supabase
        .from("medical_record_attachments")
        .insert({
          user_id: user.id,
          medical_record_id: medicalRecordId,
          file_name: file.name,
          file_path: filePath,
          file_type: file.type,
          file_size: file.size,
          description: description || null,
        })
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medical_record_attachments"] });
      toast({ title: "Anexo adicionado com sucesso!" });
    },
    onError: (error) => {
      console.error("Upload error:", error);
      toast({ title: "Erro ao adicionar anexo", variant: "destructive" });
    },
  });

  const deleteAttachment = useMutation({
    mutationFn: async (attachment: MedicalRecordAttachment) => {
      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from("medical_attachments")
        .remove([attachment.file_path]);
      
      if (storageError) console.error("Storage delete error:", storageError);
      
      // Delete record
      const { error } = await supabase
        .from("medical_record_attachments")
        .delete()
        .eq("id", attachment.id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medical_record_attachments"] });
      toast({ title: "Anexo removido com sucesso!" });
    },
    onError: () => {
      toast({ title: "Erro ao remover anexo", variant: "destructive" });
    },
  });

  const getAttachmentUrl = async (filePath: string) => {
    const { data } = await supabase.storage
      .from("medical_attachments")
      .createSignedUrl(filePath, 3600); // 1 hour expiry
    return data?.signedUrl;
  };

  return {
    attachments,
    isLoading,
    uploadAttachment,
    deleteAttachment,
    getAttachmentUrl,
  };
}
