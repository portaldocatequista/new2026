import { PageTransition, StaggerContainer, StaggerItem } from "@/components/motion";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart3, Users, BookOpen, CalendarDays, MessageCircle, TrendingUp, GraduationCap, Crown, Activity } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";

function useAdminMetricas() {
  return useQuery({
    queryKey: ["admin-metricas"],
    queryFn: async () => {
      const data = await api.get("/admin/metrics");
      return data;
    },
    staleTime: 60_000,
  });
}

export default function AdminMetricas() {
  const { data, isLoading } = useAdminMetricas();

  const stats = [
    { label: "Catequistas", value: data?.totalUsers ?? 0, icon: Users, color: "from-primary to-primary/70" },
    { label: "Ativas (30d)", value: data?.activeUsers ?? 0, icon: Activity, color: "from-success to-success/70" },
    { label: "Catequizandos", value: data?.totalCatequizandos ?? 0, icon: GraduationCap, color: "from-primary/80 to-secondary" },
    { label: "Turmas", value: data?.totalTurmas ?? 0, icon: CalendarDays, color: "from-secondary to-secondary/70" },
    { label: "Encontros", value: data?.totalEncontros ?? 0, icon: CalendarDays, color: "from-primary to-secondary" },
    { label: "Posts", value: data?.totalPosts ?? 0, icon: MessageCircle, color: "from-secondary to-accent" },
  ];

  return (
    <PageTransition>
      <div className="space-y-6 max-w-5xl mx-auto">
        <PageHeader
          title="Métricas da Plataforma"
          description="Visão geral de uso e crescimento"
          icon={BarChart3}
          gradient="from-primary to-secondary"
        />

        <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {stats.map((s) => (
            <StaggerItem key={s.label}>
              <Card className="border-0 shadow-card">
                <CardContent className="p-4 text-center">
                  <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center mx-auto mb-2`}>
                    <s.icon className="h-5 w-5 text-white" />
                  </div>
                  {isLoading ? (
                    <Skeleton className="h-8 w-12 mx-auto mb-1" />
                  ) : (
                    <p className="text-2xl font-bold text-foreground">{s.value}</p>
                  )}
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </StaggerContainer>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                Novos cadastros por mês
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-[200px] w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={data?.monthlyRegistrations}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 13 }} />
                    <Bar dataKey="count" name="Cadastros" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-card">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MessageCircle className="h-4 w-4 text-secondary" />
                Posts por semana
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <Skeleton className="h-[200px] w-full" />
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <LineChart data={data?.postsPerWeek}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 8, fontSize: 13 }} />
                    <Line type="monotone" dataKey="count" name="Posts" stroke="hsl(var(--secondary))" strokeWidth={2} dot={{ fill: "hsl(var(--secondary))", r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className="border-0 shadow-card">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Crown className="h-4 w-4 text-secondary" />
              Catequistas com mais turmas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-[160px] w-full" />
            ) : !data?.topCatequistas?.length ? (
              <p className="text-sm text-muted-foreground text-center py-6">Nenhuma turma cadastrada ainda.</p>
            ) : (
              <div className="space-y-3">
                {data.topCatequistas.map((c, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className={`flex-shrink-0 h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${i < 3 ? "bg-gradient-to-br from-secondary to-secondary/70 text-white" : "bg-muted text-muted-foreground"}`}>
                      {i + 1}
                    </span>
                    <span className="text-sm font-medium text-foreground flex-1 truncate">{c.nome}</span>
                    <span className="text-sm font-bold text-primary">{c.count} {c.count === 1 ? "turma" : "turmas"}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageTransition>
  );
}