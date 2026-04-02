import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard, Users, BookOpen, CalendarDays, ClipboardList,
  MessageCircle, ChevronRight, ChevronLeft, X, Sparkles, PartyPopper,
  MapPin,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const TOUR_KEY = "guided-tour-completed";
const TOUR_DISMISSED_KEY = "guided-tour-dismissed";

interface TourStep {
  title: string;
  description: string;
  icon: any;
  route: string;
  gradient: string;
  tip: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    title: "Dashboard",
    description: "Seu painel central com resumo de turmas, encontros, aniversariantes e próximos eventos. Tudo em um só lugar!",
    icon: LayoutDashboard,
    route: "/",
    gradient: "from-primary to-primary/70",
    tip: "💡 Dica: O dashboard se adapta conforme você cadastra turmas e encontros.",
  },
  {
    title: "Minhas Turmas",
    description: "Cadastre turmas, adicione catequizandos, registre presença, acompanhe frequência e sacramentos.",
    icon: Users,
    route: "/turmas",
    gradient: "from-primary to-accent",
    tip: "💡 Dica: Use os filtros por frequência para identificar catequizandos que precisam de atenção.",
  },
  {
    title: "Materiais Prontos",
    description: "Biblioteca completa com roteiros, atividades e recursos. Favorite os que mais gostar e organize com tags.",
    icon: BookOpen,
    route: "/materiais",
    gradient: "from-secondary to-secondary/70",
    tip: "💡 Dica: Use os filtros por tempo litúrgico para encontrar materiais adequados à época.",
  },
  {
    title: "Encontros Catequéticos",
    description: "Crie roteiros completos, registre encontros realizados e acompanhe tarefas. Use o Modo Encontro durante o encontro!",
    icon: CalendarDays,
    route: "/encontros",
    gradient: "from-accent to-accent/70",
    tip: "💡 Dica: Duplique roteiros que funcionaram bem para adaptar para outras turmas.",
  },
  {
    title: "Organização",
    description: "Agenda, calendário litúrgico, checklist, anotações rápidas e avisos para pais — tudo para manter sua catequese organizada.",
    icon: ClipboardList,
    route: "/organizacao",
    gradient: "from-success to-success/70",
    tip: "💡 Dica: A agenda mostra eventos dos próximos 7 dias diretamente no Dashboard.",
  },
  {
    title: "Comunidade",
    description: "Compartilhe experiências, troque ideias e inspire-se com outras catequistas. Publique dicas, dinâmicas e relatos!",
    icon: MessageCircle,
    route: "/comunidade",
    gradient: "from-primary/80 to-accent/80",
    tip: "💡 Dica: Use @nome para mencionar outra catequista nos posts.",
  },
];

export function GuidedTour() {
  const [isActive, setIsActive] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const navigate = useNavigate();
  const location = useLocation();

  // Auto-show for first-time users
  useEffect(() => {
    try {
      const completed = localStorage.getItem(TOUR_KEY) === "true";
      const dismissed = localStorage.getItem(TOUR_DISMISSED_KEY) === "true";
      if (!completed && !dismissed) {
        // Small delay so dashboard loads first
        const timer = setTimeout(() => setIsActive(true), 1500);
        return () => clearTimeout(timer);
      }
    } catch {}
  }, []);

  const step = TOUR_STEPS[currentStep];
  const isFirst = currentStep === 0;
  const isLast = currentStep === TOUR_STEPS.length - 1;
  const progress = ((currentStep + 1) / TOUR_STEPS.length) * 100;

  const goToStep = useCallback((index: number) => {
    setCurrentStep(index);
    navigate(TOUR_STEPS[index].route);
  }, [navigate]);

  const handleNext = () => {
    if (isLast) {
      handleComplete();
    } else {
      goToStep(currentStep + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirst) goToStep(currentStep - 1);
  };

  const handleComplete = () => {
    try {
      localStorage.setItem(TOUR_KEY, "true");
    } catch {}
    // Navigate first, then hide overlay after Dashboard has time to mount
    navigate("/");
    setTimeout(() => {
      setIsActive(false);
    }, 300);
  };

  const handleDismiss = () => {
    setIsActive(false);
    try {
      localStorage.setItem(TOUR_DISMISSED_KEY, "true");
    } catch {}
  };

  // Keyboard navigation
  useEffect(() => {
    if (!isActive) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Enter") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "Escape") handleDismiss();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isActive, currentStep]);

  if (!isActive) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-foreground/60 backdrop-blur-sm" onClick={handleDismiss} />

        {/* Tour card — centered, max-height safe */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10, scale: 0.96 }}
          transition={{ type: "spring", duration: 0.45 }}
          className="relative z-10 w-full max-w-[420px] max-h-[90vh] overflow-y-auto rounded-2xl"
        >
          <div className="bg-card rounded-2xl shadow-elevated overflow-hidden border border-border/30">
            {/* Progress bar */}
            <div className="h-1 bg-muted">
              <motion.div
                className="h-full bg-gradient-to-r from-primary to-accent"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>

            {/* Header with icon */}
            <div className={`bg-gradient-to-br ${step.gradient} p-5 pb-6 relative overflow-hidden`}>
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />

              <div className="relative z-10">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3 w-3 text-white/60" />
                    <span className="text-white/60 text-[11px] font-medium">
                      {currentStep + 1}/{TOUR_STEPS.length}
                    </span>
                  </div>
                  <button
                    onClick={handleDismiss}
                    className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-white/15 flex items-center justify-center">
                    <step.icon className="h-5 w-5 text-white" />
                  </div>
                  <h2 className="text-lg font-bold text-white">{step.title}</h2>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="p-4 -mt-2">
              <div className="bg-card rounded-xl p-3 shadow-sm border border-border/30">
                <p className="text-sm text-foreground leading-relaxed">
                  {step.description}
                </p>
                <div className="mt-2 p-2.5 rounded-lg bg-primary/5 border border-primary/10">
                  <p className="text-xs text-primary font-medium">{step.tip}</p>
                </div>
              </div>

              {/* Step dots */}
              <div className="flex items-center justify-center gap-1.5 mt-4">
                {TOUR_STEPS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goToStep(i)}
                    className={`rounded-full transition-all duration-300 ${
                      i === currentStep
                        ? "w-5 h-1.5 bg-primary"
                        : i < currentStep
                        ? "w-1.5 h-1.5 bg-primary/40"
                        : "w-1.5 h-1.5 bg-muted-foreground/20"
                    }`}
                  />
                ))}
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between mt-4 gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="rounded-xl text-xs gap-1"
                  onClick={handlePrev}
                  disabled={isFirst}
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Anterior
                </Button>

                <Button
                  size="sm"
                  className="rounded-xl text-xs gap-1 gradient-primary text-white px-5"
                  onClick={handleNext}
                >
                  {isLast ? (
                    <>
                      <PartyPopper className="h-3.5 w-3.5" /> Começar!
                    </>
                  ) : (
                    <>
                      Próximo <ChevronRight className="h-3.5 w-3.5" />
                    </>
                  )}
                </Button>
              </div>

              {/* Skip link */}
              <button
                onClick={handleDismiss}
                className="w-full text-center text-[11px] text-muted-foreground hover:text-foreground mt-2.5 pb-1 transition-colors"
              >
                Pular tour (Esc)
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// Button to restart the tour manually
export function TourTriggerButton() {
  const navigate = useNavigate();
  const [showTour, setShowTour] = useState(false);

  const handleStart = () => {
    try {
      localStorage.removeItem(TOUR_KEY);
      localStorage.removeItem(TOUR_DISMISSED_KEY);
    } catch {}
    navigate("/");
    // Force re-render by toggling
    window.location.reload();
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      className="rounded-xl text-xs gap-1.5 text-muted-foreground"
      onClick={handleStart}
    >
      <Sparkles className="h-3.5 w-3.5" /> Tour Guiado
    </Button>
  );
}