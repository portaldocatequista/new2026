import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Users, CalendarDays, BookOpen, Crown } from "lucide-react";

import jornadaNivel1 from "@/assets/jornada-nivel-1.png";
import jornadaNivel2 from "@/assets/jornada-nivel-2.png";
import jornadaNivel3 from "@/assets/jornada-nivel-3.png";
import jornadaNivel4 from "@/assets/jornada-nivel-4.png";
import jornadaNivel5 from "@/assets/jornada-nivel-5.png";

import jornadaNivel1M from "@/assets/jornada-nivel-1-m.png";
import jornadaNivel2M from "@/assets/jornada-nivel-2-m.png";
import jornadaNivel3M from "@/assets/jornada-nivel-3-m.png";
import jornadaNivel4M from "@/assets/jornada-nivel-4-m.png";
import jornadaNivel5M from "@/assets/jornada-nivel-5-m.png";

interface JornadaCatequistaProps {
  nome: string;
  avatarUrl?: string | null;
  genero?: "masculino" | "feminino" | null;
  totalTurmas: number;
  totalCatequizandos: number;
  totalRealizados: number;
}

interface NivelInfo {
  nivel: number;
  titulo: string;
  subtitulo: string;
  imagemF: string;
  imagemM: string;
  emoji: string;
  cor: string;
  corBg: string;
  corBorder: string;
}

const NIVEIS: NivelInfo[] = [
  {
    nivel: 1,
    titulo: "Semente",
    subtitulo: "Sua jornada está começando",
    imagemF: jornadaNivel1,
    imagemM: jornadaNivel1M,
    emoji: "🌱",
    cor: "text-emerald-700",
    corBg: "from-emerald-50 to-emerald-100/50",
    corBorder: "border-emerald-200",
  },
  {
    nivel: 2,
    titulo: "Broto",
    subtitulo: "Sua primeira turma está crescendo",
    imagemF: jornadaNivel2,
    imagemM: jornadaNivel2M,
    emoji: "🌿",
    cor: "text-teal-700",
    corBg: "from-teal-50 to-teal-100/50",
    corBorder: "border-teal-200",
  },
  {
    nivel: 3,
    titulo: "Crescimento",
    subtitulo: "Sua comunidade está se formando",
    imagemF: jornadaNivel3,
    imagemM: jornadaNivel3M,
    emoji: "🌳",
    cor: "text-primary",
    corBg: "from-primary/5 to-primary/10",
    corBorder: "border-primary/20",
  },
  {
    nivel: 4,
    titulo: "Florescimento",
    subtitulo: "Uma comunidade vibrante ao seu redor",
    imagemF: jornadaNivel4,
    imagemM: jornadaNivel4M,
    emoji: "🌻",
    cor: "text-secondary",
    corBg: "from-secondary/10 to-secondary/20",
    corBorder: "border-secondary/30",
  },
  {
    nivel: 5,
    titulo: "Mestre Catequista",
    subtitulo: "Você é referência na catequese",
    imagemF: jornadaNivel5,
    imagemM: jornadaNivel5M,
    emoji: "⭐",
    cor: "text-amber-700",
    corBg: "from-amber-50 to-yellow-100/50",
    corBorder: "border-amber-300",
  },
];

function calcularNivel(turmas: number, catequizandos: number, encontros: number): number {
  if (turmas >= 3 && catequizandos >= 20 && encontros >= 25) return 5;
  if (turmas >= 2 && catequizandos >= 10 && encontros >= 10) return 4;
  if (catequizandos >= 5 && encontros >= 3) return 3;
  if (turmas >= 1) return 2;
  return 1;
}

function calcularProgressoProximoNivel(
  nivel: number,
  turmas: number,
  catequizandos: number,
  encontros: number
): { progresso: number; requisitos: string[] } {
  const metas: Record<number, { turmas: number; cats: number; enc: number }> = {
    2: { turmas: 1, cats: 0, enc: 0 },
    3: { turmas: 1, cats: 5, enc: 3 },
    4: { turmas: 2, cats: 10, enc: 10 },
    5: { turmas: 3, cats: 20, enc: 25 },
  };

  if (nivel >= 5) return { progresso: 100, requisitos: [] };

  const meta = metas[nivel + 1];
  const checks = [
    { ok: turmas >= meta.turmas, label: `${meta.turmas} turma${meta.turmas > 1 ? "s" : ""}` },
    ...(meta.cats > 0 ? [{ ok: catequizandos >= meta.cats, label: `${meta.cats} catequizandos` }] : []),
    ...(meta.enc > 0 ? [{ ok: encontros >= meta.enc, label: `${meta.enc} encontros` }] : []),
  ];

  const done = checks.filter((c) => c.ok).length;
  const pending = checks.filter((c) => !c.ok).map((c) => c.label);

  return {
    progresso: Math.round((done / checks.length) * 100),
    requisitos: pending,
  };
}

export function JornadaCatequista({
  nome,
  avatarUrl,
  genero,
  totalTurmas,
  totalCatequizandos,
  totalRealizados,
}: JornadaCatequistaProps) {
  const isMasculino = genero === "masculino";

  const nivel = useMemo(
    () => calcularNivel(totalTurmas, totalCatequizandos, totalRealizados),
    [totalTurmas, totalCatequizandos, totalRealizados]
  );

  const nivelInfo = NIVEIS[nivel - 1];
  const imagem = isMasculino ? nivelInfo.imagemM : nivelInfo.imagemF;

  const { progresso, requisitos } = useMemo(
    () => calcularProgressoProximoNivel(nivel, totalTurmas, totalCatequizandos, totalRealizados),
    [nivel, totalTurmas, totalCatequizandos, totalRealizados]
  );

  const firstName = nome?.split(" ")[0] || "Catequista";
  const initials = (nome || "C")[0]?.toUpperCase();

  return (
    <Card className={`overflow-hidden border ${nivelInfo.corBorder} shadow-card`}>
      <CardContent className="p-0">
        {/* Top gradient bar */}
        <div className={`h-1.5 bg-gradient-to-r ${nivelInfo.corBg}`} />

        <div className="p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            {/* Illustration */}
            <AnimatePresence mode="wait">
              <motion.div
                key={nivel}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.5, type: "spring", damping: 20 }}
                className="relative shrink-0"
              >
                <div className="relative w-44 h-36 sm:w-56 sm:h-44 rounded-2xl overflow-hidden bg-gradient-to-br from-muted/30 to-muted/10">
                  <img
                    src={imagem}
                    alt={`Nível ${nivel}: ${nivelInfo.titulo}`}
                    className="w-full h-full object-contain"
                  />

                  {/* Sparkle overlay for high levels */}
                  {nivel >= 4 && (
                    <motion.div
                      className="absolute inset-0 pointer-events-none"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: [0.3, 0.6, 0.3] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <div className="absolute top-2 right-3">
                        <Sparkles className="h-4 w-4 text-secondary" />
                      </div>
                      <div className="absolute bottom-4 left-2">
                        <Sparkles className="h-3 w-3 text-secondary/60" />
                      </div>
                    </motion.div>
                  )}
                </div>

                {/* Level badge */}
                <motion.div
                  className="absolute -bottom-2 -right-2"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 400, damping: 15, delay: 0.3 }}
                >
                  <div className={`flex items-center gap-1 px-3 py-1.5 rounded-xl bg-card shadow-md border ${nivelInfo.corBorder}`}>
                    <span className="text-sm">{nivelInfo.emoji}</span>
                    <span className={`text-xs font-extrabold ${nivelInfo.cor}`}>
                      Nv. {nivel}
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>

            {/* Info */}
            <div className="flex-1 text-center sm:text-left space-y-3 min-w-0">
              {/* Profile row */}
              <div className="flex items-center gap-2.5 justify-center sm:justify-start">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={nome}
                    className="h-9 w-9 rounded-xl object-cover shadow-sm"
                  />
                ) : (
                  <div className="h-9 w-9 rounded-xl bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">{initials}</span>
                  </div>
                )}
                <div>
                  <h3 className="text-base font-bold leading-tight">{firstName}</h3>
                  <p className={`text-xs font-semibold ${nivelInfo.cor}`}>
                    {nivelInfo.emoji} {nivelInfo.titulo}
                  </p>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm text-muted-foreground leading-relaxed">
                {nivelInfo.subtitulo}
              </p>

              {/* Stats pills */}
              <div className="flex flex-wrap items-center gap-2 justify-center sm:justify-start">
                <Badge variant="secondary" className="gap-1 text-[10px] rounded-lg px-2 py-0.5">
                  <Users className="h-3 w-3" />
                  {totalTurmas} turma{totalTurmas !== 1 ? "s" : ""}
                </Badge>
                <Badge variant="secondary" className="gap-1 text-[10px] rounded-lg px-2 py-0.5">
                  <BookOpen className="h-3 w-3" />
                  {totalCatequizandos} catequizando{totalCatequizandos !== 1 ? "s" : ""}
                </Badge>
                <Badge variant="secondary" className="gap-1 text-[10px] rounded-lg px-2 py-0.5">
                  <CalendarDays className="h-3 w-3" />
                  {totalRealizados} encontro{totalRealizados !== 1 ? "s" : ""}
                </Badge>
              </div>

              {/* Progress to next level */}
              {nivel < 5 ? (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-medium text-muted-foreground">
                      Próximo nível: {NIVEIS[nivel].emoji} {NIVEIS[nivel].titulo}
                    </span>
                    <span className="text-[10px] font-bold text-muted-foreground">{progresso}%</span>
                  </div>
                  <Progress value={progresso} className="h-2 rounded-full" />
                  {requisitos.length > 0 && (
                    <p className="text-[10px] text-muted-foreground">
                      Falta: {requisitos.join(", ")}
                    </p>
                  )}
                </div>
              ) : (
                <motion.div
                  className="flex items-center gap-1.5 text-amber-700"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                >
                  <Crown className="h-4 w-4" />
                  <span className="text-xs font-bold">Nível máximo alcançado!</span>
                  <Sparkles className="h-3.5 w-3.5" />
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
