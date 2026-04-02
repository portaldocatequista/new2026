import { useState, useEffect, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CheckSquare, Users, Loader2, CheckCheck, XCircle, ChevronDown, ChevronUp } from "lucide-react";
import { useTurmas, useCatequizandos, useSavePresenca } from "@/hooks/useTurmas";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export function PresencaRapida() {
  const { data: turmas } = useTurmas();
  const { toast } = useToast();
  const [expanded, setExpanded] = useState(false);
  const [selectedTurma, setSelectedTurma] = useState<string>("");
  const [presencaMap, setPresencaMap] = useState<Record<string, boolean>>({});

  const { data: catequizandos } = useCatequizandos(selectedTurma || undefined);
  const savePresenca = useSavePresenca();

  // Auto-select first turma
  useEffect(() => {
    if (turmas?.length && !selectedTurma) {
      setSelectedTurma(turmas[0].id);
    }
  }, [turmas, selectedTurma]);

  // Init presença map when catequizandos change
  useEffect(() => {
    if (catequizandos) {
      const map: Record<string, boolean> = {};
      catequizandos.forEach((c) => { map[c.id] = false; });
      setPresencaMap(map);
    }
  }, [catequizandos]);

  const today = format(new Date(), "yyyy-MM-dd");
  const presentes = Object.values(presencaMap).filter(Boolean).length;
  const total = catequizandos?.length || 0;

  const markAll = (present: boolean) => {
    if (!catequizandos) return;
    const map: Record<string, boolean> = {};
    catequizandos.forEach((c) => { map[c.id] = present; });
    setPresencaMap(map);
  };

  const handleSave = async () => {
    if (!catequizandos || !selectedTurma) return;
    const records = catequizandos.map((c) => ({
      catequizando_id: c.id,
      turma_id: selectedTurma,
      data: today,
      presente: presencaMap[c.id] ?? false,
    }));
    try {
      await savePresenca.mutateAsync(records);
      toast({
        title: "Presença salva! ✅",
        description: `${presentes} presentes, ${total - presentes} faltas`,
      });
      setExpanded(false);
    } catch (err: any) {
      toast({ title: "Erro ao salvar", description: err.message, variant: "destructive" });
    }
  };

  if (!turmas?.length) return null;

  return (
    <Card className="border-0 shadow-card overflow-hidden">
      <CardContent className="p-0">
        <div className="h-1.5 bg-gradient-to-r from-success to-success/70" />
        <div className="p-5">
          <button
            className="w-full flex items-center justify-between"
            onClick={() => setExpanded(!expanded)}
          >
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-success to-success/70 flex items-center justify-center shadow-sm">
                <CheckSquare className="h-4.5 w-4.5 text-white" />
              </div>
              <div className="text-left">
                <h3 className="text-sm font-bold">Presença Rápida</h3>
                <p className="text-[11px] text-muted-foreground">
                  Marque a presença de hoje em poucos toques
                </p>
              </div>
            </div>
            {expanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
          </button>

          {expanded && (
            <div className="mt-4 space-y-3 animate-fade-in">
              {/* Turma selector */}
              <Select value={selectedTurma} onValueChange={setSelectedTurma}>
                <SelectTrigger className="h-10 rounded-xl">
                  <SelectValue placeholder="Selecione a turma" />
                </SelectTrigger>
                <SelectContent>
                  {turmas.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Quick actions */}
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 h-9 rounded-xl text-xs gap-1.5" onClick={() => markAll(true)}>
                  <CheckCheck className="h-3.5 w-3.5" /> Todos presentes
                </Button>
                <Button variant="outline" size="sm" className="flex-1 h-9 rounded-xl text-xs gap-1.5" onClick={() => markAll(false)}>
                  <XCircle className="h-3.5 w-3.5" /> Limpar
                </Button>
              </div>

              {/* Counter */}
              {total > 0 && (
                <div className="flex items-center justify-between text-xs text-muted-foreground px-1">
                  <span>{presentes} de {total} presentes</span>
                  <Badge variant="secondary" className="text-[10px] rounded-lg">
                    {total > 0 ? Math.round((presentes / total) * 100) : 0}%
                  </Badge>
                </div>
              )}

              {/* Student list - large touch targets for mobile */}
              <div className="space-y-1 max-h-64 overflow-y-auto">
                {catequizandos?.map((cat) => (
                  <label
                    key={cat.id}
                    className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors active:scale-[0.98] ${
                      presencaMap[cat.id]
                        ? "bg-success/10"
                        : "bg-muted/30 hover:bg-muted/50"
                    }`}
                  >
                    <Checkbox
                      checked={presencaMap[cat.id] ?? false}
                      onCheckedChange={(checked) => {
                        setPresencaMap((prev) => ({ ...prev, [cat.id]: !!checked }));
                      }}
                      className="h-5 w-5 rounded-md"
                    />
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      {cat.foto_url ? (
                        <img src={cat.foto_url} alt="" className="h-7 w-7 rounded-lg object-cover" />
                      ) : (
                        <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shrink-0">
                          <span className="text-[10px] font-bold text-white">{cat.nome[0]}</span>
                        </div>
                      )}
                      <span className="text-sm font-medium truncate">{cat.nome}</span>
                    </div>
                    {presencaMap[cat.id] && (
                      <Badge className="text-[9px] rounded-lg bg-success/15 text-success border-0 h-5">✓</Badge>
                    )}
                  </label>
                ))}
                {(!catequizandos || catequizandos.length === 0) && (
                  <div className="text-center py-6">
                    <Users className="h-6 w-6 text-muted-foreground/30 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">Nenhum catequizando nesta turma</p>
                  </div>
                )}
              </div>

              {/* Save button */}
              {total > 0 && (
                <Button
                  className="w-full h-11 rounded-xl gradient-primary text-white font-semibold"
                  onClick={handleSave}
                  disabled={savePresenca.isPending}
                >
                  {savePresenca.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  Salvar Presença de Hoje
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
