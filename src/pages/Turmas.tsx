import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/motion";
import {
  Users, Plus, Search, ClipboardCheck, Gift, Loader2, ChevronRight, UserX, ArrowRightLeft,
} from "lucide-react";
import { useTurmasWithCounts, useTurmasFrequency, useCreateTurma, useUpdateTurma, useDeleteTurma, useAllCatequizandos, useOrphanedCatequizandos, useAssignTurma, useTurmas } from "@/hooks/useTurmas";
import { useToast } from "@/hooks/use-toast";
import { PageHeader } from "@/components/PageHeader";
import { TurmaCardSkeleton } from "@/components/TurmaSkeleton";
import { getFrequency } from "@/lib/turma-helpers";
import type { TurmaInsert } from "@/types/database";
import { format, parseISO, differenceInYears } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useDebounce } from "@/hooks/useDebounce";
import { TurmaCard } from "@/components/TurmaCard";
import { TurmaFormDialog } from "@/components/TurmaFormDialog";
import { DeleteTurmaDialog } from "@/components/DeleteTurmaDialog";

export default function Turmas() {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("turmas");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingTurmaId, setEditingTurmaId] = useState<string | null>(null);
  const [formData, setFormData] = useState<TurmaInsert>({ nome: "", tipo_catequese: "infantil" });
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; nome: string; catCount: number } | null>(null);
  const [deleteAction, setDeleteAction] = useState<"set_null" | "transfer" | "delete_all">("set_null");
  const [transferTargetId, setTransferTargetId] = useState("");
  const [faixasEtarias, setFaixasEtarias] = useState<string[]>([]);
  const [globalSearch, setGlobalSearch] = useState("");

  const { data: turmas, isLoading } = useTurmasWithCounts();
  const { data: allTurmasList } = useTurmas();
  const { data: frequencyStats } = useTurmasFrequency();
  const { data: allCatequizandos, isLoading: loadingAllCat } = useAllCatequizandos();
  const { data: orphanedCats } = useOrphanedCatequizandos();
  const createTurma = useCreateTurma();
  const updateTurma = useUpdateTurma();
  const deleteTurma = useDeleteTurma();
  const assignTurma = useAssignTurma();
  const { toast } = useToast();

  const debouncedSearch = useDebounce(searchTerm, 300);
  const debouncedGlobalSearch = useDebounce(globalSearch, 300);

  const filteredTurmas = useMemo(() => {
    return turmas?.filter((t: any) =>
      t.nome.toLowerCase().includes(debouncedSearch.toLowerCase())
    );
  }, [turmas, debouncedSearch]);

  const filteredGlobalCatequizandos = useMemo(() => {
    if (!debouncedGlobalSearch || !allCatequizandos) return [];
    return allCatequizandos.filter((c: any) =>
      c.nome.toLowerCase().includes(debouncedGlobalSearch.toLowerCase())
    ).slice(0, 20);
  }, [allCatequizandos, debouncedGlobalSearch]);

  const handleCreate = async () => {
    if (!formData.nome.trim()) { toast({ title: "Preencha o nome da turma", variant: "destructive" }); return; }
    try {
      await createTurma.mutateAsync(formData);
      toast({ title: "Turma criada com sucesso! 🎉" });
      setDialogOpen(false);
      setFormData({ nome: "", tipo_catequese: "infantil" });
      setFaixasEtarias([]);
    } catch (err: any) { toast({ title: "Erro ao criar turma", description: err.message, variant: "destructive" }); }
  };

  const openEditTurma = (turma: any) => {
    setEditingTurmaId(turma.id);
    setFormData({ nome: turma.nome, tipo_catequese: turma.tipo_catequese, faixa_etaria: turma.faixa_etaria || "", sacramento: turma.sacramento || "", dia_semana: turma.dia_semana || "", horario: turma.horario || "", observacoes: turma.observacoes || "", status: turma.status || "ativa" });
    setFaixasEtarias(turma.faixa_etaria ? turma.faixa_etaria.split(", ").filter(Boolean) : []);
    setEditDialogOpen(true);
  };

  const handleUpdate = async () => {
    if (!formData.nome.trim() || !editingTurmaId) return;
    try {
      await updateTurma.mutateAsync({ id: editingTurmaId, ...formData });
      toast({ title: "Turma atualizada com sucesso! ✏️" });
      setEditDialogOpen(false);
      setEditingTurmaId(null);
      setFormData({ nome: "", tipo_catequese: "infantil" });
    } catch (err: any) { toast({ title: "Erro ao atualizar turma", description: err.message, variant: "destructive" }); }
  };

  const handleDelete = (id: string, nome: string, catCount: number) => {
    setDeleteAction("set_null");
    setTransferTargetId("");
    setDeleteConfirm({ id, nome, catCount });
  };

  const confirmDelete = async () => {
    if (!deleteConfirm) return;
    try {
      await deleteTurma.mutateAsync({
        id: deleteConfirm.id,
        action: deleteAction,
        targetTurmaId: deleteAction === "transfer" ? transferTargetId : undefined,
      });
      toast({ title: "Turma excluída! 🗑️" });
    } catch (err: any) {
      toast({ title: "Erro ao excluir", description: err.message, variant: "destructive" });
    }
    setDeleteConfirm(null);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <PageTransition>
        <PageHeader
          title="Gestão de Turmas"
          description="Organize suas turmas e acompanhe seus catequizandos"
          icon={Users}
          gradient="from-primary to-primary/70"
          actions={
            <>
              <Button 
                onClick={() => setDialogOpen(true)}
                className="gap-2 rounded-xl gradient-primary text-white shadow-sm hover:opacity-90"
              >
                <Plus className="h-4 w-4" />Nova Turma
              </Button>
              <TurmaFormDialog 
                open={dialogOpen} 
                onOpenChange={(open) => { setDialogOpen(open); if (open) { setFormData({ nome: "", tipo_catequese: "infantil" }); setFaixasEtarias([]); } }}
                formData={formData}
                setFormData={setFormData}
                faixasEtarias={faixasEtarias}
                setFaixasEtarias={setFaixasEtarias}
                isEdit={false}
                onSubmit={handleCreate}
                isPending={createTurma.isPending}
              />
            </>
          }
        />

        <TurmaFormDialog 
          open={editDialogOpen} 
          onOpenChange={setEditDialogOpen}
          formData={formData}
          setFormData={setFormData}
          faixasEtarias={faixasEtarias}
          setFaixasEtarias={setFaixasEtarias}
          isEdit={true}
          onSubmit={handleUpdate}
          isPending={updateTurma.isPending}
        />

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-muted/40 rounded-xl p-1 flex-nowrap h-auto gap-1 overflow-x-auto scrollbar-hide w-full justify-start">
            <TabsTrigger value="turmas" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs"><Users className="h-3.5 w-3.5" />Turmas</TabsTrigger>
            <TabsTrigger value="busca" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs"><Search className="h-3.5 w-3.5" />Busca</TabsTrigger>
            <TabsTrigger value="presenca" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs"><ClipboardCheck className="h-3.5 w-3.5" />Presença</TabsTrigger>
            <TabsTrigger value="aniversariantes" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs"><Gift className="h-3.5 w-3.5" />Aniver.</TabsTrigger>
          </TabsList>

          <TabsContent value="turmas" className="mt-5 space-y-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar turma..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" />
            </div>

            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Array.from({ length: 4 }).map((_, i) => <TurmaCardSkeleton key={i} />)}
              </div>
            ) : filteredTurmas && filteredTurmas.length > 0 ? (
              <StaggerContainer className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {filteredTurmas.map((turma: any) => (
                  <StaggerItem key={turma.id}>
                    <TurmaCard 
                      turma={turma} 
                      frequencyStats={frequencyStats} 
                      onEdit={openEditTurma} 
                      onDelete={handleDelete} 
                    />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            ) : (
              <Card className="border-0 shadow-card">
                <CardContent className="p-12 flex flex-col items-center justify-center text-center">
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center mb-5 shadow-sm">
                    <Users className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="font-bold text-lg mb-1">Nenhuma turma cadastrada</h3>
                  <p className="text-sm text-muted-foreground max-w-sm mb-5">Crie sua primeira turma para começar a organizar seus catequizandos.</p>
                  <Button className="gap-2 rounded-xl gradient-primary text-white" onClick={() => setDialogOpen(true)}><Plus className="h-4 w-4" />Criar primeira turma</Button>
                </CardContent>
              </Card>
            )}

            {orphanedCats && orphanedCats.length > 0 && (
              <Card className="border-0 shadow-card overflow-hidden">
                <CardContent className="p-0">
                  <div className="h-1.5 bg-gradient-to-r from-secondary to-secondary/60" />
                  <div className="p-5">
                    <div className="flex items-center gap-2 mb-4">
                      <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center">
                        <UserX className="h-4 w-4 text-white" />
                      </div>
                      <div>
                        <h3 className="font-bold text-sm">Catequizandos sem turma</h3>
                        <p className="text-xs text-muted-foreground">{orphanedCats.length} catequizando{orphanedCats.length > 1 ? "s" : ""} aguardando atribuição</p>
                      </div>
                    </div>
                    <div className="space-y-2">
                      {orphanedCats.map((cat: any) => (
                        <div key={cat.id} className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 hover:bg-muted/50 transition-colors">
                          {cat.foto_url ? (
                            <img src={cat.foto_url} alt={cat.nome} className="h-9 w-9 rounded-xl object-cover shadow-sm" />
                          ) : (
                            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center shrink-0">
                              <span className="text-xs font-bold text-white">{cat.nome.charAt(0)}</span>
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold truncate">{cat.nome}</p>
                            {cat.data_nascimento && (
                              <p className="text-[11px] text-muted-foreground">
                                {format(parseISO(cat.data_nascimento), "dd/MM/yyyy")}
                              </p>
                            )}
                          </div>
                          <Select onValueChange={(turmaId) => {
                            assignTurma.mutate({ catequizandoId: cat.id, turmaId }, {
                              onSuccess: () => toast({ title: `${cat.nome} atribuído à turma! ✅` }),
                              onError: (err: any) => toast({ title: "Erro", description: err.message, variant: "destructive" }),
                            });
                          }}>
                            <SelectTrigger className="w-auto h-8 rounded-lg text-xs gap-1.5 border-primary/30 text-primary hover:bg-primary/5">
                              <ArrowRightLeft className="h-3 w-3" />
                              <SelectValue placeholder="Atribuir" />
                            </SelectTrigger>
                            <SelectContent>
                              {(allTurmasList || []).map((t) => (
                                <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="busca" className="mt-5 space-y-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar catequizando em todas as turmas..."
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                className="pl-10 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20"
                autoFocus
              />
            </div>

            {loadingAllCat ? (
              <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
            ) : debouncedGlobalSearch && filteredGlobalCatequizandos.length > 0 ? (
              <StaggerContainer className="space-y-2">
                {filteredGlobalCatequizandos.map((cat: any) => (
                  <StaggerItem key={cat.id}>
                    <Card
                      className="border-0 shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer card-shine"
                      onClick={() => navigate(`/turmas/${cat.turma_id}`)}
                    >
                      <CardContent className="p-4 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shrink-0 shadow-sm">
                          <span className="text-sm font-bold text-white">{cat.nome.charAt(0).toUpperCase()}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-sm truncate">{cat.nome}</h3>
                          <p className="text-xs text-muted-foreground">
                            {cat.turmas?.nome && <span>Turma: {cat.turmas.nome}</span>}
                            {cat.data_nascimento && <span> • {differenceInYears(new Date(), parseISO(cat.data_nascimento))} anos</span>}
                          </p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </CardContent>
                    </Card>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            ) : debouncedGlobalSearch ? (
              <div className="text-center py-12 text-sm text-muted-foreground">Nenhum catequizando encontrado para "{debouncedGlobalSearch}"</div>
            ) : (
              <div className="text-center py-12 text-sm text-muted-foreground">Digite o nome de um catequizando para buscar em todas as turmas</div>
            )}
          </TabsContent>

          <TabsContent value="presenca" className="mt-5">
            <Card className="border-0 shadow-card">
              <CardContent className="p-12 flex flex-col items-center justify-center text-center">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center mb-5 shadow-sm">
                  <ClipboardCheck className="h-8 w-8 text-white" />
                </div>
                <h3 className="font-bold text-lg mb-1">Controle de presença</h3>
                <p className="text-sm text-muted-foreground max-w-sm">Acesse uma turma para registrar a presença de cada encontro.</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="aniversariantes" className="mt-5">
            <AniversariantesGlobal />
          </TabsContent>
        </Tabs>
      </PageTransition>

      <DeleteTurmaDialog 
        deleteConfirm={deleteConfirm} 
        onOpenChange={(open) => !open && setDeleteConfirm(null)}
        deleteAction={deleteAction}
        setDeleteAction={setDeleteAction}
        transferTargetId={transferTargetId}
        setTransferTargetId={setTransferTargetId}
        allTurmasList={allTurmasList}
        onConfirm={confirmDelete}
        isPending={deleteTurma.isPending}
      />
    </div>
  );
}

function AniversariantesGlobal() {
  const navigate = useNavigate();
  const { data: allCatequizandos, isLoading } = useAllCatequizandos();
  const currentMonth = new Date().getMonth();
  const aniversariantes = allCatequizandos?.filter((c: any) => {
    if (!c.data_nascimento) return false;
    return parseISO(c.data_nascimento).getMonth() === currentMonth;
  });

  if (isLoading) return <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  if (!aniversariantes || aniversariantes.length === 0) {
    return (
      <Card className="border-0 shadow-card">
        <CardContent className="p-12 flex flex-col items-center text-center">
          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center mb-5 shadow-sm">
            <Gift className="h-8 w-8 text-white" />
          </div>
          <h3 className="font-bold text-lg mb-1">Nenhum aniversariante este mês</h3>
          <p className="text-sm text-muted-foreground max-w-sm">Cadastre catequizandos com data de nascimento para ver os aniversariantes.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <StaggerContainer className="space-y-2">
      {aniversariantes.map((cat: any) => (
        <StaggerItem key={cat.id}>
          <Card className="border-0 shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer card-shine" onClick={() => navigate(`/turmas/${cat.turma_id}`)}>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center shrink-0 shadow-sm">
                <Gift className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm">{cat.nome}</h3>
                <p className="text-xs text-muted-foreground">
                  {cat.data_nascimento && format(parseISO(cat.data_nascimento), "dd 'de' MMMM", { locale: ptBR })}
                  {" — "}{differenceInYears(new Date(), parseISO(cat.data_nascimento))} anos
                  {cat.turmas?.nome && <span className="ml-2">• {cat.turmas.nome}</span>}
                </p>
              </div>
            </CardContent>
          </Card>
        </StaggerItem>
      ))}
    </StaggerContainer>
  );
}
