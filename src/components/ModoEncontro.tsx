import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ChevronLeft, ChevronRight, X, BookOpen, Target, Cross,
  Lightbulb, Gamepad2, ClipboardList, HandHeart, Play,
} from "lucide-react";
import type { Encontro } from "@/types/database";

interface Step {
  key: string;
  label: string;
  icon: any;
  content: string;
  gradient: string;
}

function getSteps(encontro: Encontro): Step[] {
  const steps: Step[] = [];

  if (encontro.objetivo) {
    steps.push({ key: "objetivo", label: "Objetivo", icon: Target, content: encontro.objetivo, gradient: "from-primary to-primary/70" });
  }
  if (encontro.passagem_biblica) {
    steps.push({ key: "passagem", label: "Passagem Bíblica", icon: Cross, content: encontro.passagem_biblica, gradient: "from-secondary to-secondary/70" });
  }
  if (encontro.explicacao) {
    steps.push({ key: "explicacao", label: "Explicação", icon: Lightbulb, content: encontro.explicacao, gradient: "from-accent to-accent/70" });
  }
  if (encontro.dinamica) {
    steps.push({ key: "dinamica", label: "Dinâmica", icon: Gamepad2, content: encontro.dinamica, gradient: "from-success to-success/70" });
  }
  if (encontro.atividade) {
    steps.push({ key: "atividade", label: "Atividade", icon: ClipboardList, content: encontro.atividade, gradient: "from-primary/80 to-accent/80" });
  }
  if (encontro.oracao_final) {
    steps.push({ key: "oracao", label: "Oração Final", icon: HandHeart, content: encontro.oracao_final, gradient: "from-secondary/80 to-primary/80" });
  }

  return steps;
}

interface ModoEncontroProps {
  encontro: Encontro;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ModoEncontro({ encontro, open, onOpenChange }: ModoEncontroProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const steps = getSteps(encontro);

  const handleOpenChange = (o: boolean) => {
    if (!o) setCurrentStep(0);
    onOpenChange(o);
  };

  if (steps.length === 0) return null;

  const step = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;
  const Icon = step.icon;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-2xl p-0 rounded-2xl overflow-hidden gap-0 border-0">
        {/* Header */}
        <div className={`bg-gradient-to-br ${step.gradient} p-6 pb-8 relative`}>
          <div className="flex items-center justify-between mb-4">
            <Badge className="bg-white/20 text-white border-0 text-xs backdrop-blur-sm">
              {currentStep + 1} de {steps.length}
            </Badge>
            <button
              onClick={() => handleOpenChange(false)}
              className="h-8 w-8 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-white/30 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <h2 className="text-white text-xl font-bold">{encontro.titulo}</h2>
          {encontro.tema && <p className="text-white/70 text-sm mt-1">{encontro.tema}</p>}
          <Progress value={progress} className="mt-4 h-1.5 bg-white/20 [&>[role=progressbar]]:bg-white" />
        </div>

        {/* Content */}
        <div className="p-6 min-h-[240px] flex flex-col">
          <div className="flex items-center gap-3 mb-5">
            <div className={`h-10 w-10 rounded-2xl bg-gradient-to-br ${step.gradient} flex items-center justify-center shadow-sm`}>
              <Icon className="h-5 w-5 text-white" />
            </div>
            <h3 className="text-lg font-bold">{step.label}</h3>
          </div>

          <div className="flex-1 text-sm leading-relaxed whitespace-pre-wrap text-foreground/80">
            {step.content}
          </div>

          {/* Navigation */}
          <div className="flex items-center justify-between mt-6 pt-4 border-t border-border/30">
            <Button
              variant="outline"
              className="rounded-xl gap-2"
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>

            {/* Step dots */}
            <div className="flex gap-1.5">
              {steps.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setCurrentStep(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === currentStep
                      ? "w-6 bg-primary"
                      : i < currentStep
                      ? "w-2 bg-primary/40"
                      : "w-2 bg-border"
                  }`}
                />
              ))}
            </div>

            {currentStep < steps.length - 1 ? (
              <Button
                className="rounded-xl gap-2 gradient-primary text-white"
                onClick={() => setCurrentStep(currentStep + 1)}
              >
                Próximo
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                className="rounded-xl gap-2 bg-success text-white hover:bg-success/90"
                onClick={() => handleOpenChange(false)}
              >
                Concluir ✓
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ModoEncontroButton({ onClick }: { onClick: () => void }) {
  return (
    <Button
      size="icon"
      variant="ghost"
      className="h-9 w-9 rounded-xl text-success hover:bg-success/10"
      onClick={onClick}
      title="Modo Encontro"
    >
      <Play className="h-4 w-4" />
    </Button>
  );
}
