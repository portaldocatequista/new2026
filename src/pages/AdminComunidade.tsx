import { useState } from "react";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/motion";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageCircle, Trash2, Eye, AlertTriangle } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { useConfirm } from "@/hooks/useConfirm";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

function useAllPosts() {
  return useQuery({
    queryKey: ["admin-posts"],
    queryFn: async () => {
      return api.get("/posts/admin");
    },
  });
}

export default function AdminComunidade() {
  const { data: posts, isLoading } = useAllPosts();
  const qc = useQueryClient();
  const { confirm, ConfirmDialog } = useConfirm();
  const [search, setSearch] = useState("");

  const handleDelete = async (id: string) => {
    const ok = await confirm({ title: "Remover post", description: "Remover este post permanentemente?" });
    if (!ok) return;
    try {
      await api.delete(`/posts/${id}`);
      toast.success("Post removido");
      qc.invalidateQueries({ queryKey: ["admin-posts"] });
    } catch {
      toast.error("Erro ao remover post");
    }
  };

  const filtered = (posts || []).filter(
    (p: any) =>
      (p.conteudo || "").toLowerCase().includes(search.toLowerCase()) ||
      (p.profile?.nome || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageTransition>
      <ConfirmDialog />
      <div className="space-y-6 max-w-4xl mx-auto">
        <PageHeader
          title="Moderação da Comunidade"
          description={`${posts?.length || 0} posts no total`}
          icon={MessageCircle}
          gradient="from-secondary to-primary"
        />

        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por conteúdo ou autor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-28 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <StaggerContainer className="space-y-3">
            {filtered.map((post: any) => {
              const curtidas = post.curtidas?.[0]?.count || 0;
              const comentarios = post.comentarios?.[0]?.count || 0;
              return (
                <StaggerItem key={post.id}>
                  <Card className="border-0 shadow-card">
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-9 w-9 shrink-0">
                          <AvatarImage src={post.profile?.avatar_url || undefined} />
                          <AvatarFallback className="bg-primary/10 text-primary text-xs">
                            {(post.profile?.nome || "?")[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-sm">{post.profile?.nome || "Anônimo"}</span>
                            <Badge variant="outline" className="text-[10px]">{post.categoria || "geral"}</Badge>
                            <span className="text-[11px] text-muted-foreground ml-auto shrink-0">
                              {new Date(post.created_at).toLocaleDateString("pt-BR")}
                            </span>
                          </div>
                          <p className="text-sm text-foreground/80 mt-1 line-clamp-2">{post.conteudo}</p>
                          {post.imagem_url && (
                            <img
                              src={post.imagem_url}
                              alt=""
                              className="mt-2 rounded-lg max-h-32 object-cover"
                            />
                          )}
                          <div className="flex items-center gap-4 mt-2">
                            <span className="text-xs text-muted-foreground">❤️ {curtidas}</span>
                            <span className="text-xs text-muted-foreground">💬 {comentarios}</span>
                            <div className="ml-auto">
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-7 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                                onClick={() => handleDelete(post.id)}
                              >
                                <Trash2 className="h-3.5 w-3.5 mr-1" />
                                Remover
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </StaggerItem>
              );
            })}
            {filtered.length === 0 && (
              <p className="text-center text-muted-foreground text-sm py-8">Nenhum post encontrado.</p>
            )}
          </StaggerContainer>
        )}
      </div>
    </PageTransition>
  );
}
