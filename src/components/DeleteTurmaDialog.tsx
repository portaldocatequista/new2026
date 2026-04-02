import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

interface DeleteTurmaDialogProps {
  deleteConfirm: { id: string; nome: string; catCount: number } | null;
  onOpenChange: (open: boolean) => void;
  deleteAction: "set_null" | "transfer" | "delete_all";
  setDeleteAction: (val: "set_null" | "transfer" | "delete_all") => void;
  transferTargetId: string;
  setTransferTargetId: (val: string) => void;
  allTurmasList: any[] | undefined;
  onConfirm: () => void;
  isPending: boolean;
}

export function DeleteTurmaDialog({
  deleteConfirm, onOpenChange, deleteAction, setDeleteAction, transferTargetId, setTransferTargetId, allTurmasList, onConfirm, isPending
}: DeleteTurmaDialogProps) {
  return (
    <AlertDialog open={!!deleteConfirm} onOpenChange={onOpenChange}>
      <AlertDialogContent className="rounded-2xl max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Excluir turma "{deleteConfirm?.nome}"</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-4">
              {deleteConfirm && deleteConfirm.catCount > 0 ? (
                <>
                  <p>
                    Esta turma possui <strong>{deleteConfirm.catCount} catequizando{deleteConfirm.catCount > 1 ? "s" : ""}</strong>. O que deseja fazer com eles?
                  </p>
                  <div className="space-y-2">
                    <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${deleteAction === "set_null" ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "border-border hover:border-primary/40"}`}>
                      <input type="radio" name="deleteAction" value="set_null" checked={deleteAction === "set_null"} onChange={() => setDeleteAction("set_null")} className="mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-foreground">Manter sem turma</p>
                        <p className="text-xs text-muted-foreground">Os catequizandos ficarão disponíveis para serem atribuídos a outra turma depois.</p>
                      </div>
                    </label>
                    <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${deleteAction === "transfer" ? "border-primary bg-primary/5 ring-1 ring-primary/20" : "border-border hover:border-primary/40"}`}>
                      <input type="radio" name="deleteAction" value="transfer" checked={deleteAction === "transfer"} onChange={() => setDeleteAction("transfer")} className="mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-foreground">Transferir para outra turma</p>
                        <p className="text-xs text-muted-foreground mb-2">Todos serão movidos automaticamente.</p>
                        {deleteAction === "transfer" && (
                          <Select value={transferTargetId} onValueChange={setTransferTargetId}>
                            <SelectTrigger className="h-9 rounded-lg text-xs">
                              <SelectValue placeholder="Selecione a turma destino" />
                            </SelectTrigger>
                            <SelectContent>
                              {(allTurmasList || [])
                                .filter((t) => t.id !== deleteConfirm?.id)
                                .map((t) => (
                                  <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        )}
                      </div>
                    </label>
                    <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${deleteAction === "delete_all" ? "border-destructive bg-destructive/5 ring-1 ring-destructive/20" : "border-border hover:border-destructive/40"}`}>
                      <input type="radio" name="deleteAction" value="delete_all" checked={deleteAction === "delete_all"} onChange={() => setDeleteAction("delete_all")} className="mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-destructive">Excluir tudo</p>
                        <p className="text-xs text-muted-foreground">A turma e todos os catequizandos serão removidos permanentemente.</p>
                      </div>
                    </label>
                  </div>
                </>
              ) : (
                <p>Deseja realmente excluir esta turma? Esta ação não pode ser desfeita.</p>
              )}
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
          <AlertDialogAction
            className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
            onClick={onConfirm}
            disabled={deleteAction === "transfer" && !transferTargetId}
          >
            {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            Excluir turma
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
