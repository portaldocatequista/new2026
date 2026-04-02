import { useMemo } from "react";
import { motion } from "framer-motion";
import { Sparkles, Users, Heart, CalendarDays, Sun, Moon, Sunset } from "lucide-react";
import { getProximosEventos, getTempoAtual, COR_LITURGICA } from "@/lib/calendario-liturgico";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const frasesInspiracao = [
  "\"Ide e fazei discípulos de todas as nações.\" — Mt 28,19",
  "\"Deixai vir a mim as crianças.\" — Mc 10,14",
  "\"Eu sou o caminho, a verdade e a vida.\" — Jo 14,6",
  "\"Onde dois ou três estiverem reunidos em meu nome, aí estou eu.\" — Mt 18,20",
  "\"Ensina a criança no caminho em que deve andar.\" — Pv 22,6",
  "\"A fé vem pelo ouvir, e o ouvir pela Palavra de Deus.\" — Rm 10,17",
  "\"Tudo posso naquele que me fortalece.\" — Fl 4,13",
  "\"Sede sal da terra e luz do mundo.\" — Mt 5,13-14",
  "\"O amor é paciente, o amor é bondoso.\" — 1Cor 13,4",
  "\"Não temas, porque eu estou contigo.\" — Is 41,10",
];

function getSaudacao(): { texto: string; icon: typeof Sun } {
  const hora = new Date().getHours();
  if (hora < 12) return { texto: "Bom dia", icon: Sun };
  if (hora < 18) return { texto: "Boa tarde", icon: Sunset };
  return { texto: "Boa noite", icon: Moon };
}

interface WelcomeHeroProps {
  nome: string;
  totalCatequizandos: number;
  totalTurmas: number;
  totalRealizados: number;
}

export function WelcomeHero({ nome, totalCatequizandos, totalTurmas, totalRealizados }: WelcomeHeroProps) {
  const saudacao = getSaudacao();
  const SaudacaoIcon = saudacao.icon;

  const fraseDodia = useMemo(() => {
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
    );
    return frasesInspiracao[dayOfYear % frasesInspiracao.length];
  }, []);

  const santoProximo = useMemo(() => {
    const eventos = getProximosEventos(new Date(), 1);
    return eventos[0] || null;
  }, []);

  const tempoAtual = useMemo(() => getTempoAtual(), []);
  const corInfo = tempoAtual ? COR_LITURGICA[tempoAtual.cor] : null;

  const hoje = format(new Date(), "EEEE, dd 'de' MMMM", { locale: ptBR });

  return (
    <motion.div
      className="gradient-hero rounded-xl md:rounded-2xl p-5 md:p-8 text-white relative overflow-hidden"
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Decorative elements */}
      <div className="absolute top-0 right-0 w-32 md:w-48 h-32 md:h-48 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4" />
      <div className="absolute bottom-0 left-1/3 w-24 md:w-32 h-24 md:h-32 bg-white/5 rounded-full translate-y-1/2" />
      <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-white/3 rounded-full blur-xl" />
      <div className="absolute -bottom-8 -right-8 w-40 h-40 bg-white/[0.02] rounded-full" />

      <div className="relative z-10 space-y-3 md:space-y-4">
        {/* Greeting line */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-white/60 text-xs md:text-sm">
            <SaudacaoIcon className="h-3.5 w-3.5 md:h-4 md:w-4" />
            <span>{saudacao.texto}!</span>
          </div>
          <span className="text-white/30 text-xs">•</span>
          <span className="text-white/50 text-xs capitalize">{hoje}</span>
        </div>

        {/* Name */}
        <h1 className="text-xl md:text-3xl font-bold text-white font-display leading-tight">
          Olá, {nome}! 🕊️
        </h1>

        {/* Inspirational quote */}
        <motion.p
          className="text-white/55 text-xs md:text-sm italic leading-relaxed max-w-lg"
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          {fraseDodia}
        </motion.p>

        {/* Stats + liturgical info row */}
        <div className="flex flex-wrap items-center gap-2 md:gap-3 pt-1">
          {totalTurmas > 0 && (
            <>
              <div className="flex items-center gap-1.5 bg-white/10 rounded-lg px-2.5 py-1.5 text-[11px] md:text-xs backdrop-blur-sm">
                <Users className="h-3 w-3 md:h-3.5 md:w-3.5" />
                <span className="font-semibold">{totalCatequizandos}</span> catequizandos
              </div>
              <div className="flex items-center gap-1.5 bg-white/10 rounded-lg px-2.5 py-1.5 text-[11px] md:text-xs backdrop-blur-sm">
                <Heart className="h-3 w-3 md:h-3.5 md:w-3.5" />
                <span className="font-semibold">{totalTurmas}</span> turmas
              </div>
              <div className="flex items-center gap-1.5 bg-white/10 rounded-lg px-2.5 py-1.5 text-[11px] md:text-xs backdrop-blur-sm">
                <CalendarDays className="h-3 w-3 md:h-3.5 md:w-3.5" />
                <span className="font-semibold">{totalRealizados}</span> encontros
              </div>
            </>
          )}

          {tempoAtual && corInfo && (
            <Badge className="text-[10px] md:text-[11px] rounded-lg bg-white/15 text-white border-0 backdrop-blur-sm gap-1">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: corInfo.hex }} />
              {tempoAtual.nome}
            </Badge>
          )}
        </div>

        {/* Santo / próximo evento litúrgico */}
        {santoProximo && (
          <motion.div
            className="flex items-center gap-2 bg-white/[0.08] rounded-xl px-3 py-2 mt-1 backdrop-blur-sm border border-white/[0.06]"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Sparkles className="h-3.5 w-3.5 text-secondary shrink-0" />
            <div className="min-w-0">
              <span className="text-[11px] text-white/50">Próximo: </span>
              <span className="text-[11px] md:text-xs font-semibold text-white/90">{santoProximo.nome}</span>
              <span className="text-[11px] text-white/40 ml-1.5">
                {format(santoProximo.data, "dd/MM")}
              </span>
              {santoProximo.descricao && (
                <span className="text-[10px] text-white/40 ml-1.5 hidden md:inline">— {santoProximo.descricao}</span>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
