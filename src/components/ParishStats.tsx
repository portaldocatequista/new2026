import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import {
  BarChart3, TrendingUp, Users, CalendarDays, Percent,
} from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
  AreaChart, Area, CartesianGrid, LineChart, Line,
} from "recharts";
import { parseISO, format, subMonths, startOfMonth, endOfMonth } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ParishStatsProps {
  turmas: any[] | undefined;
  allCatequizandos: any[] | undefined;
  realizados: any[] | undefined;
}

const chartColors = [
  "hsl(var(--primary))",
  "hsl(var(--accent))",
  "hsl(var(--secondary))",
  "hsl(var(--success))",
];

const tooltipStyle = {
  background: "hsl(var(--card))",
  border: "1px solid hsl(var(--border))",
  borderRadius: 12,
  fontSize: 12,
};

export function ParishStats({ turmas, allCatequizandos, realizados }: ParishStatsProps) {
  // Catequizandos por turma (horizontal bar)
  const catequizandosPorTurma = useMemo(() => {
    if (!allCatequizandos || !turmas) return [];
    const countMap: Record<string, number> = {};
    (allCatequizandos as any[]).forEach((c) => {
      countMap[c.turma_id] = (countMap[c.turma_id] || 0) + 1;
    });
    return turmas.map((t) => ({
      nome: t.nome.length > 15 ? t.nome.substring(0, 15) + "…" : t.nome,
      catequizandos: countMap[t.id] || 0,
    }));
  }, [allCatequizandos, turmas]);

  // Encontros por turma (horizontal bar)
  const encontrosPorTurma = useMemo(() => {
    if (!realizados || !turmas) return [];
    const countMap: Record<string, number> = {};
    (realizados as any[]).forEach((r) => {
      countMap[r.turma_id] = (countMap[r.turma_id] || 0) + 1;
    });
    return turmas
      .map((t) => ({
        nome: t.nome.length > 15 ? t.nome.substring(0, 15) + "…" : t.nome,
        encontros: countMap[t.id] || 0,
      }))
      .filter((t) => t.encontros > 0);
  }, [realizados, turmas]);

  // Encontros por mês (últimos 6 meses) - area chart
  const encontrosPorMes = useMemo(() => {
    if (!realizados) return [];
    const now = new Date();
    const months: { mes: string; encontros: number; key: string }[] = [];

    for (let i = 5; i >= 0; i--) {
      const monthDate = subMonths(now, i);
      const start = startOfMonth(monthDate);
      const end = endOfMonth(monthDate);
      const count = (realizados as any[]).filter((r) => {
        const d = parseISO(r.data);
        return d >= start && d <= end;
      }).length;
      months.push({
        mes: format(monthDate, "MMM", { locale: ptBR }),
        encontros: count,
        key: format(monthDate, "yyyy-MM"),
      });
    }
    return months;
  }, [realizados]);

  const hasData = catequizandosPorTurma.length > 0 || encontrosPorTurma.length > 0;

  if (!turmas || turmas.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
          <BarChart3 className="h-3.5 w-3.5 text-white" />
        </div>
        <h2 className="text-lg font-bold">Estatísticas da paróquia</h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Catequizandos por turma */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="shadow-card border-0 overflow-hidden card-shine h-full">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                  <Users className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Catequizandos por turma</h3>
                  <p className="text-[10px] text-muted-foreground">Distribuição atual</p>
                </div>
              </div>
              {catequizandosPorTurma.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={catequizandosPorTurma} layout="vertical" margin={{ left: 0, right: 8, top: 0, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="nome" width={80} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} catequizandos`, ""]} cursor={{ fill: "hsl(var(--muted) / 0.3)" }} />
                    <Bar dataKey="catequizandos" radius={[0, 8, 8, 0]} barSize={24}>
                      {catequizandosPorTurma.map((_, i) => (
                        <Cell key={i} fill={chartColors[i % chartColors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Users className="h-10 w-10 text-primary/20 mb-2" />
                  <p className="text-xs text-muted-foreground">Cadastre turmas e catequizandos</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Encontros por turma */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="shadow-card border-0 overflow-hidden card-shine h-full">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center">
                  <TrendingUp className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Encontros por turma</h3>
                  <p className="text-[10px] text-muted-foreground">Total realizados</p>
                </div>
              </div>
              {encontrosPorTurma.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={encontrosPorTurma} layout="vertical" margin={{ left: 0, right: 8, top: 0, bottom: 0 }}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="nome" width={80} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => [`${v} encontros`, ""]} cursor={{ fill: "hsl(var(--muted) / 0.3)" }} />
                    <Bar dataKey="encontros" radius={[0, 8, 8, 0]} barSize={24}>
                      {encontrosPorTurma.map((_, i) => (
                        <Cell key={i} fill={chartColors[(i + 1) % chartColors.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <CalendarDays className="h-10 w-10 text-accent/20 mb-2" />
                  <p className="text-xs text-muted-foreground">Registre encontros realizados</p>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Evolução mensal - Area chart (full width) */}
      {encontrosPorMes.some((m) => m.encontros > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="shadow-card border-0 overflow-hidden card-shine">
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center">
                  <CalendarDays className="h-4 w-4 text-white" />
                </div>
                <div>
                  <h3 className="font-bold text-sm">Evolução de encontros</h3>
                  <p className="text-[10px] text-muted-foreground">Últimos 6 meses</p>
                </div>
                <Badge variant="secondary" className="text-[10px] rounded-lg ml-auto">
                  Total: {encontrosPorMes.reduce((s, m) => s + m.encontros, 0)}
                </Badge>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={encontrosPorMes} margin={{ left: 0, right: 0, top: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorEncontros" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis
                    dataKey="mes"
                    tick={{ fontSize: 11, fill: "hsl(var(--muted-foreground))" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    formatter={(v: number) => [`${v} encontros`, ""]}
                    cursor={{ stroke: "hsl(var(--primary))", strokeWidth: 1, strokeDasharray: "4 4" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="encontros"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2.5}
                    fill="url(#colorEncontros)"
                    dot={{ r: 4, fill: "hsl(var(--primary))", strokeWidth: 2, stroke: "hsl(var(--card))" }}
                    activeDot={{ r: 6, fill: "hsl(var(--primary))", strokeWidth: 2, stroke: "hsl(var(--card))" }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
