import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Edit2, Trash2, ChevronRight, BarChart3, Calendar } from "lucide-react";
import { getTipoColor, getStatusConfig, tipoLabels, getFrequency } from "@/lib/turma-helpers";

interface TurmaCardProps {
  turma: any;
  frequencyStats: Record<string, { total: number; present: number }> | undefined;
  onEdit: (turma: any) => void;
  onDelete: (id: string, nome: string, catCount: number) => void;
}

export function TurmaCard({ turma, frequencyStats, onEdit, onDelete }: TurmaCardProps) {
  const navigate = useNavigate();
  const tipoColor = getTipoColor(turma.tipo_catequese);
  const statusConfig = getStatusConfig(turma.status);
  const freq = getFrequency(turma.id, frequencyStats);
  const daysUntilSacramento = turma.data_sacramento ? Math.ceil((new Date(turma.data_sacramento).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;

  return (
    <Card 
      className="border-0 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 cursor-pointer group card-shine card-accent-top" 
      onClick={() => navigate(`/turmas/${turma.id}`)}
    >
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${tipoColor.gradient} flex items-center justify-center shrink-0 mt-0.5 shadow-sm group-hover:scale-105 transition-transform duration-300`}>
              <Users className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm truncate">{turma.nome}</h3>
                <Badge className={`text-[9px] rounded-lg px-1.5 py-0 h-4 border ${statusConfig.color}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot} mr-1`} />
                  {statusConfig.label}
                </Badge>
              </div>
              <Badge className={`text-[10px] mt-1.5 rounded-lg ${tipoColor.bg} ${tipoColor.text} border-0`}>
                {tipoLabels[turma.tipo_catequese] || turma.tipo_catequese}
              </Badge>
              <div className="flex flex-wrap gap-x-3 gap-y-1 mt-2 text-xs text-muted-foreground">
                {turma.faixa_etaria && <span>📅 {turma.faixa_etaria}</span>}
                {turma.dia_semana && <span>📆 {turma.dia_semana}</span>}
                {turma.horario && <span>🕐 {turma.horario}</span>}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button 
              onClick={(e) => { e.stopPropagation(); onEdit(turma); }} 
              className="p-2 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"
            >
              <Edit2 className="h-4 w-4" />
            </button>
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(turma.id, turma.nome, turma.catequizandos_count); }} 
              className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"
            >
              <Trash2 className="h-4 w-4" />
            </button>
            <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
        </div>

        {/* Stats row */}
        <div className="flex gap-3 mt-4 pt-3 border-t border-border/30">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Users className="h-3.5 w-3.5" />
            <span className="font-semibold text-foreground">{turma.catequizandos_count}</span> catequizandos
          </div>
          {freq !== null && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <BarChart3 className="h-3.5 w-3.5" />
              <span className={`font-semibold ${freq >= 75 ? "text-success" : freq >= 50 ? "text-secondary" : "text-destructive"}`}>{freq}%</span> frequência
            </div>
          )}
          {daysUntilSacramento !== null && daysUntilSacramento > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span className="font-semibold text-primary">{daysUntilSacramento}d</span> p/ sacramento
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
