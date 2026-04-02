import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { format, differenceInYears, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { PageHeader } from "@/components/PageHeader";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/motion";
import {
  UserCheck, Search, Plus, Users, Phone, Gift, Eye, Edit2, Trash2, Loader2,
  ArrowRightLeft, Filter, X, UserX, Camera,
} from "lucide-react";
import {
  useAllCatequizandos, useOrphanedCatequizandos, useTurmas,
  useCreateCatequizando, useUpdateCatequizando, useDeleteCatequizando,
  useAssignTurma,
} from "@/hooks/useTurmas";
import { useToast } from "@/hooks/use-toast";
import { useConfirm } from "@/hooks/useConfirm";
import { useDebounce } from "@/hooks/useDebounce";
import { getAvatarColor } from "@/lib/turma-helpers";
import type { Catequizando, CatequizandoInsert } from "@/types/database";
import { api } from "@/lib/api";

export default function Catequizandos() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { confirm, ConfirmDialog } = useConfirm();

  const { data: allCatequizandos, isLoading } = useAllCatequizandos();
  const { data: orphanedCats } = useOrphanedCatequizandos();
  const { data: turmas } = useTurmas();
  const createCat = useCreateCatequizando();
  const updateCat = useUpdateCatequizando();
  const deleteCat = useDeleteCatequizando();
  const assignTurma = useAssignTurma();

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 300);
  const [filterTurma, setFilterTurma] = useState<string>("todas");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Catequizando | null>(null);
  const [viewingCat, setViewingCat] = useState<any | null>(null);
  const [form, setForm] = useState<Partial<CatequizandoInsert>>({ nome: "" });
  const [formTurmaId, setFormTurmaId] = useState<string>("");
  const [catFotoFile, setCatFotoFile] = useState<File | null>(null);
  const [catFotoPreview, setCatFotoPreview] = useState<string | null>(null);

  // Transfer state
  const [transferCatId, setTransferCatId] = useState<string | null>(null);
  const [transferTurmaId, setTransferTurmaId] = useState<string>("");

  const filtered = useMemo(() => {
    let list = allCatequizandos || [];
    if (debouncedSearch) {
      const q = debouncedSearch.toLowerCase();
      list = list.filter((c: any) =>
        c.nome.toLowerCase().includes(q) ||
        c.nome_responsavel?.toLowerCase().includes(q) ||
        c.telefone_responsavel?.includes(q)
      );
    }
    if (filterTurma === "sem_turma") {
      list = list.filter((c: any) => !c.turma_id);
    } else if (filterTurma !== "todas") {
      list = list.filter((c: any) => c.turma_id === filterTurma);
    }
    return list;
  }, [allCatequizandos, debouncedSearch, filterTurma]);

  const totalCat = allCatequizandos?.length || 0;
  const orphanedCount = orphanedCats?.length || 0;

  const calcAge = (d: string | null) => {
    if (!d) return null;
    return differenceInYears(new Date(), parseISO(d));
  };

  const uploadCatFoto = async (file: File): Promise<string> => {
    // Mock upload for now
    return "https://github.com/shadcn.png";
  };

  const openNew = () => {
    setEditingCat(null);
    setForm({ nome: "" });
    setFormTurmaId("");
    setCatFotoFile(null);
    setCatFotoPreview(null);
    setDialogOpen(true);
  };

  const openEdit = (cat: any) => {
    setEditingCat(cat);
    setForm({
      nome: cat.nome,
      data_nascimento: cat.data_nascimento || undefined,
      nome_responsavel: cat.nome_responsavel || undefined,
      telefone_responsavel: cat.telefone_responsavel || undefined,
      email_responsavel: cat.email_responsavel || undefined,
      foto_url: cat.foto_url || undefined,
      observacoes: cat.observacoes || undefined,
    });
    setFormTurmaId(cat.turma_id || "");
    setCatFotoPreview(cat.foto_url || null);
    setCatFotoFile(null);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.nome?.trim()) {
      toast({ title: "Preencha o nome", variant: "destructive" });
      return;
    }
    try {
      let foto_url = form.foto_url;
      if (catFotoFile) foto_url = await uploadCatFoto(catFotoFile);

      if (editingCat) {
        await updateCat.mutateAsync({
          id: editingCat.id,
          ...form,
          foto_url,
          turma_id: formTurmaId || null,
        } as any);
        toast({ title: "Catequizando atualizado! ✏️" });
      } else {
        if (!formTurmaId) {
          toast({ title: "Selecione uma turma", variant: "destructive" });
          return;
        }
        await createCat.mutateAsync({
          ...form,
          foto_url,
          turma_id: formTurmaId,
          nome: form.nome!,
        });
        toast({ title: "Catequizando cadastrado! 🎉" });
      }
      setDialogOpen(false);
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (cat: any) => {
    const ok = await confirm({
      title: `Excluir "${cat.nome}"?`,
      description: "O catequizando e seus registros serão removidos permanentemente.",
      confirmLabel: "Excluir",
    });
    if (!ok) return;
    try {
      await deleteCat.mutateAsync(cat.id);
      toast({ title: "Catequizando excluído" });
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    }
  };

  const handleTransfer = async () => {
    if (!transferCatId || !transferTurmaId) return;
    try {
      await assignTurma.mutateAsync({ catequizandoId: transferCatId, turmaId: transferTurmaId });
      toast({ title: "Catequizando transferido! 🔄" });
      setTransferCatId(null);
      setTransferTurmaId("");
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    }
  };

  const handleFotoChange = (file: File | null) => {
    if (!file) {
      setCatFotoFile(null);
      setCatFotoPreview(null);
      setForm({ ...form, foto_url: undefined });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Imagem muito grande", description: "Máximo: 5MB", variant: "destructive" });
      return;
    }
    setCatFotoFile(file);
    setCatFotoPreview(URL.createObjectURL(file));
  };

  return (
    <PageTransition>
      <ConfirmDialog />
      <div className="space-y-6 max-w-5xl mx-auto">
        <PageHeader
          title="Catequizandos"
          description={`${totalCat} catequizando${totalCat !== 1 ? "s" : ""} cadastrados${orphanedCount > 0 ? ` • ${orphanedCount} sem turma` : ""}`}
          icon={UserCheck}
          gradient="from-secondary to-primary"
        />

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <Card className="border-0 shadow-card">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-primary">{totalCat}</p>
              <p className="text-xs text-muted-foreground">Total</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-card">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-secondary">{turmas?.length || 0}</p>
              <p className="text-xs text-muted-foreground">Turmas</p>
            </CardContent>
          </Card>
          <Card className="border-0 shadow-card col-span-2 sm:col-span-1">
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-destructive">{orphanedCount}</p>
              <p className="text-xs text-muted-foreground">Sem turma</p>
            </CardContent>
          </Card>
        </div>

        {/* Search + Filter + New */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome, responsável ou telefone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 rounded-xl"
            />
          </div>
          <Select value={filterTurma} onValueChange={setFilterTurma}>
            <SelectTrigger className="w-full sm:w-[200px] rounded-xl">
              <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
              <SelectValue placeholder="Filtrar turma" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas as turmas</SelectItem>
              <SelectItem value="sem_turma">Sem turma</SelectItem>
              {turmas?.map((t) => (
                <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button className="gap-2 rounded-xl gradient-primary text-white shrink-0" onClick={openNew}>
            <Plus className="h-4 w-4" /> Novo
          </Button>
        </div>

        {/* List */}
        {isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
        ) : filtered.length === 0 ? (
          <Card className="border-0 shadow-card">
            <CardContent className="flex flex-col items-center py-12">
              <UserX className="h-12 w-12 text-muted-foreground/30 mb-3" />
              <h3 className="font-bold text-lg mb-1">Nenhum catequizando encontrado</h3>
              <p className="text-sm text-muted-foreground">
                {debouncedSearch ? "Tente outro termo de busca." : "Cadastre seu primeiro catequizando."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <StaggerContainer className="space-y-2">
            {filtered.map((cat: any) => {
              const age = calcAge(cat.data_nascimento);
              const avatarColor = getAvatarColor(cat.nome);
              const turmaName = cat.turmas?.nome;
              return (
                <StaggerItem key={cat.id}>
                  <Card className="border-0 shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all duration-200 group">
                    <CardContent className="p-4 flex items-center gap-3">
                      {cat.foto_url ? (
                        <img src={cat.foto_url} alt={cat.nome} className="h-11 w-11 rounded-2xl object-cover shadow-sm" />
                      ) : (
                        <div className={`h-11 w-11 rounded-2xl ${avatarColor} flex items-center justify-center shadow-sm`}>
                          <span className="text-white font-bold text-sm">{cat.nome.charAt(0).toUpperCase()}</span>
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm truncate">{cat.nome}</p>
                          {age !== null && (
                            <span className="text-[10px] text-muted-foreground shrink-0">{age} anos</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-0.5">
                          {turmaName ? (
                            <Badge variant="secondary" className="text-[10px] rounded-lg px-1.5 py-0 h-4">
                              {turmaName}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px] rounded-lg px-1.5 py-0 h-4 border-destructive/30 text-destructive">
                              Sem turma
                            </Badge>
                          )}
                          {cat.telefone_responsavel && (
                            <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                              <Phone className="h-2.5 w-2.5" />{cat.telefone_responsavel}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => setViewingCat(cat)} className="p-2 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button onClick={() => openEdit(cat)} className="p-2 rounded-xl text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button onClick={() => { setTransferCatId(cat.id); setTransferTurmaId(""); }} className="p-2 rounded-xl text-muted-foreground hover:text-secondary hover:bg-secondary/10 transition-all">
                          <ArrowRightLeft className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(cat)} className="p-2 rounded-xl text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </CardContent>
                  </Card>
                </StaggerItem>
              );
            })}
          </StaggerContainer>
        )}
      </div>

      {/* View dialog */}
      <Dialog open={!!viewingCat} onOpenChange={() => setViewingCat(null)}>
        <DialogContent className="rounded-2xl max-w-md">
          <DialogHeader>
            <DialogTitle className="text-lg">Detalhes do catequizando</DialogTitle>
          </DialogHeader>
          {viewingCat && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {viewingCat.foto_url ? (
                  <img src={viewingCat.foto_url} alt="" className="h-16 w-16 rounded-2xl object-cover" />
                ) : (
                  <div className={`h-16 w-16 rounded-2xl ${getAvatarColor(viewingCat.nome)} flex items-center justify-center`}>
                    <span className="text-white font-bold text-xl">{viewingCat.nome.charAt(0).toUpperCase()}</span>
                  </div>
                )}
                <div>
                  <p className="font-bold text-lg">{viewingCat.nome}</p>
                  {viewingCat.data_nascimento && (
                    <p className="text-sm text-muted-foreground">
                      {format(parseISO(viewingCat.data_nascimento), "dd/MM/yyyy")} • {calcAge(viewingCat.data_nascimento)} anos
                    </p>
                  )}
                </div>
              </div>
              <div className="grid gap-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Turma:</span>{" "}
                  <span className="font-medium">{viewingCat.turmas?.nome || "Sem turma"}</span>
                </div>
                {viewingCat.nome_responsavel && (
                  <div>
                    <span className="text-muted-foreground">Responsável:</span>{" "}
                    <span className="font-medium">{viewingCat.nome_responsavel}</span>
                  </div>
                )}
                {viewingCat.telefone_responsavel && (
                  <div>
                    <span className="text-muted-foreground">Telefone:</span>{" "}
                    <span className="font-medium">{viewingCat.telefone_responsavel}</span>
                  </div>
                )}
                {viewingCat.email_responsavel && (
                  <div>
                    <span className="text-muted-foreground">Email:</span>{" "}
                    <span className="font-medium">{viewingCat.email_responsavel}</span>
                  </div>
                )}
                {viewingCat.observacoes && (
                  <div>
                    <span className="text-muted-foreground">Observações:</span>{" "}
                    <span className="font-medium">{viewingCat.observacoes}</span>
                  </div>
                )}
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" className="flex-1 rounded-xl" onClick={() => { setViewingCat(null); openEdit(viewingCat); }}>
                  <Edit2 className="h-4 w-4 mr-2" /> Editar
                </Button>
                {viewingCat.turma_id && (
                  <Button variant="outline" className="flex-1 rounded-xl" onClick={() => { setViewingCat(null); navigate(`/turmas/${viewingCat.turma_id}`); }}>
                    <Users className="h-4 w-4 mr-2" /> Ver turma
                  </Button>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Create/Edit dialog */}
      <Dialog open={dialogOpen} onOpenChange={(v) => { setDialogOpen(v); if (!v) { setEditingCat(null); setForm({ nome: "" }); setFormTurmaId(""); setCatFotoFile(null); setCatFotoPreview(null); } }}>
        <DialogContent className="sm:max-w-md rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingCat ? "Editar Catequizando" : "Cadastrar Catequizando"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            {/* Photo upload */}
            <div className="flex justify-center">
              <label className="relative cursor-pointer group">
                {catFotoPreview ? (
                  <div className="relative">
                    <img src={catFotoPreview} alt="Foto" className="h-20 w-20 rounded-2xl object-cover shadow-sm border-2 border-border/40" />
                    <button type="button" onClick={(e) => { e.preventDefault(); handleFotoChange(null); }} className="absolute -top-1.5 -right-1.5 h-5 w-5 bg-destructive rounded-full flex items-center justify-center text-white shadow-sm"><X className="h-3 w-3" /></button>
                  </div>
                ) : (
                  <div className="h-20 w-20 rounded-2xl bg-muted/50 border-2 border-dashed border-border/60 flex flex-col items-center justify-center group-hover:bg-muted/80 transition-colors">
                    <Camera className="h-5 w-5 text-muted-foreground mb-0.5" />
                    <span className="text-[9px] text-muted-foreground">Foto</span>
                  </div>
                )}
                <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFotoChange(file);
                }} />
              </label>
            </div>
            <div><Label>Nome completo *</Label><Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="Nome do catequizando" value={form.nome || ""} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></div>
            <div>
              <Label>Turma {!editingCat && "*"}</Label>
              <Select value={formTurmaId} onValueChange={setFormTurmaId}>
                <SelectTrigger className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20">
                  <SelectValue placeholder="Selecione a turma" />
                </SelectTrigger>
                <SelectContent>
                  {turmas?.map((t) => (
                    <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div><Label>Data de nascimento</Label><Input type="date" className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" value={form.data_nascimento || ""} onChange={(e) => setForm({ ...form, data_nascimento: e.target.value })} /></div>
            <div><Label>Nome do responsável</Label><Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="Nome do pai/mãe/responsável" value={form.nome_responsavel || ""} onChange={(e) => setForm({ ...form, nome_responsavel: e.target.value })} /></div>
            <div><Label>Telefone do responsável</Label><Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="(00) 00000-0000" value={form.telefone_responsavel || ""} onChange={(e) => setForm({ ...form, telefone_responsavel: e.target.value })} /></div>
            <div><Label>E-mail do responsável</Label><Input type="email" className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="email@exemplo.com" value={form.email_responsavel || ""} onChange={(e) => setForm({ ...form, email_responsavel: e.target.value })} /></div>
            <div><Label>Observações</Label><Textarea className="mt-1.5 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="Observações importantes" value={form.observacoes || ""} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} /></div>
            <Button className="w-full h-11 rounded-xl gradient-primary text-white" onClick={handleSave} disabled={createCat.isPending || updateCat.isPending}>
              {(createCat.isPending || updateCat.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              {editingCat ? "Salvar alterações" : "Cadastrar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Transfer dialog */}
      <Dialog open={!!transferCatId} onOpenChange={() => setTransferCatId(null)}>
        <DialogContent className="rounded-2xl max-w-sm">
          <DialogHeader>
            <DialogTitle>Transferir catequizando</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <Select value={transferTurmaId} onValueChange={setTransferTurmaId}>
              <SelectTrigger className="rounded-xl">
                <SelectValue placeholder="Selecione a nova turma" />
              </SelectTrigger>
              <SelectContent>
                {turmas?.map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button className="w-full rounded-xl gradient-primary text-white" onClick={handleTransfer} disabled={!transferTurmaId || assignTurma.isPending}>
              {assignTurma.isPending && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
              Transferir
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </PageTransition>
  );
}
