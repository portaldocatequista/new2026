import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  CalendarDays, Gift, AlertTriangle, CheckCircle2, ChevronRight,
  TrendingUp, Clock, Zap,
} from "lucide-react";
import { Link } from "react-router-dom";
import { parseISO, differenceInDays, format, startOfWeek, endOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";

interface WeeklySummaryProps {
  turmas: any[] | undefined;
  allCatequizandos: any[] | undefined;
  realizados: any[] | undefined;
  agenda: any[] | undefined;
  tarefasPendentes: number;
}

export function WeeklySummary({ turmas, allCatequizandos, realizados, agenda, tarefasPendentes }: WeeklySummaryProps) {
  const { weekStart, weekEnd, now } = useMemo(() => {
    const n = new Date();
    return { now: n, weekStart: startOfWeek(n, { weekStartsOn: 0 }), weekEnd: endOfWeek(n, { weekStartsOn: 0 }) };
  }, []);

  // Encontros this week
  const encontrosSemana = useMemo(() => {
    return (realizados || []).filter((r: any) => {
      const d = parseISO(r.data);
      return d >= weekStart && d <= weekEnd;
    });
  }, [realizados]);

  // Agenda events this week
  const eventosSemana = useMemo(() => {
    return (agenda || []).filter((a: any) => {
      const d = parseISO(a.data);
      return d >= weekStart && d <= weekEnd;
    });
  }, [agenda]);

  // Aniversariantes this week
  const aniversariantesSemana = useMemo(() => {
    if (!allCatequizandos) return [];
    const thisYear = now.getFullYear();
    return allCatequizandos.filter((c: any) => {
      if (!c.data_nascimento) return false;
      const birth = parseISO(c.data_nascimento);
      const birthdayThisYear = new Date(thisYear, birth.getMonth(), birth.getDate());
      const diff = differenceInDays(birthdayThisYear, now);
      return diff >= 0 && diff <= 7;
    });
  }, [allCatequizandos]);

  // Turmas with low attendance (mock check - turmas that had encontros but we show as insight)
  const turmasComEncontro = useMemo(() => {
    const turmaIds = new Set(encontrosSemana.map((r: any) => r.turma_id));
    return (turmas || []).filter((t) => turmaIds.has(t.id));
  }, [encontrosSemana, turmas]);

  const items = [
    {
      show: eventosSemana.length > 0,
      icon: CalendarDays,
      color: "text-primary",
      bg: "bg-primary/10",
      text: `${eventosSemana.length} evento${eventosSemana.length !== 1 ? "s" : ""} agendado${eventosSemana.length !== 1 ? "s" : ""}`,
      detail: eventosSemana[0]?.titulo,
      link: "/organizacao",
    },
    {
      show: encontrosSemana.length > 0,
      icon: CheckCircle2,
      color: "text-success",
      bg: "bg-success/10",
      text: `${encontrosSemana.length} encontro${encontrosSemana.length !== 1 ? "s" : ""} realizado${encontrosSemana.length !== 1 ? "s" : ""}`,
      detail: turmasComEncontro.map((t) => t.nome).join(", "),
      link: "/encontros",
    },
    {
      show: aniversariantesSemana.length > 0,
      icon: Gift,
      color: "text-secondary",
      bg: "bg-secondary/10",
      text: `${aniversariantesSemana.length} aniversariante${aniversariantesSemana.length !== 1 ? "s" : ""} esta semana`,
      detail: aniversariantesSemana.map((c: any) => c.nome.split(" ")[0]).slice(0, 3).join(", "),
      link: "/turmas",
    },
    {
      show: tarefasPendentes > 0,
      icon: AlertTriangle,
      color: "text-destructive",
      bg: "bg-destructive/10",
      text: `${tarefasPendentes} tarefa${tarefasPendentes !== 1 ? "s" : ""} pendente${tarefasPendentes !== 1 ? "s" : ""}`,
      detail: "Verifique sua organização",
      link: "/organizacao",
    },
  ].filter((item) => item.show);

  const isEmpty = items.length === 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.4 }}
    >
      <Card className="border-0 shadow-card overflow-hidden card-shine">
        <CardContent className="p-0">
          <div className="h-1 bg-gradient-to-r from-primary via-secondary to-accent" />
          <div className="p-4 md:p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Zap className="h-3.5 w-3.5 text-white" />
                </div>
                <h3 className="font-bold text-sm">Resumo da semana</h3>
              </div>
              <Badge variant="secondary" className="text-[10px] rounded-lg">
                {format(weekStart, "dd/MM")} — {format(weekEnd, "dd/MM")}
              </Badge>
            </div>

            {isEmpty ? (
              <div className="flex items-center gap-3 p-4 rounded-xl bg-muted/30 text-center">
                <div className="h-9 w-9 rounded-xl bg-success/10 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="h-4 w-4 text-success" />
                </div>
                <div className="min-w-0 flex-1 text-left">
                  <p className="text-sm font-semibold">Semana tranquila! ✨</p>
                  <p className="text-[11px] text-muted-foreground">Nenhum evento, encontro ou aniversário esta semana</p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {items.map((item, i) => {
                  const Icon = item.icon;
                  return (
                    <Link key={i} to={item.link}>
                      <motion.div
                        className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-all cursor-pointer group"
                        initial={{ opacity: 0, x: -5 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                      >
                        <div className={`h-9 w-9 rounded-xl ${item.bg} flex items-center justify-center shrink-0`}>
                          <Icon className={`h-4 w-4 ${item.color}`} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold">{item.text}</p>
                          {item.detail && (
                            <p className="text-[11px] text-muted-foreground truncate">{item.detail}</p>
                          )}
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
