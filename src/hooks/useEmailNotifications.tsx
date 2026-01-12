import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { useToast } from "./use-toast";

export interface EmailNotification {
  id: string;
  user_id: string;
  recipient_email: string;
  recipient_name: string | null;
  subject: string;
  body: string;
  notification_type: string;
  related_id: string | null;
  status: string;
  sent_at: string | null;
  error_message: string | null;
  created_at: string;
}

export type NotificationType = 
  | "appointment_reminder"
  | "appointment_confirmation"
  | "appointment_cancellation"
  | "general";

export const useEmailNotifications = () => {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const notificationsQuery = useQuery({
    queryKey: ["email_notifications", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("email_notifications")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return data as EmailNotification[];
    },
    enabled: !!user,
  });

  const sendNotification = useMutation({
    mutationFn: async ({
      recipientEmail,
      recipientName,
      subject,
      body,
      notificationType,
      relatedId,
    }: {
      recipientEmail: string;
      recipientName?: string;
      subject: string;
      body: string;
      notificationType: NotificationType;
      relatedId?: string;
    }) => {
      if (!user) throw new Error("User not authenticated");

      // First, save to database
      const { data: notification, error: dbError } = await supabase
        .from("email_notifications")
        .insert({
          user_id: user.id,
          recipient_email: recipientEmail,
          recipient_name: recipientName,
          subject,
          body,
          notification_type: notificationType,
          related_id: relatedId,
          status: "pending",
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // Then, call edge function to send email
      const { data, error } = await supabase.functions.invoke("send-email", {
        body: {
          to: recipientEmail,
          toName: recipientName,
          subject,
          html: body,
          notificationId: notification.id,
        },
      });

      if (error) {
        // Update notification status to failed
        await supabase
          .from("email_notifications")
          .update({ status: "failed", error_message: error.message })
          .eq("id", notification.id);
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["email_notifications"] });
      toast({
        title: "Email enviado",
        description: "Notificação enviada com sucesso.",
      });
    },
    onError: (error) => {
      toast({
        title: "Erro ao enviar email",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    notifications: notificationsQuery.data ?? [],
    isLoading: notificationsQuery.isLoading,
    sendNotification,
  };
};
