import { PageTransition, StaggerContainer, StaggerItem } from "@/components/motion";
import { Card, CardContent } from "@/components/ui/card";
import { PageHeader } from "@/components/PageHeader";
import { BookOpen, Settings, Users, BarChart3, MessageCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useMateriais } from "@/hooks/useMateriais";

export default function Admin() {
  const navigate = useNavigate();
  const { data: materiais } = useMateriais();

  const modules = [
    {
      title: "Métricas",
      description: "Visão geral de uso, crescimento e engajamento da plataforma",
      icon: BarChart3,
      gradient: "from-primary to-secondary",
      stats: "Gráficos e totais",
      url: "/admin/metricas",
    },
    {
      title: "Usuários",
      description: "Gerencie catequistas, atribua roles de admin ou moderador",
      icon: Users,
      gradient: "from-primary to-primary/70",
      stats: "Gestão de roles",
      url: "/admin/usuarios",
    },
    {
      title: "Materiais Prontos",
      description: "Cadastre, edite e organize PDFs, atividades e dinâmicas",
      icon: BookOpen,
      gradient: "from-secondary to-secondary/70",
      stats: `${materiais?.length || 0} materiais`,
      url: "/admin/materiais",
    },
    {
      title: "Comunidade",
      description: "Modere posts, remova conteúdo impróprio",
      icon: MessageCircle,
      gradient: "from-secondary to-primary",
      stats: "Moderação",
      url: "/admin/comunidade",
    },
  ];

  return (
    <PageTransition>
      <div className="space-y-6 max-w-4xl mx-auto">
        <PageHeader
          title="Painel Administrativo"
          description="Gerencie o conteúdo e configurações da plataforma"
          icon={Settings}
          gradient="from-foreground/80 to-foreground/50"
        />

        <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {modules.map((mod) => (
            <StaggerItem key={mod.title}>
              <Card
                className="border-0 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 cursor-pointer group"
                onClick={() => navigate(mod.url)}
              >
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <div className={`h-14 w-14 rounded-2xl bg-gradient-to-br ${mod.gradient} flex items-center justify-center shadow-md group-hover:scale-105 transition-transform`}>
                      <mod.icon className="h-7 w-7 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-bold text-base">{mod.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">{mod.description}</p>
                      <p className="text-xs font-semibold text-primary mt-2">{mod.stats}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </div>
    </PageTransition>
  );
}
