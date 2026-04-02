import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  Activity, Users, CalendarDays, CheckSquare, UserPlus,
  ClipboardCheck, BookOpen, ChevronRight,
} from "lucide-react";
import { parseISO, formatDistanceToNow, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "react-router-dom";

interface AtividadeItem {
  id: string;
  tipo: "encontro" | "catequizando" | "presenca" | "turma";
  titulo: string;
  detalhe?: string;
  data: string;
  link?: string;
  icon: typeof Activity;
  cor: string;
  corBg: string;
}

interface AtividadeFeedProps {
  turmas: any[] | undefined;
  allCatequizandos: any[] | undefined;
  realizados: any[] | undefined;
}

export function AtividadeFeed({ turmas, allCatequizandos, realizados }: AtividadeFeedProps) {
  const atividades = useMemo(() => {
    const items: AtividadeItem[] = [];

    // Encontros realizados
    (realizados || []).forEach((r: any) => {
      items.push({
        id: `encontro-${r.id}`,
        tipo: "encontro",
        titulo: r.tema_trabalhado || "Encontro realizado",
        detalhe: r.turmas?.nome || "Turma",
        data: r.data || r.created_at,
        link: `/encontros`,
        icon: CalendarDays,
        cor: "text-primary",
        corBg: "bg-primary/10",
      });
    });

    // Catequizandos cadastrados
    (allCatequizandos || []).forEach((c: any) => {
      items.push({
        id: `cat-${c.id}`,
        tipo: "catequizando",
        titulo: `${c.nome} cadastrado(a)`,
        detalhe: c.turmas?.nome || "Turma",
        data: c.created_at,
        link: c.turma_id ? `/turmas/${c.turma_id}` : "/turmas",
        icon: UserPlus,
        cor: "text-accent",
        corBg: "bg-accent/10",
      });
    });

    // Turmas criadas
    (turmas || []).forEach((t: any) => {
      items.push({
        id: `turma-${t.id}`,
        tipo: "turma",
        titulo: `Turma "${t.nome}" criada`,
        detalhe: `${t.tipo_catequese || ""} • ${t.faixa_etaria || ""}`,
        data: t.created_at,
        link: `/turmas/${t.id}`,
        icon: Users,
        cor: "text-success",
        corBg: "bg-success/10",
      });
    });

    // Sort by date descending
    items.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());

    return items.slice(0, 20);
  }, [turmas, allCatequizandos, realizados]);

  if (atividades.length === 0) return null;

  return (
    <Card className="shadow-card border-0 overflow-hidden">
      <CardContent className="p-0">
        <div className="h-1.5 bg-gradient-to-r from-accent to-primary" />
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-accent to-primary flex items-center justify-center">
                <Activity className="h-4 w-4 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Atividade recente</h3>
                <p className="text-[10px] text-muted-foreground">Últimas ações na plataforma</p>
              </div>
            </div>
            <Badge variant="secondary" className="text-[10px] rounded-lg">
              {atividades.length} itens
            </Badge>
          </div>

          <div className="space-y-1 max-h-[400px] overflow-y-auto scrollbar-hide pr-1">
            {atividades.map((item, i) => {
              const Icon = item.icon;
              const timeAgo = (() => {
                try {
                  return formatDistanceToNow(parseISO(item.data), {
                    addSuffix: true,
                    locale: ptBR,
                  });
                } catch {
                  return "";
                }
              })();

              const content = (
                <motion.div
                  className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-muted/40 transition-colors group cursor-pointer"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                >
                  {/* Timeline dot */}
                  <div className="flex flex-col items-center shrink-0">
                    <div className={`h-8 w-8 rounded-lg ${item.corBg} flex items-center justify-center`}>
                      <Icon className={`h-4 w-4 ${item.cor}`} />
                    </div>
                    {i < atividades.length - 1 && (
                      <div className="w-px h-3 bg-border mt-1" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">{item.titulo}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      {item.detalhe && (
                        <span className="text-[10px] text-muted-foreground truncate">{item.detalhe}</span>
                      )}
                      <span className="text-[10px] text-muted-foreground/60">• {timeAgo}</span>
                    </div>
                  </div>

                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                </motion.div>
              );

              return item.link ? (
                <Link key={item.id} to={item.link}>{content}</Link>
              ) : (
                <div key={item.id}>{content}</div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
