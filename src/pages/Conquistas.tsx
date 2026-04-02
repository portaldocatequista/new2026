import { PageTransition } from "@/components/motion";
import { ConquistasCard } from "@/components/ConquistasCard";
import { JornadaCatequista } from "@/components/JornadaCatequista";
import { useTurmas, useAllCatequizandos } from "@/hooks/useTurmas";
import { useEncontrosRealizados } from "@/hooks/useEncontros";
import { useFavoritos } from "@/hooks/useMateriais";
import { useProfile } from "@/hooks/useProfile";
import { Trophy, Sparkles } from "lucide-react";

export default function Conquistas() {
  const { data: turmas = [] } = useTurmas();
  const { data: allCatequizandos = [] } = useAllCatequizandos();
  const { data: realizados = [] } = useEncontrosRealizados();
  const { data: favoritos = [] } = useFavoritos();
  const { data: profile } = useProfile();

  const totalTurmas = turmas.length;
  const totalCatequizandos = allCatequizandos.length;
  const totalRealizados = realizados.length;
  const totalFavoritos = favoritos.length;

  const totalDesbloqueadas = [
    totalTurmas >= 1, totalTurmas >= 3, totalTurmas >= 5,
    totalCatequizandos >= 5, totalCatequizandos >= 15, totalCatequizandos >= 30,
    totalRealizados >= 1, totalRealizados >= 10, totalRealizados >= 25,
    totalFavoritos >= 3, totalFavoritos >= 10, totalFavoritos >= 20,
  ].filter(Boolean).length;

  return (
    <PageTransition>
      <div className="space-y-6 max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center shadow-sm">
              <Trophy className="h-5 w-5 text-secondary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Conquistas</h1>
              <p className="text-sm text-muted-foreground">
                Acompanhe seu progresso e desbloqueie conquistas
              </p>
            </div>
          </div>
          {totalDesbloqueadas > 0 && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-secondary/10 text-secondary">
              <Sparkles className="h-4 w-4" />
              <span className="text-sm font-bold">{totalDesbloqueadas}</span>
              <span className="text-xs">🏆</span>
            </div>
          )}
        </div>

        {/* Jornada evolutiva */}
        <JornadaCatequista
          nome={profile?.nome || ""}
          avatarUrl={profile?.avatar_url}
          genero={profile?.genero}
          totalTurmas={totalTurmas}
          totalCatequizandos={totalCatequizandos}
          totalRealizados={totalRealizados}
        />

        <ConquistasCard
          totalTurmas={totalTurmas}
          totalCatequizandos={totalCatequizandos}
          totalRealizados={totalRealizados}
          totalMateriais={totalFavoritos}
        />
      </div>
    </PageTransition>
  );
}
