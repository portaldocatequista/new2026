import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, AlertTriangle, Award } from "lucide-react";

interface TurmaProgressProps {
  totalEncontrosRealizados: number;
  totalEncontrosPrevistos?: number;
  frequenciaMedia: number;
  catequizandosBaixaPresenca: { nome: string; freq: number }[];
  sacramentoStats?: { tipo: string; label: string; pendentes: number; concluidos: number }[];
}

export function TurmaProgress({
  totalEncontrosRealizados,
  totalEncontrosPrevistos = 30,
  frequenciaMedia,
  catequizandosBaixaPresenca,
  sacramentoStats,
}: TurmaProgressProps) {
  const progressPct = Math.min(100, Math.round((totalEncontrosRealizados / totalEncontrosPrevistos) * 100));

  return (
    <div className="space-y-3">
      {/* Progress bar */}
      <Card className="border-0 shadow-card overflow-hidden">
        <CardContent className="p-4">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold">Progresso da Turma</h4>
              <p className="text-[10px] text-muted-foreground">
                {totalEncontrosRealizados} de ~{totalEncontrosPrevistos} encontros realizados
              </p>
            </div>
            <Badge
              variant="secondary"
              className={`text-[10px] rounded-lg ${
                progressPct >= 75 ? "bg-success/15 text-success" :
                progressPct >= 40 ? "bg-secondary/15 text-secondary" :
                "bg-muted text-muted-foreground"
              }`}
            >
              {progressPct}%
            </Badge>
          </div>
          <Progress value={progressPct} className="h-2" />
          <div className="flex justify-between mt-1.5">
            <span className="text-[10px] text-muted-foreground">Frequência média: {frequenciaMedia}%</span>
          </div>
        </CardContent>
      </Card>

      {/* Low attendance alerts */}
      {catequizandosBaixaPresenca.length > 0 && (
        <Card className="border-0 shadow-card border-l-4 border-l-destructive/40">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2.5">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <h4 className="text-xs font-bold text-destructive">
                Atenção: Presença baixa ({catequizandosBaixaPresenca.length})
              </h4>
            </div>
            <div className="space-y-1.5">
              {catequizandosBaixaPresenca.slice(0, 5).map((cat) => (
                <div key={cat.nome} className="flex items-center justify-between text-xs">
                  <span className="truncate">{cat.nome}</span>
                  <Badge className="text-[9px] rounded-lg bg-destructive/10 text-destructive border-0">
                    {cat.freq}%
                  </Badge>
                </div>
              ))}
              {catequizandosBaixaPresenca.length > 5 && (
                <p className="text-[10px] text-muted-foreground text-center mt-1">
                  +{catequizandosBaixaPresenca.length - 5} mais
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Sacramento checklist */}
      {sacramentoStats && sacramentoStats.length > 0 && (
        <Card className="border-0 shadow-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Award className="h-4 w-4 text-primary" />
              <h4 className="text-xs font-bold">Sacramentos</h4>
            </div>
            <div className="space-y-2">
              {sacramentoStats.map((s) => {
                const total = s.pendentes + s.concluidos;
                const pct = total > 0 ? Math.round((s.concluidos / total) * 100) : 0;
                return (
                  <div key={s.tipo}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="font-medium">{s.label}</span>
                      <span className="text-muted-foreground">{s.concluidos}/{total}</span>
                    </div>
                    <Progress value={pct} className="h-1.5" />
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
