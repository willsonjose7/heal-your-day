import { History, Loader2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { useMedicalRecordHistory, fieldLabels } from "@/hooks/useMedicalRecordHistory";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface HistorySectionProps {
  medicalRecordId: string;
}

export default function HistorySection({ medicalRecordId }: HistorySectionProps) {
  const { history, isLoading } = useMedicalRecordHistory(medicalRecordId);

  const formatValue = (value: unknown): string => {
    if (value === null || value === undefined) return "(vazio)";
    if (typeof value === "string") return value || "(vazio)";
    return String(value);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <History className="w-4 h-4 text-muted-foreground" />
        <Label className="font-semibold">Histórico de Alterações</Label>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-4">
          <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
        </div>
      ) : history.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-4">
          Nenhuma alteração registrada.
        </p>
      ) : (
        <div className="space-y-3 max-h-[300px] overflow-y-auto">
          {history.map((entry) => (
            <div
              key={entry.id}
              className="border-l-2 border-primary/30 pl-4 py-2"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded">
                  {entry.action === "update" ? "Atualização" : entry.action}
                </span>
                <span className="text-xs text-muted-foreground">
                  {format(new Date(entry.created_at), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}
                </span>
              </div>
              <div className="space-y-1">
                {Object.entries(entry.changes).map(([field, change]) => (
                  <div key={field} className="text-sm">
                    <span className="font-medium text-foreground">
                      {fieldLabels[field] || field}:
                    </span>
                    <div className="ml-2 text-xs space-y-0.5">
                      <p className="text-muted-foreground line-through">
                        {formatValue(change.old)}
                      </p>
                      <p className="text-foreground">
                        {formatValue(change.new)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
