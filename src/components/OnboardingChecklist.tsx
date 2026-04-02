import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Users, BookOpen, CalendarDays, CheckCircle2, Circle, X,
  Sparkles, ChevronRight, PartyPopper,
} from "lucide-react";
import { useTurmas } from "@/hooks/useTurmas";
import { useEncontros } from "@/hooks/useEncontros";
import { useFavoritos } from "@/hooks/useMateriais";

const ONBOARDING_KEY = "onboarding-dismissed";

interface Step {
  id: string;
  title: string;
  description: string;
  icon: any;
  href: string;
  check: () => boolean;
  gradient: string;
}

export function OnboardingChecklist() {
  const [dismissed, setDismissed] = useState(() => {
    try { return localStorage.getItem(ONBOARDING_KEY) === "true"; } catch { return false; }
  });

  const { data: turmas } = useTurmas();
  const { data: encontros } = useEncontros();
  const { data: favoritos } = useFavoritos();

  const steps: Step[] = [
    {
      id: "turma",
      title: "Crie sua primeira turma",
      description: "Cadastre uma turma e adicione seus catequizandos",
      icon: Users,
      href: "/turmas",
      check: () => (turmas?.length || 0) > 0,
      gradient: "from-primary to-primary/70",
    },
    {
      id: "material",
      title: "Explore os materiais",
      description: "Navegue pela biblioteca e favorite os que gostar",
      icon: BookOpen,
      href: "/materiais",
      check: () => (favoritos?.length || 0) > 0,
      gradient: "from-secondary to-secondary/70",
    },
    {
      id: "encontro",
      title: "Planeje um encontro",
      description: "Crie um roteiro para o próximo encontro catequético",
      icon: CalendarDays,
      href: "/encontros",
      check: () => (encontros?.length || 0) > 0,
      gradient: "from-accent to-accent/70",
    },
  ];

  const completedCount = steps.filter((s) => s.check()).length;
  const allDone = completedCount === steps.length;
  const progress = Math.round((completedCount / steps.length) * 100);

  useEffect(() => {
    if (allDone && !dismissed) {
      const timer = setTimeout(() => {
        setDismissed(true);
        try { localStorage.setItem(ONBOARDING_KEY, "true"); } catch {}
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [allDone, dismissed]);

  if (dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try { localStorage.setItem(ONBOARDING_KEY, "true"); } catch {}
  };

  return (
    <Card className="border-0 shadow-card overflow-hidden animate-fade-in">
      <CardContent className="p-0">
        <div className="h-1.5 gradient-primary" />
        <div className="p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl gradient-primary flex items-center justify-center shadow-sm">
                {allDone ? <PartyPopper className="h-4.5 w-4.5 text-white" /> : <Sparkles className="h-4.5 w-4.5 text-white" />}
              </div>
              <div>
                <h3 className="text-sm font-bold">
                  {allDone ? "Parabéns! Tudo pronto! 🎉" : "Primeiros passos"}
                </h3>
                <p className="text-[11px] text-muted-foreground">
                  {allDone ? "Você completou todas as etapas!" : `${completedCount} de ${steps.length} concluídos`}
                </p>
              </div>
            </div>
            <button
              onClick={handleDismiss}
              className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              title="Fechar"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <Progress value={progress} className="h-1.5 mb-4" />

          <div className="space-y-2">
            {steps.map((step) => {
              const done = step.check();
              return (
                <Link
                  key={step.id}
                  to={step.href}
                  className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group ${
                    done
                      ? "bg-success/5 hover:bg-success/10"
                      : "bg-muted/30 hover:bg-muted/50"
                  }`}
                >
                  <div className={`h-8 w-8 rounded-lg flex items-center justify-center shrink-0 ${
                    done
                      ? "bg-success/15"
                      : `bg-gradient-to-br ${step.gradient}`
                  }`}>
                    {done ? (
                      <CheckCircle2 className="h-4 w-4 text-success" />
                    ) : (
                      <step.icon className="h-4 w-4 text-white" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs font-semibold ${done ? "line-through text-muted-foreground" : ""}`}>
                      {step.title}
                    </p>
                    <p className="text-[10px] text-muted-foreground">{step.description}</p>
                  </div>
                  {!done && (
                    <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
