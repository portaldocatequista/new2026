import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/contexts/AuthContext";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/motion";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { WelcomeHero } from "@/components/WelcomeHero";
import { WeeklySummary } from "@/components/WeeklySummary";
import { ParishStats } from "@/components/ParishStats";
import { JornadaCatequista } from "@/components/JornadaCatequista";

import { AtividadeFeed } from "@/components/AtividadeFeed";
import { LembretesCard } from "@/components/LembretesCard";
import {
  Users, BookOpen, CalendarDays, MessageCircle, Gift,
  CheckSquare, ClipboardList, ChevronRight, Clock, Sparkles,
  AlertTriangle, Heart,
} from "lucide-react";
import { CalendarioLiturgicoWidget } from "@/components/CalendarioLiturgicoWidget";
import { OnboardingChecklist } from "@/components/OnboardingChecklist";
import { PresencaRapida } from "@/components/PresencaRapida";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useTurmas, useAllCatequizandos } from "@/hooks/useTurmas";
import { useEncontrosRealizados } from "@/hooks/useEncontros";
import { useChecklist, useAgenda } from "@/hooks/useOrganizacao";
import { useProfile } from "@/hooks/useProfile";

import { parseISO, format, differenceInDays, startOfWeek, endOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";

const quickActions = [
  { title: "Minhas Turmas", description: "Gerencie turmas e catequizandos", icon: Users, href: "/turmas", gradient: "from-primary to-primary/70" },
  { title: "Materiais Prontos", description: "Biblioteca de recursos", icon: BookOpen, href: "/materiais", gradient: "from-secondary to-secondary/70" },
  { title: "Encontros", description: "Roteiros e registros", icon: CalendarDays, href: "/encontros", gradient: "from-accent to-accent/70" },
  { title: "Organização", description: "Agenda e planejamento", icon: ClipboardList, href: "/organizacao", gradient: "from-success to-success/70" },
  { title: "Comunidade", description: "Troque experiências", icon: MessageCircle, href: "/comunidade", gradient: "from-primary/80 to-accent/80" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const nome = user?.user_metadata?.nome || user?.user_metadata?.full_name || "Catequista";

  const { data: turmas } = useTurmas();
  const { data: allCatequizandos } = useAllCatequizandos();
  const { data: realizados } = useEncontrosRealizados();
  const { data: checklist } = useChecklist();
  const { data: agenda } = useAgenda();
  const { data: profile } = useProfile();

  const totalCatequizandos = allCatequizandos?.length || 0;
  const totalRealizados = realizados?.length || 0;
  const totalTurmas = turmas?.length || 0;
  const currentMonth = useMemo(() => new Date().getMonth(), []);

  const aniversariantesList = useMemo(() => {
    if (!allCatequizandos) return [];
    return allCatequizandos
      .filter((c: any) => c.data_nascimento && parseISO(c.data_nascimento).getMonth() === currentMonth)
      .sort((a: any, b: any) => parseISO(a.data_nascimento).getDate() - parseISO(b.data_nascimento).getDate());
  }, [allCatequizandos, currentMonth]);

  const aniversariantesSemana = useMemo(() => {
    if (!allCatequizandos) return [];
    const now = new Date();
    const thisYear = now.getFullYear();
    return allCatequizandos.filter((c: any) => {
      if (!c.data_nascimento) return false;
      const birth = parseISO(c.data_nascimento);
      const birthdayThisYear = new Date(thisYear, birth.getMonth(), birth.getDate());
      const diff = differenceInDays(birthdayThisYear, now);
      return diff >= 0 && diff <= 7;
    });
  }, [allCatequizandos]);

  const tarefasPendentes = checklist?.filter((c) => !c.concluido)?.length || 0;

  const today = useMemo(() => new Date().toISOString().split("T")[0], []);

  const proximosEventos = useMemo(() => {
    if (!agenda) return [];
    const now = new Date();
    return (agenda as any[])
      .filter((a) => {
        const diff = differenceInDays(parseISO(a.data), now);
        return diff >= 0 && diff <= 7;
      })
      .slice(0, 4);
  }, [agenda]);

  const stats = [
    { label: "Turmas", value: totalTurmas, icon: Users, gradient: "from-primary to-primary/70" },
    { label: "Catequizandos", value: totalCatequizandos, icon: Users, gradient: "from-accent to-accent/70" },
    { label: "Encontros", value: totalRealizados, icon: CalendarDays, gradient: "from-secondary to-secondary/70" },
    { label: "Tarefas pendentes", value: tarefasPendentes, icon: CheckSquare, gradient: "from-success to-success/70" },
  ];

  return (
    <PageTransition><div className="space-y-8 max-w-5xl mx-auto">
      {/* Onboarding checklist for new users */}
      <OnboardingChecklist />

      {/* ── 1. Welcome Hero with saint, quote, stats ── */}
      <WelcomeHero
        nome={nome}
        totalCatequizandos={totalCatequizandos}
        totalTurmas={totalTurmas}
        totalRealizados={totalRealizados}
      />

      {/* ── 2. Weekly Summary ── */}
      <WeeklySummary
        turmas={turmas}
        allCatequizandos={allCatequizandos}
        realizados={realizados}
        agenda={agenda}
        tarefasPendentes={tarefasPendentes}
      />

      {/* Stats */}
      <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-4">
        {stats.map((stat) => (
          <StaggerItem key={stat.label}>
            <Card className="shadow-card hover:shadow-card-hover transition-all duration-300 hover:-translate-y-1 border-0 overflow-hidden card-shine card-accent-top h-full">
              <CardContent className="p-3 md:p-5">
                <div className="flex items-center gap-2 md:gap-0 md:flex-col md:items-start">
                  <div className={`h-8 w-8 md:h-10 md:w-10 rounded-lg md:rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center mb-0 md:mb-3 shadow-sm`}>
                    <stat.icon className="h-4 w-4 md:h-5 md:w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-2xl md:text-3xl font-bold tracking-tight">
                      <AnimatedCounter value={stat.value} />
                    </p>
                    <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5 md:mt-1 font-medium">{stat.label}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>
        ))}
      </StaggerContainer>

      {/* ── Jornada da Catequista ── */}
      <JornadaCatequista
        nome={profile?.nome || nome}
        avatarUrl={profile?.avatar_url}
        genero={profile?.genero}
        totalTurmas={totalTurmas}
        totalCatequizandos={totalCatequizandos}
        totalRealizados={totalRealizados}
      />

      {/* ── 3. Parish Stats (charts) ── */}
      <ParishStats
        turmas={turmas}
        allCatequizandos={allCatequizandos}
        realizados={realizados}
      />

      {/* ── 4. Lembretes ── */}
      <LembretesCard
        allCatequizandos={allCatequizandos}
        agenda={agenda}
        tarefasPendentes={tarefasPendentes}
      />

      {/* Atividade Recente movida para depois de Presença Rápida */}

      {/* Próximos eventos + Aniversariantes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Próximos eventos */}
        <Card className="shadow-card border-0 overflow-hidden">
          <CardContent className="p-0">
            <div className="h-1.5 gradient-primary" />
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl gradient-primary flex items-center justify-center">
                    <Clock className="h-4 w-4 text-white" />
                  </div>
                  <h3 className="font-bold text-sm">Próximos eventos</h3>
                </div>
                <Button size="sm" variant="ghost" className="text-xs rounded-lg" asChild>
                  <Link to="/organizacao">Ver todos <ChevronRight className="h-3 w-3 ml-1" /></Link>
                </Button>
              </div>
              {proximosEventos.length > 0 ? (
                <div className="space-y-2">
                  {proximosEventos.map((ev: any) => {
                    const isToday = ev.data === today;
                    return (
                      <div key={ev.id} className={`flex items-center gap-3 p-3 rounded-xl transition-colors ${isToday ? "bg-primary/5 ring-1 ring-primary/20" : "bg-muted/30"}`}>
                        <div className="text-center shrink-0 w-11">
                          <p className="text-lg font-bold leading-none">{parseISO(ev.data).getDate()}</p>
                          <p className="text-[10px] text-muted-foreground uppercase">{format(parseISO(ev.data), "MMM", { locale: ptBR })}</p>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold truncate">{ev.titulo}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            {ev.horario && <span className="text-[11px] text-muted-foreground">{ev.horario}</span>}
                            <Badge variant="secondary" className="text-[9px] rounded-lg capitalize h-4">{ev.tipo}</Badge>
                            {isToday && <Badge className="text-[9px] rounded-lg h-4 gradient-primary text-white border-0">Hoje</Badge>}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-sm text-muted-foreground mb-3">Nenhum evento nos próximos 7 dias</p>
                  <Button size="sm" className="rounded-xl gradient-primary text-white" asChild>
                    <Link to="/organizacao">Agendar evento</Link>
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Aniversariantes do mês */}
        <Card className="shadow-card border-0 overflow-hidden">
          <CardContent className="p-0">
            <div className="h-1.5 bg-gradient-to-r from-secondary to-secondary/70" />
            <div className="p-5">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center">
                    <Gift className="h-4 w-4 text-white" />
                  </div>
                  <h3 className="font-bold text-sm">Aniversariantes do mês</h3>
                  {aniversariantesList.length > 0 && (
                    <Badge variant="secondary" className="text-[10px] rounded-lg">{aniversariantesList.length}</Badge>
                  )}
                </div>
                <Button size="sm" variant="ghost" className="text-xs rounded-lg" asChild>
                  <Link to="/turmas">Ver todos <ChevronRight className="h-3 w-3 ml-1" /></Link>
                </Button>
              </div>
              {aniversariantesList.length > 0 ? (
                <div className="space-y-2">
                  {aniversariantesList.slice(0, 5).map((cat: any) => {
                    const birthDate = parseISO(cat.data_nascimento);
                    const age = new Date().getFullYear() - birthDate.getFullYear();
                    const isThisWeek = aniversariantesSemana.some((a: any) => a.id === cat.id);
                    const isBirthdayToday = birthDate.getDate() === new Date().getDate() && birthDate.getMonth() === new Date().getMonth();
                    return (
                      <div key={cat.id} className={`flex items-center gap-3 p-2.5 rounded-xl transition-colors ${isBirthdayToday ? "bg-secondary/10 ring-1 ring-secondary/30" : isThisWeek ? "bg-secondary/5" : "bg-muted/30"}`}>
                        {cat.foto_url ? (
                          <img src={cat.foto_url} alt={cat.nome} className="h-8 w-8 rounded-xl object-cover shadow-sm" />
                        ) : (
                          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center shrink-0">
                            <span className="text-xs font-bold text-white">{cat.nome.charAt(0)}</span>
                          </div>
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <p className="text-sm font-semibold truncate">{cat.nome}</p>
                            {isBirthdayToday && <Badge className="text-[8px] rounded-lg h-4 bg-secondary text-white border-0">Hoje! 🎉</Badge>}
                            {isThisWeek && !isBirthdayToday && <Badge variant="outline" className="text-[8px] rounded-lg h-4 border-secondary/40 text-secondary">Esta semana</Badge>}
                          </div>
                          <p className="text-[11px] text-muted-foreground">
                            {format(birthDate, "dd 'de' MMMM", { locale: ptBR })} — {age} anos
                            {cat.turmas?.nome && <span className="ml-1">• {cat.turmas.nome}</span>}
                          </p>
                        </div>
                        <span className="text-lg shrink-0">🎂</span>
                      </div>
                    );
                  })}
                  {aniversariantesList.length > 5 && (
                    <p className="text-xs text-muted-foreground text-center pt-1">+{aniversariantesList.length - 5} mais</p>
                  )}
                </div>
              ) : (
                <div className="text-center py-6">
                  <Gift className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Nenhum aniversariante este mês</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Encontros esta semana alert */}
      {(() => {
        const now = new Date();
        const weekStart = startOfWeek(now, { weekStartsOn: 0 });
        const weekEnd = endOfWeek(now, { weekStartsOn: 0 });
        const turmasComEncontroSemana = (realizados || []).filter((r: any) => {
          const d = parseISO(r.data);
          return d >= weekStart && d <= weekEnd;
        });
        const turmasPendentes = (turmas || []).filter((t) =>
          turmasComEncontroSemana.some((r: any) => r.turma_id === t.id)
        );
        
        if (turmasPendentes.length === 0) return null;
        
        return (
          <Card className="shadow-card border-0 overflow-hidden">
            <CardContent className="p-0">
              <div className="h-1.5 bg-gradient-to-r from-secondary to-destructive/70" />
              <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-secondary to-destructive/70 flex items-center justify-center">
                    <AlertTriangle className="h-4 w-4 text-white" />
                  </div>
                  <h3 className="font-bold text-sm">Encontros esta semana</h3>
                  <Badge variant="secondary" className="text-[10px] rounded-lg">{turmasPendentes.length}</Badge>
                </div>
                <div className="space-y-2">
                  {turmasPendentes.slice(0, 3).map((t) => {
                    const encontro = turmasComEncontroSemana.find((r: any) => r.turma_id === t.id);
                    return (
                      <Link key={t.id} to={`/turmas/${t.id}`}>
                        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer">
                          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shrink-0">
                            <Users className="h-4 w-4 text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate">{t.nome}</p>
                            <p className="text-[11px] text-muted-foreground">
                              {encontro && format(parseISO(encontro.data), "dd/MM")} — {(encontro as any)?.tema_trabalhado || "Encontro registrado"}
                            </p>
                          </div>
                          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })()}

      {/* Presença Rápida */}
      <PresencaRapida />

      {/* ── Atividade Recente ── */}
      <AtividadeFeed
        turmas={turmas}
        allCatequizandos={allCatequizandos}
        realizados={realizados}
      />

      {/* Calendário Litúrgico */}
      <Card className="shadow-card border-0 overflow-hidden">
        <CardContent className="p-0">
          <div className="h-1.5 gradient-warm" />
          <div className="p-5">
            <CalendarioLiturgicoWidget />
          </div>
        </CardContent>
      </Card>

      {/* Quick actions */}
      <div>
        <h2 className="text-lg font-bold mb-4">Acesso rápido</h2>
        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" delay={0.06}>
          {quickActions.map((action) => (
            <StaggerItem key={action.title}>
              <Link to={action.href}>
               <Card className="shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 cursor-pointer group border-0 overflow-hidden card-shine card-accent-top">
                  <CardContent className="p-5 flex items-center gap-4">
                    <motion.div
                      className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${action.gradient} flex items-center justify-center shrink-0 shadow-sm`}
                      whileHover={{ scale: 1.08, rotate: 3 }}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                    >
                      <action.icon className="h-6 w-6 text-white" />
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm">{action.title}</h3>
                      <p className="text-xs text-muted-foreground mt-0.5">{action.description}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-300 shrink-0" />
                  </CardContent>
                </Card>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </div></PageTransition>
  );
}
