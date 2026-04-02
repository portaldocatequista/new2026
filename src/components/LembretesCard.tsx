import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  Bell, Gift, CalendarDays, CheckSquare, AlertCircle,
  ChevronRight, Clock,
} from "lucide-react";
import { parseISO, differenceInDays, format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Link } from "react-router-dom";

interface Lembrete {
  id: string;
  tipo: "aniversario" | "evento" | "tarefa" | "alerta";
  titulo: string;
  detalhe: string;
  urgencia: "hoje" | "amanha" | "semana" | "info";
  link: string;
  icon: typeof Bell;
  cor: string;
  corBg: string;
}

interface LembretesCardProps {
  allCatequizandos: any[] | undefined;
  agenda: any[] | undefined;
  tarefasPendentes: number;
}

export function LembretesCard({ allCatequizandos, agenda, tarefasPendentes }: LembretesCardProps) {
  const lembretes = useMemo(() => {
    const items: Lembrete[] = [];
    const now = new Date();
    const thisYear = now.getFullYear();

    // Aniversários próximos (próximos 7 dias)
    (allCatequizandos || []).forEach((c: any) => {
      if (!c.data_nascimento) return;
      const birth = parseISO(c.data_nascimento);
      const birthdayThisYear = new Date(thisYear, birth.getMonth(), birth.getDate());
      const diff = differenceInDays(birthdayThisYear, now);

      if (diff >= 0 && diff <= 7) {
        const urgencia = diff === 0 ? "hoje" : diff === 1 ? "amanha" : "semana";
        const age = thisYear - birth.getFullYear();
        items.push({
          id: `aniv-${c.id}`,
          tipo: "aniversario",
          titulo: `🎂 ${c.nome} faz ${age} anos`,
          detalhe: diff === 0 ? "Hoje!" : diff === 1 ? "Amanhã" : `em ${diff} dias (${format(birthdayThisYear, "dd/MM")})`,
          urgencia,
          link: c.turma_id ? `/turmas/${c.turma_id}` : "/turmas",
          icon: Gift,
          cor: "text-secondary",
          corBg: "bg-secondary/10",
        });
      }
    });

    // Eventos próximos (próximos 3 dias)
    (agenda || []).forEach((a: any) => {
      const eventDate = parseISO(a.data);
      const diff = differenceInDays(eventDate, now);

      if (diff >= 0 && diff <= 3) {
        const urgencia = diff === 0 ? "hoje" : diff === 1 ? "amanha" : "semana";
        items.push({
          id: `ev-${a.id}`,
          tipo: "evento",
          titulo: a.titulo,
          detalhe: diff === 0
            ? `Hoje${a.horario ? ` às ${a.horario.slice(0, 5)}` : ""}`
            : diff === 1
            ? `Amanhã${a.horario ? ` às ${a.horario.slice(0, 5)}` : ""}`
            : `${format(eventDate, "dd/MM")}${a.horario ? ` às ${a.horario.slice(0, 5)}` : ""}`,
          urgencia,
          link: "/organizacao",
          icon: CalendarDays,
          cor: "text-primary",
          corBg: "bg-primary/10",
        });
      }
    });

    // Tarefas pendentes
    if (tarefasPendentes > 0) {
      items.push({
        id: "tarefas-pendentes",
        tipo: "tarefa",
        titulo: `${tarefasPendentes} tarefa${tarefasPendentes > 1 ? "s" : ""} pendente${tarefasPendentes > 1 ? "s" : ""}`,
        detalhe: "Verifique sua organização",
        urgencia: "info",
        link: "/organizacao",
        icon: CheckSquare,
        cor: "text-destructive",
        corBg: "bg-destructive/10",
      });
    }

    // Sort: hoje > amanha > semana > info
    const order = { hoje: 0, amanha: 1, semana: 2, info: 3 };
    items.sort((a, b) => order[a.urgencia] - order[b.urgencia]);

    return items;
  }, [allCatequizandos, agenda, tarefasPendentes]);

  if (lembretes.length === 0) return null;

  const urgenciaBadge = (urgencia: Lembrete["urgencia"]) => {
    switch (urgencia) {
      case "hoje":
        return <Badge className="text-[8px] rounded-lg h-4 bg-destructive text-white border-0 animate-pulse">Hoje</Badge>;
      case "amanha":
        return <Badge className="text-[8px] rounded-lg h-4 bg-secondary text-white border-0">Amanhã</Badge>;
      case "semana":
        return <Badge variant="outline" className="text-[8px] rounded-lg h-4 border-primary/30 text-primary">Esta semana</Badge>;
      default:
        return null;
    }
  };

  return (
    <Card className="shadow-card border-0 overflow-hidden">
      <CardContent className="p-0">
        <div className="h-1.5 bg-gradient-to-r from-destructive/70 via-secondary to-primary" />
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-destructive/70 to-secondary flex items-center justify-center">
                <Bell className="h-4 w-4 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Lembretes</h3>
                <p className="text-[10px] text-muted-foreground">Coisas que precisam de atenção</p>
              </div>
            </div>
            <Badge variant="secondary" className="text-[10px] rounded-lg">
              {lembretes.length} {lembretes.length === 1 ? "lembrete" : "lembretes"}
            </Badge>
          </div>

          <div className="space-y-2">
            {lembretes.map((item, i) => {
              const Icon = item.icon;
              return (
                <Link key={item.id} to={item.link}>
                  <motion.div
                    className={`flex items-center gap-3 p-3 rounded-xl transition-colors cursor-pointer group ${
                      item.urgencia === "hoje"
                        ? "bg-destructive/5 ring-1 ring-destructive/15"
                        : "bg-muted/30 hover:bg-muted/50"
                    }`}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <div className={`h-9 w-9 rounded-xl ${item.corBg} flex items-center justify-center shrink-0`}>
                      <Icon className={`h-4 w-4 ${item.cor}`} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold truncate">{item.titulo}</p>
                        {urgenciaBadge(item.urgencia)}
                      </div>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{item.detalhe}</p>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
