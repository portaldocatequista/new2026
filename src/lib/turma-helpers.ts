// Helper to generate a consistent color from a string (name)
const COLORS = [
  "from-primary to-primary/70",
  "from-secondary to-secondary/70",
  "from-accent to-accent/70",
  "from-success to-success/70",
  "from-destructive/80 to-destructive/50",
  "from-[hsl(200,60%,50%)] to-[hsl(200,60%,35%)]",
  "from-[hsl(330,50%,55%)] to-[hsl(330,50%,40%)]",
  "from-[hsl(170,45%,45%)] to-[hsl(170,45%,30%)]",
];

export function getAvatarColor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLORS[Math.abs(hash) % COLORS.length];
}

const TIPO_COLORS: Record<string, { gradient: string; bg: string; text: string }> = {
  infantil: { gradient: "from-primary to-primary/70", bg: "bg-primary/10", text: "text-primary" },
  eucaristia: { gradient: "from-secondary to-secondary/70", bg: "bg-secondary/10", text: "text-secondary" },
  crisma: { gradient: "from-accent to-accent/70", bg: "bg-accent/10", text: "text-accent" },
  adolescentes: { gradient: "from-[hsl(330,50%,55%)] to-[hsl(330,50%,40%)]", bg: "bg-[hsl(330,50%,55%)]/10", text: "text-[hsl(330,50%,55%)]" },
  adultos: { gradient: "from-success to-success/70", bg: "bg-success/10", text: "text-success" },
};

export function getTipoColor(tipo: string) {
  return TIPO_COLORS[tipo] || TIPO_COLORS.infantil;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; dot: string }> = {
  ativa: { label: "Ativa", color: "bg-success/15 text-success border-success/30", dot: "bg-success" },
  pausa: { label: "Em pausa", color: "bg-secondary/15 text-secondary border-secondary/30", dot: "bg-secondary" },
  concluida: { label: "Concluída", color: "bg-muted-foreground/15 text-muted-foreground border-muted-foreground/30", dot: "bg-muted-foreground" },
};

export function getStatusConfig(status: string | null) {
  return STATUS_CONFIG[status || "ativa"] || STATUS_CONFIG.ativa;
}

export const tipoLabels: Record<string, string> = {
  infantil: "Catequese Infantil",
  eucaristia: "Primeira Eucaristia",
  crisma: "Crisma",
  adolescentes: "Adolescentes",
  adultos: "Adultos",
};

export function getFrequency(turmaId: string, frequencyStats: Record<string, { total: number; present: number }> | undefined) {
  const s = frequencyStats?.[turmaId];
  if (!s || s.total === 0) return null;
  return Math.round((s.present / s.total) * 100);
}
