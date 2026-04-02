import { useState, useEffect, useMemo } from "react";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/motion";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  CalendarDays, Plus, Search, FileText, CheckSquare,
  ClipboardList, Loader2, Trash2, Eye, Edit2, Copy,
  BookOpen, Target, Cross, Lightbulb, Gamepad2, HandHeart, StickyNote,
  Play, ArrowUpDown, Filter, X, BarChart3, TrendingUp, ListChecks,
} from "lucide-react";
import {
  useEncontros, useCreateEncontro, useUpdateEncontro, useDeleteEncontro,
  useDuplicateEncontro,
  useEncontrosRealizados, useCreateEncontroRealizado, useUpdateEncontroRealizado, useDeleteEncontroRealizado,
  useTarefasCasa, useCreateTarefaCasa, useToggleTarefaCasa, useDeleteTarefaCasa,
  useEncontroStats,
} from "@/hooks/useEncontros";
import { useTurmas } from "@/hooks/useTurmas";
import { useToast } from "@/hooks/use-toast";
import { PageHeader } from "@/components/PageHeader";
import { EncontroCardSkeleton, RealizadoSkeleton, StatCardSkeleton } from "@/components/EncontroSkeleton";
import { ModoEncontro, ModoEncontroButton } from "@/components/ModoEncontro";
import type { Encontro, EncontroInsert } from "@/types/database";

// ─── Constants ────────────────────────────────────────────────

const emptyForm: EncontroInsert = {
  titulo: "", tema: "", objetivo: "", passagem_biblica: "",
  explicacao: "", dinamica: "", atividade: "", oracao_final: "",
  faixa_etaria: "", tipo_catequese: "", tempo_liturgico: "", observacoes: "",
};

const TEMPO_LITURGICO_COLORS: Record<string, { bg: string; text: string; label: string }> = {
  advento: { bg: "bg-[hsl(270,40%,50%)]/15", text: "text-[hsl(270,40%,50%)]", label: "Advento" },
  natal: { bg: "bg-secondary/15", text: "text-secondary", label: "Natal" },
  quaresma: { bg: "bg-[hsl(280,30%,45%)]/15", text: "text-[hsl(280,30%,45%)]", label: "Quaresma" },
  pascoa: { bg: "bg-success/15", text: "text-success", label: "Páscoa" },
  pentecostes: { bg: "bg-destructive/15", text: "text-destructive", label: "Pentecostes" },
  comum: { bg: "bg-muted-foreground/15", text: "text-muted-foreground", label: "Tempo Comum" },
};

const SECTION_ICONS = [
  { key: "passagem_biblica", icon: Cross, label: "Passagem" },
  { key: "explicacao", icon: Lightbulb, label: "Explicação" },
  { key: "dinamica", icon: Gamepad2, label: "Dinâmica" },
  { key: "atividade", icon: ClipboardList, label: "Atividade" },
  { key: "oracao_final", icon: HandHeart, label: "Oração" },
  { key: "observacoes", icon: StickyNote, label: "Notas" },
] as const;

function getCompletude(e: Encontro): number {
  const fields = ["tema", "objetivo", "passagem_biblica", "explicacao", "dinamica", "atividade", "oracao_final"] as const;
  const filled = fields.filter((f) => e[f] && (e[f] as string).trim().length > 0).length;
  return Math.round((filled / fields.length) * 100);
}

// ─── Subcomponents ────────────────────────────────────────────

function FormField({ label, description, icon: Icon, children }: {
  label: string; description?: string; icon?: any; children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="h-4 w-4 text-primary/70" />}
        <Label className="text-sm font-semibold">{label}</Label>
      </div>
      {description && <p className="text-xs text-muted-foreground -mt-0.5 ml-6">{description}</p>}
      <div className={Icon ? "ml-6" : ""}>{children}</div>
    </div>
  );
}

function TempoLiturgicoBadge({ tempo }: { tempo: string | null }) {
  if (!tempo) return null;
  const config = TEMPO_LITURGICO_COLORS[tempo];
  if (!config) return <Badge variant="outline" className="text-[10px] rounded-lg">{tempo}</Badge>;
  return (
    <Badge className={`${config.bg} ${config.text} border-0 text-[10px] rounded-lg font-medium`}>
      {config.label}
    </Badge>
  );
}

function StatCard({ icon: Icon, value, label, gradient }: {
  icon: any; value: number; label: string; gradient: string;
}) {
  return (
    <Card className="border-0 shadow-card hover:shadow-card-hover transition-all duration-300 card-shine card-accent-top">
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`h-10 w-10 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shrink-0 shadow-sm`}>
          <Icon className="h-5 w-5 text-white" />
        </div>
        <div>
          <p className="text-2xl font-bold"><AnimatedCounter value={value} /></p>
          <p className="text-[11px] text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Roteiro Form Dialog ────────────────────────────────────

function RoteiroFormDialog({ open, onOpenChange, initialData, onSubmit, isPending, isEditing }: {
  open: boolean; onOpenChange: (o: boolean) => void;
  initialData: EncontroInsert; onSubmit: (data: EncontroInsert) => void;
  isPending: boolean; isEditing: boolean;
}) {
  const [form, setForm] = useState<EncontroInsert>(initialData);
  const set = (field: keyof EncontroInsert, value: string) => setForm({ ...form, [field]: value });

  useEffect(() => {
    if (open) setForm(initialData);
  }, [open, initialData]);

  const inputClass = "h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20 transition-colors";
  const textareaClass = "rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20 min-h-[80px] transition-colors";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl p-0">
        <div className="gradient-primary p-6 rounded-t-2xl">
          <DialogHeader>
            <DialogTitle className="text-white text-xl font-bold flex items-center gap-2">
              <FileText className="h-5 w-5" />
              {isEditing ? "Editar Roteiro" : "Novo Roteiro de Encontro"}
            </DialogTitle>
            <p className="text-white/70 text-sm mt-1">
              {isEditing ? "Atualize os campos que desejar e salve as alterações." : "Preencha as etapas do seu encontro. Apenas o título é obrigatório."}
            </p>
          </DialogHeader>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">Informações básicas</h3>
            <div className="space-y-4">
              <FormField label="Título do encontro *" description="Um nome claro para identificar este roteiro" icon={FileText}>
                <Input className={inputClass} placeholder="Ex: A parábola do bom samaritano" value={form.titulo} onChange={(e) => set("titulo", e.target.value)} />
              </FormField>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Tema" description="Assunto central a ser trabalhado" icon={BookOpen}>
                  <Input className={inputClass} placeholder="Ex: Amor ao próximo" value={form.tema || ""} onChange={(e) => set("tema", e.target.value)} />
                </FormField>
                <FormField label="Objetivo" description="O que os catequizandos devem aprender" icon={Target}>
                  <Input className={inputClass} placeholder="Ex: Compreender a importância da caridade" value={form.objetivo || ""} onChange={(e) => set("objetivo", e.target.value)} />
                </FormField>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField label="Faixa etária">
                  <Select value={form.faixa_etaria || ""} onValueChange={(v) => set("faixa_etaria", v)}>
                    <SelectTrigger className={inputClass}><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5-7">5 a 7 anos</SelectItem>
                      <SelectItem value="8-10">8 a 10 anos</SelectItem>
                      <SelectItem value="11-14">11 a 14 anos</SelectItem>
                      <SelectItem value="15+">15+ anos</SelectItem>
                      <SelectItem value="adultos">Adultos</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField label="Tipo de catequese">
                  <Select value={form.tipo_catequese || ""} onValueChange={(v) => set("tipo_catequese", v)}>
                    <SelectTrigger className={inputClass}><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="infantil">Catequese Infantil</SelectItem>
                      <SelectItem value="eucaristia">Primeira Eucaristia</SelectItem>
                      <SelectItem value="crisma">Crisma</SelectItem>
                      <SelectItem value="adultos">Adultos</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
                <FormField label="Tempo litúrgico">
                  <Select value={form.tempo_liturgico || ""} onValueChange={(v) => set("tempo_liturgico", v)}>
                    <SelectTrigger className={inputClass}><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="advento">Advento</SelectItem>
                      <SelectItem value="natal">Natal</SelectItem>
                      <SelectItem value="quaresma">Quaresma</SelectItem>
                      <SelectItem value="pascoa">Páscoa</SelectItem>
                      <SelectItem value="pentecostes">Pentecostes</SelectItem>
                      <SelectItem value="comum">Tempo Comum</SelectItem>
                    </SelectContent>
                  </Select>
                </FormField>
              </div>
            </div>
          </div>

          <Separator className="bg-border/40" />

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-4">Conteúdo do encontro</h3>
            <div className="space-y-4">
              <FormField label="Passagem bíblica" description="Versículos que serão lidos ou refletidos" icon={Cross}>
                <Input className={inputClass} placeholder="Ex: Lucas 10, 25-37" value={form.passagem_biblica || ""} onChange={(e) => set("passagem_biblica", e.target.value)} />
              </FormField>
              <FormField label="Explicação / Desenvolvimento" description="Como o tema será apresentado e explicado" icon={Lightbulb}>
                <Textarea className={textareaClass} placeholder="Descreva como você vai introduzir e desenvolver o tema..." value={form.explicacao || ""} onChange={(e) => set("explicacao", e.target.value)} />
              </FormField>
              <FormField label="Dinâmica" description="Atividade interativa para fixar o aprendizado" icon={Gamepad2}>
                <Textarea className={textareaClass} placeholder="Descreva a dinâmica: materiais, passo a passo, tempo..." value={form.dinamica || ""} onChange={(e) => set("dinamica", e.target.value)} />
              </FormField>
              <FormField label="Atividade" description="Exercício ou trabalho para os catequizandos" icon={ClipboardList}>
                <Textarea className={textareaClass} placeholder="Ex: Desenho, colagem, responder perguntas..." value={form.atividade || ""} onChange={(e) => set("atividade", e.target.value)} />
              </FormField>
              <FormField label="Oração final" description="Oração para encerrar o encontro" icon={HandHeart}>
                <Textarea className={textareaClass} placeholder="Escreva a oração ou indique qual será utilizada..." value={form.oracao_final || ""} onChange={(e) => set("oracao_final", e.target.value)} />
              </FormField>
            </div>
          </div>

          <Separator className="bg-border/40" />

          <FormField label="Observações" description="Notas pessoais, lembretes ou materiais necessários" icon={StickyNote}>
            <Textarea className={textareaClass} placeholder="Anotações extras..." value={form.observacoes || ""} onChange={(e) => set("observacoes", e.target.value)} />
          </FormField>

          <Button className="w-full h-12 rounded-xl gradient-primary text-white text-base font-semibold" onClick={() => onSubmit(form)} disabled={isPending}>
            {isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
            {isEditing ? "Salvar alterações" : "Criar Roteiro"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Main Page ────────────────────────────────────────────────

export default function Encontros() {
  const [activeTab, setActiveTab] = useState("roteiros");
  const [searchTerm, setSearchTerm] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingData, setEditingData] = useState<EncontroInsert & { id: string }>({ id: "", ...emptyForm });
  const [realizadoDialogOpen, setRealizadoDialogOpen] = useState(false);
  const [editRealizadoDialogOpen, setEditRealizadoDialogOpen] = useState(false);
  const [editingRealizado, setEditingRealizado] = useState<any>(null);
  const [tarefaDialogOpen, setTarefaDialogOpen] = useState(false);
  const [viewingRoteiro, setViewingRoteiro] = useState<any>(null);
  const [modoEncontroOpen, setModoEncontroOpen] = useState(false);
  const [modoEncontroData, setModoEncontroData] = useState<Encontro | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id: string; label: string } | null>(null);
  const [realizadoForm, setRealizadoForm] = useState({ turma_id: "", data: "", tema_trabalhado: "", materiais_utilizados: "", funcionou_bem: "", dificuldades: "", observacoes: "", encontro_id: "" });
  const [tarefaForm, setTarefaForm] = useState({ turma_id: "", descricao: "", tipo: "geral" });

  // Filters & sort
  const [filterFaixa, setFilterFaixa] = useState("");
  const [filterTipo, setFilterTipo] = useState("");
  const [filterTempo, setFilterTempo] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<"recent" | "title" | "completude">("recent");

  const { data: encontros, isLoading } = useEncontros();
  const { data: realizados, isLoading: loadingRealizados } = useEncontrosRealizados();
  const { data: tarefas, isLoading: loadingTarefas } = useTarefasCasa();
  const { data: turmas } = useTurmas();
  const { data: stats, isLoading: loadingStats } = useEncontroStats();
  const createEncontro = useCreateEncontro();
  const updateEncontro = useUpdateEncontro();
  const deleteEncontro = useDeleteEncontro();
  const duplicateEncontro = useDuplicateEncontro();
  const createRealizado = useCreateEncontroRealizado();
  const updateRealizado = useUpdateEncontroRealizado();
  const deleteRealizado = useDeleteEncontroRealizado();
  const createTarefa = useCreateTarefaCasa();
  const toggleTarefa = useToggleTarefaCasa();
  const deleteTarefa = useDeleteTarefaCasa();
  const { toast } = useToast();

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "n") {
        e.preventDefault();
        setDialogOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  // Auto-fill tema when linking roteiro
  useEffect(() => {
    if (realizadoForm.encontro_id && realizadoForm.encontro_id !== "none") {
      const enc = encontros?.find((e) => e.id === realizadoForm.encontro_id);
      if (enc?.tema && !realizadoForm.tema_trabalhado) {
        setRealizadoForm((prev) => ({ ...prev, tema_trabalhado: enc.tema || "" }));
      }
    }
  }, [realizadoForm.encontro_id, encontros]);

  // Filter & sort roteiros
  const filteredEncontros = useMemo(() => {
    let list = encontros || [];

    // Search
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter((e) =>
        e.titulo.toLowerCase().includes(q) ||
        (e.tema && e.tema.toLowerCase().includes(q)) ||
        (e.passagem_biblica && e.passagem_biblica.toLowerCase().includes(q))
      );
    }

    // Filters
    if (filterFaixa) list = list.filter((e) => e.faixa_etaria === filterFaixa);
    if (filterTipo) list = list.filter((e) => e.tipo_catequese === filterTipo);
    if (filterTempo) list = list.filter((e) => e.tempo_liturgico === filterTempo);

    // Sort
    if (sortBy === "title") {
      list = [...list].sort((a, b) => a.titulo.localeCompare(b.titulo));
    } else if (sortBy === "completude") {
      list = [...list].sort((a, b) => getCompletude(b) - getCompletude(a));
    }
    // "recent" is already default order from query

    return list;
  }, [encontros, searchTerm, filterFaixa, filterTipo, filterTempo, sortBy]);

  // Search realizados
  const filteredRealizados = useMemo(() => {
    if (!searchTerm.trim() || activeTab !== "realizados") return realizados || [];
    const q = searchTerm.toLowerCase();
    return (realizados || []).filter((r: any) =>
      (r.tema_trabalhado && r.tema_trabalhado.toLowerCase().includes(q)) ||
      (r.encontros?.titulo && r.encontros.titulo.toLowerCase().includes(q)) ||
      (r.turmas?.nome && r.turmas.nome.toLowerCase().includes(q))
    );
  }, [realizados, searchTerm, activeTab]);

  // Search tarefas
  const filteredTarefas = useMemo(() => {
    if (!searchTerm.trim() || activeTab !== "tarefas") return tarefas || [];
    const q = searchTerm.toLowerCase();
    return (tarefas || []).filter((t: any) =>
      t.descricao.toLowerCase().includes(q) ||
      (t.turmas?.nome && t.turmas.nome.toLowerCase().includes(q))
    );
  }, [tarefas, searchTerm, activeTab]);

  const hasActiveFilters = filterFaixa || filterTipo || filterTempo;

  const clearFilters = () => { setFilterFaixa(""); setFilterTipo(""); setFilterTempo(""); };

  // ─── Handlers ──────────────────────────────

  const handleCreate = async (data: EncontroInsert) => {
    if (!data.titulo.trim()) { toast({ title: "Preencha o título", variant: "destructive" }); return; }
    try { await createEncontro.mutateAsync(data); toast({ title: "Roteiro criado! 🎉" }); setDialogOpen(false); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleUpdate = async (data: EncontroInsert) => {
    if (!data.titulo.trim()) { toast({ title: "Preencha o título", variant: "destructive" }); return; }
    try { await updateEncontro.mutateAsync({ ...data, id: editingData.id }); toast({ title: "Roteiro atualizado! ✏️" }); setEditDialogOpen(false); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const openEdit = (encontro: any) => {
    setEditingData({
      id: encontro.id,
      titulo: encontro.titulo, tema: encontro.tema || "", objetivo: encontro.objetivo || "",
      passagem_biblica: encontro.passagem_biblica || "", explicacao: encontro.explicacao || "",
      dinamica: encontro.dinamica || "", atividade: encontro.atividade || "",
      oracao_final: encontro.oracao_final || "", faixa_etaria: encontro.faixa_etaria || "",
      tipo_catequese: encontro.tipo_catequese || "", tempo_liturgico: encontro.tempo_liturgico || "",
      observacoes: encontro.observacoes || "",
    });
    setEditDialogOpen(true);
  };

  const handleDuplicate = async (encontro: Encontro) => {
    try { await duplicateEncontro.mutateAsync(encontro); toast({ title: "Roteiro duplicado! 📋" }); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      if (deleteTarget.type === "roteiro") await deleteEncontro.mutateAsync(deleteTarget.id);
      else if (deleteTarget.type === "realizado") await deleteRealizado.mutateAsync(deleteTarget.id);
      else if (deleteTarget.type === "tarefa") await deleteTarefa.mutateAsync(deleteTarget.id);
      toast({ title: `${deleteTarget.label} excluído(a)` });
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    }
    setDeleteTarget(null);
  };

  const handleCreateRealizado = async () => {
    if (!realizadoForm.turma_id || !realizadoForm.data) { toast({ title: "Selecione turma e data", variant: "destructive" }); return; }
    try {
      await createRealizado.mutateAsync(realizadoForm);
      toast({ title: "Encontro registrado! ✅" });
      setRealizadoDialogOpen(false);
      setRealizadoForm({ turma_id: "", data: "", tema_trabalhado: "", materiais_utilizados: "", funcionou_bem: "", dificuldades: "", observacoes: "", encontro_id: "" });
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleUpdateRealizado = async () => {
    if (!editingRealizado) return;
    try {
      await updateRealizado.mutateAsync({
        id: editingRealizado.id,
        tema_trabalhado: editingRealizado.tema_trabalhado,
        funcionou_bem: editingRealizado.funcionou_bem,
        dificuldades: editingRealizado.dificuldades,
        observacoes: editingRealizado.observacoes,
      });
      toast({ title: "Registro atualizado! ✏️" });
      setEditRealizadoDialogOpen(false);
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleCreateTarefa = async () => {
    if (!tarefaForm.turma_id || !tarefaForm.descricao.trim()) { toast({ title: "Preencha turma e descrição", variant: "destructive" }); return; }
    try {
      await createTarefa.mutateAsync(tarefaForm);
      toast({ title: "Tarefa criada! 📝" });
      setTarefaDialogOpen(false);
      setTarefaForm({ turma_id: "", descricao: "", tipo: "geral" });
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  // ─── Counts ──────────────────────────────

  const roteiroCount = encontros?.length || 0;
  const realizadoCount = realizados?.length || 0;
  const tarefaCount = tarefas?.length || 0;

  return (
    <PageTransition>
      <div className="space-y-6 max-w-5xl mx-auto">
        <PageHeader
          title="Encontros Catequéticos"
          description="Planeje, aplique e registre seus encontros"
          icon={CalendarDays}
          gradient="from-accent to-accent/70"
          actions={
            <div className="flex gap-2">
              <Button className="gap-2 rounded-xl gradient-primary text-white shadow-sm hover:opacity-90" onClick={() => setDialogOpen(true)}>
                <Plus className="h-4 w-4" />Novo Roteiro
              </Button>
              <kbd className="hidden lg:inline-flex h-10 items-center gap-0.5 rounded-xl border border-border/60 bg-card px-2.5 text-[10px] font-medium text-muted-foreground">
                ⌘N
              </kbd>
            </div>
          }
        />

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {loadingStats ? (
            Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          ) : (
            <>
              <StatCard icon={FileText} value={stats?.totalRoteiros || 0} label="Roteiros criados" gradient="from-accent to-accent/70" />
              <StatCard icon={CheckSquare} value={stats?.totalRealizados || 0} label="Encontros realizados" gradient="from-success to-success/70" />
              <StatCard icon={TrendingUp} value={stats?.realizadosMes || 0} label="Realizados este mês" gradient="from-primary to-primary/70" />
              <StatCard icon={ListChecks} value={stats?.tarefasPendentes || 0} label="Tarefas pendentes" gradient="from-secondary to-secondary/70" />
            </>
          )}
        </div>

        {/* Dialogs */}
        <RoteiroFormDialog open={dialogOpen} onOpenChange={setDialogOpen} initialData={emptyForm} onSubmit={handleCreate} isPending={createEncontro.isPending} isEditing={false} />
        <RoteiroFormDialog open={editDialogOpen} onOpenChange={setEditDialogOpen} initialData={editingData} onSubmit={handleUpdate} isPending={updateEncontro.isPending} isEditing={true} />
        {modoEncontroData && <ModoEncontro encontro={modoEncontroData} open={modoEncontroOpen} onOpenChange={setModoEncontroOpen} />}

        {/* Delete confirmation */}
        <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
          <AlertDialogContent className="rounded-2xl">
            <AlertDialogHeader>
              <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja excluir "{deleteTarget?.label}"? Esta ação não pode ser desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
              <AlertDialogAction className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={handleConfirmDelete}>
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="bg-muted/40 rounded-xl p-1 flex-nowrap h-auto gap-1 overflow-x-auto scrollbar-hide w-full justify-start">
            <TabsTrigger value="roteiros" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs">
              <FileText className="h-3.5 w-3.5" />Roteiros
              {roteiroCount > 0 && <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-[10px] rounded-md">{roteiroCount}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="realizados" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs">
              <CheckSquare className="h-3.5 w-3.5" />Realizados
              {realizadoCount > 0 && <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-[10px] rounded-md">{realizadoCount}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="tarefas" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs">
              <ClipboardList className="h-3.5 w-3.5" />Tarefas
              {tarefaCount > 0 && <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-[10px] rounded-md">{tarefaCount}</Badge>}
            </TabsTrigger>
          </TabsList>

          {/* ─── ROTEIROS TAB ─── */}
          <TabsContent value="roteiros" className="mt-5 space-y-4">
            {/* Search + filters */}
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por título, tema ou passagem..."
                  value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20"
                />
              </div>
              <Button
                variant={showFilters ? "default" : "outline"}
                size="icon"
                className={`h-11 w-11 rounded-xl shrink-0 ${showFilters ? "gradient-primary text-white" : ""}`}
                onClick={() => setShowFilters(!showFilters)}
              >
                <Filter className="h-4 w-4" />
              </Button>
              <Select value={sortBy} onValueChange={(v: any) => setSortBy(v)}>
                <SelectTrigger className="h-11 w-[150px] rounded-xl shrink-0">
                  <ArrowUpDown className="h-3.5 w-3.5 mr-1.5" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="recent">Mais recentes</SelectItem>
                  <SelectItem value="title">Título A-Z</SelectItem>
                  <SelectItem value="completude">Mais completos</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Filter row */}
            {showFilters && (
              <div className="flex flex-wrap gap-2 p-3 bg-muted/30 rounded-xl border border-border/30 animate-fade-in">
                <Select value={filterFaixa} onValueChange={setFilterFaixa}>
                  <SelectTrigger className="h-9 w-[140px] rounded-lg text-xs"><SelectValue placeholder="Faixa etária" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="5-7">5 a 7 anos</SelectItem>
                    <SelectItem value="8-10">8 a 10 anos</SelectItem>
                    <SelectItem value="11-14">11 a 14 anos</SelectItem>
                    <SelectItem value="15+">15+ anos</SelectItem>
                    <SelectItem value="adultos">Adultos</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterTipo} onValueChange={setFilterTipo}>
                  <SelectTrigger className="h-9 w-[160px] rounded-lg text-xs"><SelectValue placeholder="Tipo catequese" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="infantil">Infantil</SelectItem>
                    <SelectItem value="eucaristia">Eucaristia</SelectItem>
                    <SelectItem value="crisma">Crisma</SelectItem>
                    <SelectItem value="adultos">Adultos</SelectItem>
                  </SelectContent>
                </Select>
                <Select value={filterTempo} onValueChange={setFilterTempo}>
                  <SelectTrigger className="h-9 w-[150px] rounded-lg text-xs"><SelectValue placeholder="Tempo litúrgico" /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(TEMPO_LITURGICO_COLORS).map(([k, v]) => (
                      <SelectItem key={k} value={k}>{v.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" className="h-9 rounded-lg text-xs gap-1 text-destructive" onClick={clearFilters}>
                    <X className="h-3 w-3" /> Limpar
                  </Button>
                )}
              </div>
            )}

            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => <EncontroCardSkeleton key={i} />)}
              </div>
            ) : filteredEncontros.length > 0 ? (
              <StaggerContainer className="space-y-3">
                {filteredEncontros.map((encontro) => {
                  const completude = getCompletude(encontro);
                  return (
                    <StaggerItem key={encontro.id}>
                      <Card className="border-0 shadow-card hover:shadow-card-hover transition-all duration-300 group card-shine card-accent-top">
                        <CardContent className="p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 flex-1 min-w-0">
                              <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center shrink-0 shadow-sm">
                                <FileText className="h-5 w-5 text-white" />
                              </div>
                              <div className="min-w-0 flex-1">
                                <h3 className="font-bold truncate">{encontro.titulo}</h3>
                                {encontro.tema && <p className="text-sm text-muted-foreground mt-0.5 truncate">Tema: {encontro.tema}</p>}

                                {/* Badges */}
                                <div className="flex flex-wrap gap-1.5 mt-2">
                                  {encontro.passagem_biblica && <Badge variant="secondary" className="text-[10px] rounded-lg">📖 {encontro.passagem_biblica}</Badge>}
                                  {encontro.faixa_etaria && <Badge variant="outline" className="text-[10px] rounded-lg">{encontro.faixa_etaria}</Badge>}
                                  {encontro.tipo_catequese && <Badge variant="outline" className="text-[10px] rounded-lg">{encontro.tipo_catequese}</Badge>}
                                  <TempoLiturgicoBadge tempo={encontro.tempo_liturgico} />
                                </div>

                                {/* Section indicators */}
                                <div className="flex items-center gap-1 mt-2">
                                  {SECTION_ICONS.map(({ key, icon: SIcon, label }) => {
                                    const filled = !!(encontro as any)[key] && ((encontro as any)[key] as string).trim().length > 0;
                                    return (
                                      <Tooltip key={key}>
                                        <TooltipTrigger asChild>
                                          <div className={`h-6 w-6 rounded-md flex items-center justify-center transition-colors ${
                                            filled ? "bg-primary/10 text-primary" : "bg-muted/50 text-muted-foreground/30"
                                          }`}>
                                            <SIcon className="h-3 w-3" />
                                          </div>
                                        </TooltipTrigger>
                                        <TooltipContent side="bottom" className="text-xs">
                                          {label} {filled ? "✓" : "(vazio)"}
                                        </TooltipContent>
                                      </Tooltip>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-0.5 shrink-0">
                              <ModoEncontroButton onClick={() => { setModoEncontroData(encontro); setModoEncontroOpen(true); }} />
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button size="icon" variant="ghost" className="h-9 w-9 rounded-xl" onClick={() => setViewingRoteiro(encontro)}><Eye className="h-4 w-4" /></Button>
                                </TooltipTrigger>
                                <TooltipContent className="text-xs">Visualizar</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button size="icon" variant="ghost" className="h-9 w-9 rounded-xl text-primary" onClick={() => openEdit(encontro)}><Edit2 className="h-4 w-4" /></Button>
                                </TooltipTrigger>
                                <TooltipContent className="text-xs">Editar</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button size="icon" variant="ghost" className="h-9 w-9 rounded-xl text-secondary" onClick={() => handleDuplicate(encontro)}>
                                    <Copy className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent className="text-xs">Duplicar</TooltipContent>
                              </Tooltip>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button size="icon" variant="ghost" className="h-9 w-9 rounded-xl text-destructive" onClick={() => setDeleteTarget({ type: "roteiro", id: encontro.id, label: encontro.titulo })}>
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent className="text-xs">Excluir</TooltipContent>
                              </Tooltip>
                            </div>
                          </div>

                          {/* Completude bar */}
                          <div className="mt-3 pt-3 border-t border-border/20">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] text-muted-foreground">Completude</span>
                              <span className="text-[10px] font-medium text-primary">{completude}%</span>
                            </div>
                            <Progress value={completude} className="h-1.5 [&>[role=progressbar]]:bg-primary" />
                          </div>
                        </CardContent>
                      </Card>
                    </StaggerItem>
                  );
                })}
              </StaggerContainer>
            ) : (
              <Card className="border-0 shadow-card">
                <CardContent className="p-12 flex flex-col items-center text-center">
                  <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-accent/20 to-accent/5 flex items-center justify-center mb-5">
                    <CalendarDays className="h-10 w-10 text-accent" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">
                    {searchTerm || hasActiveFilters ? "Nenhum roteiro encontrado" : "Nenhum roteiro cadastrado"}
                  </h3>
                  <p className="text-sm text-muted-foreground max-w-md mb-4">
                    {searchTerm || hasActiveFilters
                      ? "Tente ajustar os filtros ou termos de busca."
                      : "Crie roteiros completos para seus encontros com tema, passagem bíblica, dinâmicas e muito mais."}
                  </p>
                  {!searchTerm && !hasActiveFilters && (
                    <Button className="gap-2 rounded-xl gradient-primary text-white" onClick={() => setDialogOpen(true)}>
                      <Plus className="h-4 w-4" />Criar primeiro roteiro
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ─── REALIZADOS TAB ─── */}
          <TabsContent value="realizados" className="mt-5 space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar encontros realizados..."
                  value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20"
                />
              </div>
              <Button size="sm" className="gap-1.5 rounded-xl gradient-primary text-white h-11 px-4" onClick={() => setRealizadoDialogOpen(true)}>
                <Plus className="h-3.5 w-3.5" />Registrar
              </Button>
            </div>

            {/* Registrar dialog */}
            <Dialog open={realizadoDialogOpen} onOpenChange={setRealizadoDialogOpen}>
              <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto rounded-2xl">
                <DialogHeader><DialogTitle>Registrar encontro realizado</DialogTitle></DialogHeader>
                <div className="space-y-4 mt-2">
                  <div><Label>Turma *</Label><Select value={realizadoForm.turma_id} onValueChange={(v) => setRealizadoForm({ ...realizadoForm, turma_id: v })}><SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{turmas?.map((t) => <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>)}</SelectContent></Select></div>
                  <div><Label>Data *</Label><Input type="date" className="mt-1.5 h-11 rounded-xl bg-card border border-border/60" value={realizadoForm.data} onChange={(e) => setRealizadoForm({ ...realizadoForm, data: e.target.value })} /></div>
                  <div><Label>Roteiro vinculado (opcional)</Label><Select value={realizadoForm.encontro_id} onValueChange={(v) => setRealizadoForm({ ...realizadoForm, encontro_id: v })}><SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue placeholder="Nenhum" /></SelectTrigger><SelectContent><SelectItem value="none">Nenhum</SelectItem>{encontros?.map((e) => <SelectItem key={e.id} value={e.id}>{e.titulo}</SelectItem>)}</SelectContent></Select></div>
                  <div><Label>Tema trabalhado</Label><Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60" value={realizadoForm.tema_trabalhado} onChange={(e) => setRealizadoForm({ ...realizadoForm, tema_trabalhado: e.target.value })} /></div>
                  <div><Label>O que funcionou bem</Label><Textarea className="mt-1.5 rounded-xl bg-card border border-border/60" value={realizadoForm.funcionou_bem} onChange={(e) => setRealizadoForm({ ...realizadoForm, funcionou_bem: e.target.value })} /></div>
                  <div><Label>Dificuldades</Label><Textarea className="mt-1.5 rounded-xl bg-card border border-border/60" value={realizadoForm.dificuldades} onChange={(e) => setRealizadoForm({ ...realizadoForm, dificuldades: e.target.value })} /></div>

                  {/* Vincular tarefa de casa */}
                  <Separator className="bg-border/40" />
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tarefa para casa (opcional)</Label>
                    <Textarea className="mt-1.5 rounded-xl bg-card border border-border/60" placeholder="Ex: Desenhar a família e trazer no próximo encontro" value={realizadoForm.observacoes || ""} onChange={(e) => setRealizadoForm({ ...realizadoForm, observacoes: e.target.value })} />
                  </div>

                  <Button className="w-full h-11 rounded-xl gradient-primary text-white" onClick={handleCreateRealizado} disabled={createRealizado.isPending}>
                    {createRealizado.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Registrar
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* Edit realizado dialog */}
            <Dialog open={editRealizadoDialogOpen} onOpenChange={setEditRealizadoDialogOpen}>
              <DialogContent className="sm:max-w-md rounded-2xl">
                <DialogHeader><DialogTitle>Editar registro</DialogTitle></DialogHeader>
                {editingRealizado && (
                  <div className="space-y-4 mt-2">
                    <div><Label>Tema trabalhado</Label><Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60" value={editingRealizado.tema_trabalhado || ""} onChange={(e) => setEditingRealizado({ ...editingRealizado, tema_trabalhado: e.target.value })} /></div>
                    <div><Label>O que funcionou bem</Label><Textarea className="mt-1.5 rounded-xl bg-card border border-border/60" value={editingRealizado.funcionou_bem || ""} onChange={(e) => setEditingRealizado({ ...editingRealizado, funcionou_bem: e.target.value })} /></div>
                    <div><Label>Dificuldades</Label><Textarea className="mt-1.5 rounded-xl bg-card border border-border/60" value={editingRealizado.dificuldades || ""} onChange={(e) => setEditingRealizado({ ...editingRealizado, dificuldades: e.target.value })} /></div>
                    <div><Label>Observações</Label><Textarea className="mt-1.5 rounded-xl bg-card border border-border/60" value={editingRealizado.observacoes || ""} onChange={(e) => setEditingRealizado({ ...editingRealizado, observacoes: e.target.value })} /></div>
                    <Button className="w-full h-11 rounded-xl gradient-primary text-white" onClick={handleUpdateRealizado} disabled={updateRealizado.isPending}>
                      {updateRealizado.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Salvar
                    </Button>
                  </div>
                )}
              </DialogContent>
            </Dialog>

            {/* Timeline */}
            {loadingRealizados ? (
              <div className="space-y-1">{Array.from({ length: 3 }).map((_, i) => <RealizadoSkeleton key={i} />)}</div>
            ) : filteredRealizados.length > 0 ? (
              <div className="space-y-0">
                {filteredRealizados.map((er: any, idx: number) => (
                  <div key={er.id} className="flex gap-4">
                    {/* Timeline connector */}
                    <div className="flex flex-col items-center">
                      <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-success to-success/70 flex items-center justify-center shrink-0 shadow-sm z-10">
                        <CheckSquare className="h-5 w-5 text-white" />
                      </div>
                      {idx < filteredRealizados.length - 1 && (
                        <div className="w-0.5 flex-1 bg-border/40 mt-1" />
                      )}
                    </div>

                    {/* Card */}
                    <Card className="border-0 shadow-card flex-1 mb-3 group hover:shadow-card-hover transition-all duration-300 card-shine">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-sm truncate">{er.tema_trabalhado || er.encontros?.titulo || "Encontro"}</h4>
                            <p className="text-xs text-muted-foreground">
                              {new Date(er.data).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "short" })} • {er.turmas?.nome}
                            </p>
                            {er.funcionou_bem && <p className="text-xs text-success mt-1.5">✓ {er.funcionou_bem}</p>}
                            {er.dificuldades && <p className="text-xs text-destructive mt-0.5">✗ {er.dificuldades}</p>}
                            {er.observacoes && <p className="text-xs text-muted-foreground mt-0.5 italic">📝 {er.observacoes}</p>}
                          </div>
                          <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                            <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg text-primary" onClick={() => { setEditingRealizado(er); setEditRealizadoDialogOpen(true); }}>
                              <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg text-destructive" onClick={() => setDeleteTarget({ type: "realizado", id: er.id, label: er.tema_trabalhado || "Registro" })}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            ) : (
              <Card className="border-0 shadow-card">
                <CardContent className="p-12 text-center">
                  <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-success/20 to-success/5 flex items-center justify-center mx-auto mb-5">
                    <CheckSquare className="h-10 w-10 text-success" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">Nenhum encontro registrado</h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                    Após realizar um encontro, registre aqui como foi — o que funcionou, dificuldades e reflexões.
                  </p>
                  <Button className="gap-2 rounded-xl gradient-primary text-white" onClick={() => setRealizadoDialogOpen(true)}>
                    <Plus className="h-4 w-4" />Registrar primeiro encontro
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ─── TAREFAS TAB ─── */}
          <TabsContent value="tarefas" className="mt-5 space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar tarefas..."
                  value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20"
                />
              </div>
              <Button size="sm" className="gap-1.5 rounded-xl gradient-primary text-white h-11 px-4" onClick={() => setTarefaDialogOpen(true)}>
                <Plus className="h-3.5 w-3.5" />Nova tarefa
              </Button>
            </div>

            <Dialog open={tarefaDialogOpen} onOpenChange={setTarefaDialogOpen}>
              <DialogContent className="rounded-2xl">
                <DialogHeader><DialogTitle>Nova tarefa para casa</DialogTitle></DialogHeader>
                <div className="space-y-4 mt-2">
                  <div><Label>Turma *</Label><Select value={tarefaForm.turma_id} onValueChange={(v) => setTarefaForm({ ...tarefaForm, turma_id: v })}><SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent>{turmas?.map((t) => <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>)}</SelectContent></Select></div>
                  <div><Label>Descrição *</Label><Textarea className="mt-1.5 rounded-xl bg-card border border-border/60" placeholder="Ex: Desenhar a família e trazer na próxima aula" value={tarefaForm.descricao} onChange={(e) => setTarefaForm({ ...tarefaForm, descricao: e.target.value })} /></div>
                  <Button className="w-full h-11 rounded-xl gradient-primary text-white" onClick={handleCreateTarefa} disabled={createTarefa.isPending}>
                    {createTarefa.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Criar tarefa
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {loadingTarefas ? (
              <div className="space-y-2">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i} className="border-0 shadow-card animate-fade-in">
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className="h-5 w-5 rounded bg-muted animate-pulse" />
                      <div className="flex-1 space-y-1.5">
                        <div className="h-4 w-2/3 bg-muted rounded animate-pulse" />
                        <div className="h-3 w-1/3 bg-muted rounded animate-pulse" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : filteredTarefas.length > 0 ? (
              <StaggerContainer className="space-y-2">
                {filteredTarefas.map((t: any) => (
                  <StaggerItem key={t.id}>
                    <Card className={`border-0 shadow-card group hover:shadow-card-hover transition-all duration-300 card-shine ${t.concluido ? "opacity-60" : ""}`}>
                      <CardContent className="p-4 flex items-start gap-3">
                        <Checkbox
                          checked={t.concluido || false}
                          onCheckedChange={(v) => toggleTarefa.mutate({ id: t.id, concluido: !!v })}
                          className="mt-0.5"
                        />
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium ${t.concluido ? "line-through text-muted-foreground" : ""}`}>{t.descricao}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{t.turmas?.nome} • {new Date(t.created_at).toLocaleDateString("pt-BR")}</p>
                        </div>
                        <Button
                          size="icon" variant="ghost"
                          className="h-8 w-8 rounded-lg text-destructive opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                          onClick={() => setDeleteTarget({ type: "tarefa", id: t.id, label: t.descricao.substring(0, 30) })}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </CardContent>
                    </Card>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            ) : (
              <Card className="border-0 shadow-card">
                <CardContent className="p-12 text-center">
                  <div className="h-20 w-20 rounded-3xl bg-gradient-to-br from-secondary/20 to-secondary/5 flex items-center justify-center mx-auto mb-5">
                    <ClipboardList className="h-10 w-10 text-secondary" />
                  </div>
                  <h3 className="font-bold text-lg mb-2">Nenhuma tarefa criada</h3>
                  <p className="text-sm text-muted-foreground max-w-md mx-auto mb-4">
                    Crie tarefas para casa para seus catequizandos e acompanhe a conclusão.
                  </p>
                  <Button className="gap-2 rounded-xl gradient-primary text-white" onClick={() => setTarefaDialogOpen(true)}>
                    <Plus className="h-4 w-4" />Criar primeira tarefa
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {/* View roteiro dialog */}
        <Dialog open={!!viewingRoteiro} onOpenChange={() => setViewingRoteiro(null)}>
          <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl">
            {viewingRoteiro && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-xl">{viewingRoteiro.titulo}</DialogTitle>
                  {viewingRoteiro.tema && <p className="text-muted-foreground text-sm">Tema: {viewingRoteiro.tema}</p>}
                </DialogHeader>
                <div className="space-y-4 mt-2">
                  {viewingRoteiro.objetivo && <div><p className="text-xs font-bold uppercase text-muted-foreground tracking-wider">Objetivo</p><p className="text-sm mt-1">{viewingRoteiro.objetivo}</p></div>}
                  {viewingRoteiro.passagem_biblica && <div><p className="text-xs font-bold uppercase text-muted-foreground tracking-wider">📖 Passagem bíblica</p><p className="text-sm mt-1">{viewingRoteiro.passagem_biblica}</p></div>}
                  {viewingRoteiro.explicacao && <div><p className="text-xs font-bold uppercase text-muted-foreground tracking-wider">💡 Explicação</p><p className="text-sm mt-1 whitespace-pre-wrap">{viewingRoteiro.explicacao}</p></div>}
                  {viewingRoteiro.dinamica && <div><p className="text-xs font-bold uppercase text-muted-foreground tracking-wider">🎮 Dinâmica</p><p className="text-sm mt-1 whitespace-pre-wrap">{viewingRoteiro.dinamica}</p></div>}
                  {viewingRoteiro.atividade && <div><p className="text-xs font-bold uppercase text-muted-foreground tracking-wider">📋 Atividade</p><p className="text-sm mt-1 whitespace-pre-wrap">{viewingRoteiro.atividade}</p></div>}
                  {viewingRoteiro.oracao_final && <div><p className="text-xs font-bold uppercase text-muted-foreground tracking-wider">🙏 Oração final</p><p className="text-sm mt-1 whitespace-pre-wrap">{viewingRoteiro.oracao_final}</p></div>}
                  {viewingRoteiro.observacoes && <div><p className="text-xs font-bold uppercase text-muted-foreground tracking-wider">📝 Observações</p><p className="text-sm mt-1 whitespace-pre-wrap">{viewingRoteiro.observacoes}</p></div>}
                  <div className="flex gap-2 pt-2">
                    <Button className="flex-1 rounded-xl gap-2 bg-success text-white hover:bg-success/90" onClick={() => { setViewingRoteiro(null); setModoEncontroData(viewingRoteiro); setModoEncontroOpen(true); }}>
                      <Play className="h-4 w-4" />Modo Encontro
                    </Button>
                    <Button className="flex-1 rounded-xl gradient-primary text-white gap-2" onClick={() => { setViewingRoteiro(null); openEdit(viewingRoteiro); }}>
                      <Edit2 className="h-4 w-4" />Editar
                    </Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </PageTransition>
  );
}
