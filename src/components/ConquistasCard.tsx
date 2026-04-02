import { useMemo, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";
import {
  Trophy, Star, Users, CalendarDays, BookOpen, Heart,
  Flame, Medal, Crown, Sparkles, Target, Zap, Award,
} from "lucide-react";

// --- Types ---

type Tier = "bronze" | "prata" | "ouro";

interface Conquista {
  id: string;
  titulo: string;
  descricao: string;
  icon: typeof Trophy;
  desbloqueada: boolean;
  progresso: number;
  atual: number;
  meta: number;
  tier: Tier;
  categoria: "turmas" | "encontros" | "materiais" | "catequizandos";
}

interface ConquistasCardProps {
  totalTurmas: number;
  totalCatequizandos: number;
  totalRealizados: number;
  totalMateriais?: number;
}

// --- Tier config ---

const TIER_CONFIG: Record<Tier, { label: string; cor: string; corBg: string; corRing: string; corGradient: string; icon: typeof Medal }> = {
  bronze: {
    label: "Bronze",
    cor: "text-orange-800",
    corBg: "bg-gradient-to-br from-orange-200 to-amber-100",
    corRing: "ring-orange-400/60",
    corGradient: "from-orange-500 to-amber-600",
    icon: Medal,
  },
  prata: {
    label: "Prata",
    cor: "text-slate-700",
    corBg: "bg-gradient-to-br from-slate-200 to-gray-100",
    corRing: "ring-slate-400/60",
    corGradient: "from-slate-400 to-gray-500",
    icon: Award,
  },
  ouro: {
    label: "Ouro",
    cor: "text-amber-800",
    corBg: "bg-gradient-to-br from-yellow-200 to-amber-100",
    corRing: "ring-yellow-500/60",
    corGradient: "from-yellow-500 to-amber-500",
    icon: Crown,
  },
};

const CATEGORIA_CONFIG = {
  turmas: { label: "Turmas", icon: Users },
  catequizandos: { label: "Catequizandos", icon: Heart },
  encontros: { label: "Encontros", icon: CalendarDays },
  materiais: { label: "Materiais", icon: BookOpen },
};

// --- Data builder ---

function getConquistas(props: ConquistasCardProps): Conquista[] {
  const { totalTurmas, totalCatequizandos, totalRealizados, totalMateriais = 0 } = props;

  const make = (
    id: string, titulo: string, descricao: string, icon: typeof Trophy,
    atual: number, meta: number, tier: Tier, categoria: Conquista["categoria"],
  ): Conquista => ({
    id, titulo, descricao, icon, tier, categoria,
    desbloqueada: atual >= meta,
    progresso: Math.min(100, (atual / meta) * 100),
    atual: Math.min(atual, meta),
    meta,
  });

  return [
    // Turmas
    make("primeira-turma", "Primeira Turma", "Crie sua primeira turma", Users, totalTurmas, 1, "bronze", "turmas"),
    make("multi-turmas", "Multi-turmas", "Gerencie 3 turmas", Target, totalTurmas, 3, "prata", "turmas"),
    make("lider-turmas", "Líder de Turmas", "Gerencie 5 turmas", Crown, totalTurmas, 5, "ouro", "turmas"),

    // Catequizandos
    make("catequista-dedicada", "Catequista Dedicada", "Cadastre 5 catequizandos", Heart, totalCatequizandos, 5, "bronze", "catequizandos"),
    make("comunidade-forte", "Comunidade Forte", "Tenha 15 catequizandos", Star, totalCatequizandos, 15, "prata", "catequizandos"),
    make("grande-familia", "Grande Família", "Tenha 30 catequizandos", Sparkles, totalCatequizandos, 30, "ouro", "catequizandos"),

    // Encontros
    make("primeiro-encontro", "Primeiro Encontro", "Registre seu primeiro encontro", CalendarDays, totalRealizados, 1, "bronze", "encontros"),
    make("perseveranca", "Perseverança", "Realize 10 encontros", Flame, totalRealizados, 10, "prata", "encontros"),
    make("mestre-catequista", "Mestre Catequista", "Realize 25 encontros", Crown, totalRealizados, 25, "ouro", "encontros"),

    // Materiais
    make("biblioteca", "Biblioteca Pessoal", "Salve 3 materiais favoritos", BookOpen, totalMateriais, 3, "bronze", "materiais"),
    make("curador", "Curador(a)", "Salve 10 materiais favoritos", Medal, totalMateriais, 10, "prata", "materiais"),
    make("mestre-materiais", "Mestre dos Materiais", "Salve 20 materiais favoritos", Zap, totalMateriais, 20, "ouro", "materiais"),
  ];
}

// --- Sub-components ---

function ConquistaItem({ c, index }: { c: Conquista; index: number }) {
  const tier = TIER_CONFIG[c.tier];
  const Icon = c.icon;
  const TierIcon = tier.icon;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <motion.div
          className={`relative p-4 rounded-2xl text-center transition-all cursor-default ${
            c.desbloqueada
              ? `bg-card ring-2 ${tier.corRing} shadow-md`
              : "bg-muted/30 grayscale-[40%] opacity-50"
          }`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.04, duration: 0.3 }}
          whileHover={{ scale: 1.04, y: -2 }}
        >
          {/* Tier badge */}
          <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 z-10">
            <span className={`inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full text-[9px] font-extrabold shadow-sm ${tier.corBg} ${tier.cor} border border-white/50`}>
              <TierIcon className="h-3 w-3" />
              {tier.label}
            </span>
          </div>

          {/* Icon circle with gradient for unlocked */}
          <div className={`h-12 w-12 rounded-xl flex items-center justify-center mx-auto mb-2 mt-2 ${
            c.desbloqueada
              ? `bg-gradient-to-br ${tier.corGradient} shadow-md`
              : `${tier.corBg} opacity-60`
          }`}>
            <Icon className={`h-5 w-5 ${c.desbloqueada ? "text-white drop-shadow-sm" : "text-muted-foreground/40"}`} />
          </div>

          <p className={`text-xs font-bold leading-tight ${c.desbloqueada ? "text-foreground" : "text-muted-foreground"}`}>{c.titulo}</p>
          <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{c.descricao}</p>

          {!c.desbloqueada && (
            <div className="mt-2">
              <Progress value={c.progresso} className="h-1.5 rounded-full" />
              <p className="text-[9px] text-muted-foreground mt-0.5 font-medium">
                {c.atual}/{c.meta}
              </p>
            </div>
          )}

          {/* Checkmark for unlocked */}
          {c.desbloqueada && (
            <motion.div
              className={`absolute -top-1.5 -right-1.5 h-6 w-6 rounded-full bg-gradient-to-br ${tier.corGradient} flex items-center justify-center shadow-md ring-2 ring-card`}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 15, delay: index * 0.04 + 0.2 }}
            >
              <span className="text-[10px] font-bold text-white">✓</span>
            </motion.div>
          )}
        </motion.div>
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-[200px] text-center">
        <p className="font-semibold text-xs">{c.titulo}</p>
        <p className="text-[10px] text-muted-foreground">{c.descricao}</p>
        <p className="text-[10px] mt-1 font-medium">
          {c.desbloqueada ? "✨ Desbloqueada!" : `${c.atual}/${c.meta} — ${Math.round(c.progresso)}%`}
        </p>
        <Badge variant="secondary" className="mt-1 text-[9px] gap-1">
          {TIER_CONFIG[c.tier].label}
        </Badge>
      </TooltipContent>
    </Tooltip>
  );
}

function StatsHeader({ conquistas }: { conquistas: Conquista[] }) {
  const desbloqueadas = conquistas.filter((c) => c.desbloqueada).length;
  const total = conquistas.length;
  const pct = Math.round((desbloqueadas / total) * 100);

  const byTier = (tier: Tier) => ({
    total: conquistas.filter((c) => c.tier === tier).length,
    unlocked: conquistas.filter((c) => c.tier === tier && c.desbloqueada).length,
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <Badge variant="secondary" className="text-xs rounded-lg gap-1 px-3 py-1">
            <Trophy className="h-3.5 w-3.5" />
            {desbloqueadas}/{total}
          </Badge>
          <span className="text-xs text-muted-foreground">{pct}% completo</span>
        </div>
        <div className="flex gap-2">
          {(["bronze", "prata", "ouro"] as Tier[]).map((tier) => {
            const { unlocked, total: t } = byTier(tier);
            const cfg = TIER_CONFIG[tier];
            return (
              <Tooltip key={tier}>
                <TooltipTrigger asChild>
                  <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold ${cfg.corBg} ${cfg.cor} shadow-sm border border-white/40`}>
                    <cfg.icon className="h-3 w-3" />
                    {unlocked}/{t}
                  </span>
                </TooltipTrigger>
                <TooltipContent>{cfg.label}: {unlocked} de {t}</TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </div>
      <Progress value={pct} className="h-2.5 rounded-full" />
    </div>
  );
}

// --- Main component ---

export function ConquistasCard(props: ConquistasCardProps) {
  const conquistas = useMemo(() => getConquistas(props), [props.totalTurmas, props.totalCatequizandos, props.totalRealizados, props.totalMateriais]);

  const categorias = Object.keys(CATEGORIA_CONFIG) as (keyof typeof CATEGORIA_CONFIG)[];

  const sorted = (items: Conquista[]) =>
    [...items].sort((a, b) => {
      if (a.desbloqueada && !b.desbloqueada) return -1;
      if (!a.desbloqueada && b.desbloqueada) return 1;
      return b.progresso - a.progresso;
    });

  return (
    <div className="space-y-6">
      {/* Stats overview */}
      <Card className="shadow-card border-0 overflow-hidden">
        <CardContent className="p-0">
          <div className="h-1.5 bg-gradient-to-r from-secondary via-muted-foreground to-accent" />
          <div className="p-5">
            <StatsHeader conquistas={conquistas} />
          </div>
        </CardContent>
      </Card>

      {/* Category tabs */}
      <Tabs defaultValue="todas" className="w-full">
        <TabsList className="w-full justify-start gap-1 bg-muted/50 p-1 rounded-xl">
          <TabsTrigger value="todas" className="rounded-lg text-xs gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            Todas
          </TabsTrigger>
          {categorias.map((cat) => {
            const cfg = CATEGORIA_CONFIG[cat];
            return (
              <TabsTrigger key={cat} value={cat} className="rounded-lg text-xs gap-1.5">
                <cfg.icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{cfg.label}</span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        <AnimatePresence mode="wait">
          <TabsContent value="todas" className="mt-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
              {sorted(conquistas).map((c, i) => (
                <ConquistaItem key={c.id} c={c} index={i} />
              ))}
            </div>
          </TabsContent>

          {categorias.map((cat) => (
            <TabsContent key={cat} value={cat} className="mt-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {sorted(conquistas.filter((c) => c.categoria === cat)).map((c, i) => (
                  <ConquistaItem key={c.id} c={c} index={i} />
                ))}
              </div>
            </TabsContent>
          ))}
        </AnimatePresence>
      </Tabs>
    </div>
  );
}
