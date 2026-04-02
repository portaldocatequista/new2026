import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";

interface EditUserDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: {
    id: string;
    nome: string | null;
    email?: string | null;
  } | null;
}

export function EditUserDialog({ open, onOpenChange, user }: EditUserDialogProps) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const qc = useQueryClient();

  // Reset form when dialog opens with user data
  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen && user) {
      setNome(user.nome || "");
      setEmail(user.email || "");
      setPassword("");
    }
    onOpenChange(isOpen);
  };

  const mutation = useMutation({
    mutationFn: async () => {
      const body: Record<string, unknown> = { userId: user!.id };
      if (nome && nome !== user?.nome) body.nome = nome;
      if (email && email !== user?.email) body.email = email;
      if (password) body.password = password;

      if (Object.keys(body).length <= 1) {
        throw new Error("Nenhuma alteração informada");
      }

      return api.post("/users/admin-update", body);
    },
    onSuccess: () => {
      toast.success("Usuária atualizada com sucesso");
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      onOpenChange(false);
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl p-0 overflow-hidden">
        <div className="gradient-primary p-5">
          <DialogHeader>
            <DialogTitle className="text-white text-lg font-bold">Editar Usuária</DialogTitle>
            <DialogDescription className="text-white/70 text-sm">
              Altere os dados de <strong>{user.nome || "Sem nome"}</strong>. 
              Deixe campos em branco para manter o valor atual.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="edit-nome" className="form-label">Nome</Label>
            <Input
              id="edit-nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Nome da catequista"
              className="form-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-email" className="form-label">Email de acesso</Label>
            <Input
              id="edit-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@exemplo.com"
              className="form-input"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-password" className="form-label">Nova senha</Label>
            <Input
              id="edit-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Deixe vazio para não alterar"
              className="form-input"
            />
            <p className="text-xs text-muted-foreground">
              Mínimo 6 caracteres. Deixe em branco para manter a senha atual.
            </p>
          </div>
        </div>

        <div className="px-6 pb-6 flex gap-3 justify-end">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending} className="h-11 rounded-xl">
            Cancelar
          </Button>
          <Button onClick={() => mutation.mutate()} disabled={mutation.isPending} className="h-11 rounded-xl gradient-primary text-white font-semibold shadow-sm hover:opacity-90 transition-all">
            {mutation.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
            Salvar alterações
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
