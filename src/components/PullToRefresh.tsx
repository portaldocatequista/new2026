import { Loader2, ArrowDown } from "lucide-react";

interface PullToRefreshIndicatorProps {
  pullDistance: number;
  refreshing: boolean;
  threshold?: number;
}

export function PullToRefreshIndicator({ pullDistance, refreshing, threshold = 80 }: PullToRefreshIndicatorProps) {
  if (pullDistance <= 0 && !refreshing) return null;

  const progress = Math.min(pullDistance / threshold, 1);
  const ready = progress >= 1;

  return (
    <div
      className="flex items-center justify-center overflow-hidden transition-all duration-200 md:hidden"
      style={{ height: refreshing ? 48 : pullDistance > 0 ? pullDistance : 0 }}
    >
      {refreshing ? (
        <div className="flex items-center gap-2 text-primary">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-xs font-medium">Atualizando...</span>
        </div>
      ) : (
        <div className="flex items-center gap-2 text-muted-foreground transition-all" style={{ opacity: progress }}>
          <ArrowDown
            className="h-4 w-4 transition-transform"
            style={{ transform: `rotate(${ready ? 180 : 0}deg)` }}
          />
          <span className="text-xs font-medium">
            {ready ? "Solte para atualizar" : "Puxe para atualizar"}
          </span>
        </div>
      )}
    </div>
  );
}
