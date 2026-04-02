import { useMemo } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Church, CalendarDays } from "lucide-react";
import { getTempoAtual, getProximosEventos, COR_LITURGICA } from "@/lib/calendario-liturgico";

export function CalendarioLiturgicoWidget() {
  const tempoAtual = useMemo(() => getTempoAtual(), []);
  const proximosEventos = useMemo(() => getProximosEventos(new Date(), 4), []);

  const corAtual = tempoAtual ? COR_LITURGICA[tempoAtual.cor] : null;

  return (
    <div className="space-y-3">
      {/* Tempo atual */}
      {tempoAtual && corAtual && (
        <div className={`rounded-xl p-3 ${corAtual.bg} border border-border/30`}>
          <div className="flex items-center gap-2 mb-1">
            <Church className={`h-4 w-4 ${corAtual.text}`} />
            <span className={`text-xs font-bold uppercase tracking-wide ${corAtual.text}`}>Tempo litúrgico atual</span>
          </div>
          <p className="text-sm font-bold">{tempoAtual.nome}</p>
          <div className="flex items-center gap-2 mt-1">
            <div className="h-3 w-3 rounded-full" style={{ backgroundColor: corAtual.hex }} />
            <span className="text-[11px] text-muted-foreground">Cor litúrgica: {corAtual.label}</span>
          </div>
        </div>
      )}

      {/* Próximos eventos */}
      {proximosEventos.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
            <CalendarDays className="h-3.5 w-3.5" />
            Próximos eventos litúrgicos
          </p>
          {proximosEventos.map((evento, i) => {
            const cor = COR_LITURGICA[evento.cor];
            return (
              <div key={i} className="flex items-center gap-2.5 py-1.5 px-2 rounded-lg hover:bg-muted/30 transition-colors">
                <div className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: cor.hex }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium truncate">{evento.nome}</p>
                  {evento.descricao && <p className="text-[10px] text-muted-foreground truncate">{evento.descricao}</p>}
                </div>
                <Badge variant="outline" className="text-[10px] px-1.5 py-0 shrink-0 border-border/40">
                  {format(evento.data, "dd MMM", { locale: ptBR })}
                </Badge>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
