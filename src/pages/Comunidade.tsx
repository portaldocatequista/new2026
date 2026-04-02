import { useState, useMemo } from "react";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  MessageCircle, Plus, Heart, MessageSquare, Loader2, Send,
  Search, X, Pencil, Trash2, MoreHorizontal,
} from "lucide-react";
import {
  usePosts, useUpdatePost, useDeletePost,
  useToggleCurtida, useUserCurtidas,
  useComentarios, useCreateComentario, useDeleteComentario,
} from "@/hooks/useComunidade";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { PageHeader } from "@/components/PageHeader";
import { NewPostDialog } from "@/components/NewPostDialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const categorias = [
  "Todas", "Catequese Infantil", "Primeira Eucaristia", "Crisma",
  "Dinâmicas", "Atividades", "Orações", "Dicas", "Relatos",
];

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "agora";
  if (diffMin < 60) return `há ${diffMin}min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `há ${diffH}h`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return `há ${diffD}d`;
  if (diffD < 30) return `há ${Math.floor(diffD / 7)}sem`;
  return date.toLocaleDateString("pt-BR");
}

function renderMentions(text: string) {
  const parts = text.split(/(@\w+)/g);
  return parts.map((part, i) => {
    if (part.startsWith("@")) {
      return <span key={i} className="text-primary font-semibold hover:underline cursor-pointer">{part}</span>;
    }
    return part;
  });
}

export default function Comunidade() {
  const [selectedCategory, setSelectedCategory] = useState("Todas");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [commentingPostId, setCommentingPostId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [editingPost, setEditingPost] = useState<{ id: string; conteudo: string; categoria: string } | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; label: string } | null>(null);
  const [sortBy, setSortBy] = useState<"recent" | "popular">("recent");

  const { user } = useAuth();
  const { data: posts, isLoading, isError } = usePosts(selectedCategory);
  const { data: userCurtidas } = useUserCurtidas();
  const updatePost = useUpdatePost();
  const deletePost = useDeletePost();
  const toggleCurtida = useToggleCurtida();
  const { toast } = useToast();

  const filteredPosts = useMemo(() => {
    if (!posts) return [];
    let list = posts as any[];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      list = list.filter((p: any) =>
        p.conteudo.toLowerCase().includes(q) ||
        p.profiles?.nome?.toLowerCase().includes(q) ||
        p.categoria?.toLowerCase().includes(q)
      );
    }
    if (sortBy === "popular") {
      list = [...list].sort((a: any, b: any) => {
        const aLikes = a.curtidas?.[0]?.count || 0;
        const bLikes = b.curtidas?.[0]?.count || 0;
        return bLikes - aLikes;
      });
    }
    return list;
  }, [posts, searchQuery, sortBy]);

  const handleEditPost = async () => {
    if (!editingPost || !editingPost.conteudo.trim()) return;
    try {
      await updatePost.mutateAsync({ id: editingPost.id, conteudo: editingPost.conteudo, categoria: editingPost.categoria });
      toast({ title: "Publicação editada! ✏️" });
      setEditingPost(null);
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleDeletePost = async () => {
    if (!deleteConfirm) return;
    try {
      await deletePost.mutateAsync(deleteConfirm.id);
      toast({ title: "Publicação excluída 🗑️" });
      setDeleteConfirm(null);
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const curtidaSet = new Set(userCurtidas || []);

  return (
    <PageTransition><div className="space-y-6 max-w-3xl mx-auto">
      <PageHeader
        title="Comunidade"
        description="Conecte-se e compartilhe com outras catequistas"
        icon={MessageCircle}
        gradient="from-primary/80 to-accent/80"
        actions={
          <NewPostDialog open={dialogOpen} onOpenChange={setDialogOpen} />
        }
      />

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar publicações..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-9 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20"
        />
        {searchQuery && (
          <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Category filter + sort */}
      <div className="flex items-center gap-2">
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide flex-1">
          {categorias.map((cat) => (
            <button key={cat} onClick={() => setSelectedCategory(cat)} className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-300 ${selectedCategory === cat ? "gradient-primary text-white shadow-sm" : "bg-muted/60 text-muted-foreground hover:bg-muted"}`}>{cat}</button>
          ))}
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as "recent" | "popular")}
          className="h-9 px-3 rounded-xl text-xs font-semibold bg-muted/60 text-muted-foreground border-0 cursor-pointer shrink-0"
        >
          <option value="recent">Recentes</option>
          <option value="popular">Populares</option>
        </select>
      </div>

      {/* Posts */}
      {isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
      ) : isError ? (
        <Card className="border-0 shadow-card">
          <CardContent className="p-12 flex flex-col items-center text-center">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-destructive/80 to-destructive/50 flex items-center justify-center mb-5 shadow-sm">
              <MessageCircle className="h-8 w-8 text-white" />
            </div>
            <h3 className="font-bold text-lg mb-2">Erro ao carregar</h3>
            <p className="text-sm text-muted-foreground max-w-md">Não foi possível carregar as publicações. Tente novamente mais tarde.</p>
          </CardContent>
        </Card>
      ) : filteredPosts.length > 0 ? (
        <StaggerContainer className="space-y-3">
          {filteredPosts.map((post: any) => {
            const isOwner = user?.id === post.user_id;
            const isLiked = curtidaSet.has(post.id);
            const curtidaCount = post.curtidas?.[0]?.count || 0;
            const comentarioCount = post.comentarios?.[0]?.count || 0;

            return (
              <StaggerItem key={post.id}>
                <Card className="border-0 shadow-card hover:shadow-card-hover transition-all duration-300 group card-shine">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-sm overflow-hidden">
                        {post.profiles?.avatar_url ? (
                          <img src={post.profiles.avatar_url} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <span className="text-xs font-bold text-white">{post.profiles?.nome?.[0]?.toUpperCase() || "?"}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold">{post.profiles?.nome || "Catequista"}</p>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0 rounded-lg">{post.categoria}</Badge>
                          <span className="text-[10px] text-muted-foreground">{timeAgo(post.created_at)}</span>
                        </div>
                      </div>
                      {isOwner && (
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button size="icon" variant="ghost" className="h-8 w-8 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl">
                            <DropdownMenuItem onClick={() => setEditingPost({ id: post.id, conteudo: post.conteudo, categoria: post.categoria })}>
                              <Pencil className="h-3.5 w-3.5 mr-2" />Editar
                            </DropdownMenuItem>
                            <DropdownMenuItem className="text-destructive" onClick={() => setDeleteConfirm({ id: post.id, label: post.conteudo.slice(0, 40) })}>
                              <Trash2 className="h-3.5 w-3.5 mr-2" />Excluir
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      )}
                    </div>
                    <p className="text-sm whitespace-pre-wrap mb-3">{renderMentions(post.conteudo)}</p>
                    {post.imagem_url && (
                      <div className="mb-3 rounded-xl overflow-hidden border border-border/30">
                        <img src={post.imagem_url} alt="" className="w-full max-h-80 object-cover" loading="lazy" />
                      </div>
                    )}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <button
                        onClick={() => toggleCurtida.mutate(post.id)}
                        className={`flex items-center gap-1.5 transition-colors px-2 py-1 rounded-lg ${isLiked ? "text-destructive bg-destructive/5" : "hover:text-destructive hover:bg-destructive/5"}`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${isLiked ? "fill-current" : ""}`} />
                        {isLiked ? curtidaCount || 1 : curtidaCount}
                      </button>
                      <button
                        onClick={() => setCommentingPostId(commentingPostId === post.id ? null : post.id)}
                        className={`flex items-center gap-1.5 transition-colors px-2 py-1 rounded-lg ${commentingPostId === post.id ? "text-primary bg-primary/5" : "hover:text-primary hover:bg-primary/5"}`}
                      >
                        <MessageSquare className="h-3.5 w-3.5" />{comentarioCount}
                      </button>
                    </div>
                    {commentingPostId === post.id && <CommentSection postId={post.id} currentUserId={user?.id} />}
                  </CardContent>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      ) : (
        <Card className="border-0 shadow-card">
          <CardContent className="p-12 flex flex-col items-center text-center">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/80 to-accent/80 flex items-center justify-center mb-5 shadow-sm">
              <MessageCircle className="h-8 w-8 text-white" />
            </div>
            <h3 className="font-bold text-lg mb-2">
              {searchQuery ? "Nenhuma publicação encontrada" : "A comunidade está começando! 🕊️"}
            </h3>
            <p className="text-sm text-muted-foreground max-w-md mb-5">
              {searchQuery ? "Tente outra busca." : "Seja a primeira a compartilhar!"}
            </p>
            {!searchQuery && (
              <Button onClick={() => setDialogOpen(true)} className="gap-2 rounded-xl gradient-primary text-white"><Plus className="h-4 w-4" />Fazer publicação</Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Edit Post Dialog */}
      <Dialog open={!!editingPost} onOpenChange={(o) => { if (!o) setEditingPost(null); }}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>Editar publicação</DialogTitle></DialogHeader>
          {editingPost && (
            <div className="space-y-4 mt-2">
              <div>
                <Label>Categoria</Label>
                <Select value={editingPost.categoria} onValueChange={(v) => setEditingPost({ ...editingPost, categoria: v })}>
                  <SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {categorias.filter((c) => c !== "Todas").map((cat) => (
                      <SelectItem key={cat} value={cat.toLowerCase()}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Conteúdo</Label>
                <Textarea className="mt-1.5 min-h-[120px] rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" value={editingPost.conteudo} onChange={(e) => setEditingPost({ ...editingPost, conteudo: e.target.value })} />
              </div>
              <Button className="w-full h-11 rounded-xl gradient-primary text-white" onClick={handleEditPost} disabled={updatePost.isPending}>
                {updatePost.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Salvar alterações
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirm */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={(o) => { if (!o) setDeleteConfirm(null); }}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir publicação?</AlertDialogTitle>
            <AlertDialogDescription>Essa ação não pode ser desfeita. A publicação e seus comentários serão removidos permanentemente.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
            <AlertDialogAction className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={handleDeletePost}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div></PageTransition>
  );
}

function CommentSection({ postId, currentUserId }: { postId: string; currentUserId?: string }) {
  const { data: comentarios, isLoading } = useComentarios(postId);
  const createComentario = useCreateComentario();
  const deleteComentario = useDeleteComentario();
  const [text, setText] = useState("");
  const { toast } = useToast();

  const handleSend = async () => {
    if (!text.trim()) return;
    try { await createComentario.mutateAsync({ postId, conteudo: text }); setText(""); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleDelete = async (id: string) => {
    try { await deleteComentario.mutateAsync({ id, postId }); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  return (
    <div className="mt-3 pt-3 border-t border-border/50 space-y-2">
      {isLoading ? (
        <Loader2 className="h-4 w-4 animate-spin text-primary mx-auto" />
      ) : comentarios && comentarios.length > 0 ? (
        comentarios.map((c: any) => (
          <div key={c.id} className="flex gap-2 text-xs group/comment">
            <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shrink-0 overflow-hidden">
              {c.profiles?.avatar_url ? (
                <img src={c.profiles.avatar_url} alt="" className="h-full w-full object-cover" />
              ) : (
                <span className="text-[10px] font-bold text-white">{c.profiles?.nome?.[0]?.toUpperCase() || "?"}</span>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1">
                <span className="font-bold">{c.profiles?.nome || "Catequista"}</span>
                <span className="text-muted-foreground text-[10px]">{timeAgo(c.created_at)}</span>
              </div>
              <p className="text-muted-foreground">{c.conteudo}</p>
            </div>
            {currentUserId === c.user_id && (
              <button
                onClick={() => handleDelete(c.id)}
                className="opacity-0 group-hover/comment:opacity-100 text-muted-foreground hover:text-destructive transition-all p-1"
                title="Excluir comentário"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </div>
        ))
      ) : null}
      <div className="flex gap-2">
        <Input placeholder="Escreva um comentário..." value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && handleSend()} className="text-xs h-9 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" />
        <Button size="sm" className="h-9 px-3 rounded-xl gradient-primary text-white" onClick={handleSend} disabled={createComentario.isPending}>
          <Send className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
