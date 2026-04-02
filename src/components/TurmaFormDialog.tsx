import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { TurmaInsert } from "@/types/database";
import { useCallback } from "react";

const FAIXAS_OPTIONS = [
  { value: "3-5", label: "3–5 anos" },
  { value: "6-7", label: "6–7 anos" },
  { value: "8-9", label: "8–9 anos" },
  { value: "10-11", label: "10–11 anos" },
  { value: "12-14", label: "12–14 anos" },
  { value: "15-17", label: "15–17 anos" },
  { value: "18+", label: "18+ anos" },
];

const inputClass = "mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20";

interface TurmaFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formData: TurmaInsert;
  setFormData: any;
  faixasEtarias: string[];
  setFaixasEtarias: any;
  isEdit: boolean;
  onSubmit: () => void;
  isPending: boolean;
}

export function TurmaFormDialog({
  open, onOpenChange, formData, setFormData, faixasEtarias, setFaixasEtarias, isEdit, onSubmit, isPending
}: TurmaFormDialogProps) {

  const toggleFaixa = useCallback((value: string) => {
    setFaixasEtarias((prev: string[]) => {
      const next = prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value];
      setFormData((fd: any) => ({ ...fd, faixa_etaria: next.join(", ") }));
      return next;
    });
  }, [setFaixasEtarias, setFormData]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader><DialogTitle>{isEdit ? "Editar Turma" : "Criar Nova Turma"}</DialogTitle></DialogHeader>
        <div className="space-y-4 mt-2">
          <div>
            <Label>Nome da turma</Label>
            <Input 
              placeholder="Ex: Primeira Eucaristia 2026" 
              className={inputClass} 
              value={formData.nome} 
              onChange={(e) => setFormData((fd: any) => ({ ...fd, nome: e.target.value }))} 
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Tipo de catequese</Label>
              <Select value={formData.tipo_catequese} onValueChange={(v) => setFormData((fd: any) => ({ ...fd, tipo_catequese: v }))}>
                <SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="infantil">Catequese Infantil</SelectItem>
                  <SelectItem value="eucaristia">Primeira Eucaristia</SelectItem>
                  <SelectItem value="crisma">Crisma</SelectItem>
                  <SelectItem value="adolescentes">Adolescentes</SelectItem>
                  <SelectItem value="adultos">Adultos</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {isEdit && (
              <div>
                <Label>Status</Label>
                <Select value={formData.status || "ativa"} onValueChange={(v) => setFormData((fd: any) => ({ ...fd, status: v }))}>
                  <SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ativa">🟢 Ativa</SelectItem>
                    <SelectItem value="pausa">🟡 Em pausa</SelectItem>
                    <SelectItem value="concluida">⚪ Concluída</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <div>
            <Label>Faixa etária</Label>
            <div className="mt-1.5 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {FAIXAS_OPTIONS.map((f) => (
                <label key={f.value} className="flex items-center gap-2 cursor-pointer rounded-lg border border-border/60 px-3 py-2 hover:bg-muted/40 transition-colors has-[data-state=checked]:border-primary has-[data-state=checked]:bg-primary/5">
                  <Checkbox
                    checked={faixasEtarias.includes(f.value)}
                    onCheckedChange={() => toggleFaixa(f.value)}
                  />
                  <span className="text-sm">{f.label}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Sacramento</Label>
              <Select value={formData.sacramento || ""} onValueChange={(v) => setFormData((fd: any) => ({ ...fd, sacramento: v }))}>
                <SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="batismo">Batismo</SelectItem>
                  <SelectItem value="eucaristia">Eucaristia</SelectItem>
                  <SelectItem value="crisma">Crisma</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Dia da semana</Label>
              <Select value={formData.dia_semana || ""} onValueChange={(v) => setFormData((fd: any) => ({ ...fd, dia_semana: v }))}>
                <SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="segunda">Segunda</SelectItem><SelectItem value="terca">Terça</SelectItem><SelectItem value="quarta">Quarta</SelectItem><SelectItem value="quinta">Quinta</SelectItem><SelectItem value="sexta">Sexta</SelectItem><SelectItem value="sabado">Sábado</SelectItem><SelectItem value="domingo">Domingo</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Horário</Label>
              <Input type="time" className={inputClass} value={formData.horario || ""} onChange={(e) => setFormData((fd: any) => ({ ...fd, horario: e.target.value }))} />
            </div>
            {isEdit && (
              <div>
                <Label>Data do sacramento</Label>
                <Input type="date" className={inputClass} value={formData.data_sacramento || ""} onChange={(e) => setFormData((fd: any) => ({ ...fd, data_sacramento: e.target.value }))} />
              </div>
            )}
          </div>
          <div>
            <Label>Observações gerais</Label>
            <Input placeholder="Anotações sobre a turma" className={inputClass} value={formData.observacoes || ""} onChange={(e) => setFormData((fd: any) => ({ ...fd, observacoes: e.target.value }))} />
          </div>
          <Button className="w-full h-11 rounded-xl gradient-primary text-white font-semibold" onClick={onSubmit} disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {isEdit ? "Salvar alterações" : "Criar Turma"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
