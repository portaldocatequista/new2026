// Organizacao page - central de rotina e planejamento
import { useState, useMemo, useCallback, useEffect } from "react";
import { ptBR } from "date-fns/locale";
import { format, differenceInDays, parseISO } from "date-fns";
import { PageTransition } from "@/components/motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import {
  CalendarDays, ClipboardList, StickyNote, Megaphone, Plus,
  Church, Lightbulb, Loader2, Trash2, X, ChevronLeft, ChevronRight, Pencil,
  Search, Heart, BarChart3, Share2, BookOpen, Users, GraduationCap, Star,
  Copy, ChevronDown, ChevronUp, Check, Filter, CheckCircle2, Pin, Zap,
  MessageSquare, Clock,
} from "lucide-react";
import {
  useChecklist, useCreateChecklistItem, useToggleChecklistItem, useDeleteChecklistItem,
  useUpdateChecklistItem, useDeleteCompletedChecklist,
  useAnotacoes, useCreateAnotacao, useDeleteAnotacao, useUpdateAnotacao,
  useIdeias, useCreateIdeia, useUpdateIdeia, useDeleteIdeia,
  useAgenda, useCreateAgenda, useDeleteAgenda, useDeleteMultipleAgenda, useUpdateAgenda, useDuplicateAgenda,
  useAvisos, useCreateAviso, useUpdateAviso, useDeleteAviso,
  useOrganizacaoStats,
} from "@/hooks/useOrganizacao";
import { useFavoritos } from "@/hooks/useMateriais";
import { useTurmas } from "@/hooks/useTurmas";
import { useToast } from "@/hooks/use-toast";
import { PageHeader } from "@/components/PageHeader";
import AgendaCalendar from "@/components/AgendaCalendar";

// ==================
// CONSTANTS
// ==================

const temposLiturgicos = [
  { nome: "Advento", periodo: "Novembro/Dezembro", cor: "hsl(var(--primary))", gradient: "from-primary to-primary/70", descricao: "Preparação para o Natal. Tempo de esperança e conversão.", semanas: 4, temas: ["Esperança", "Conversão", "João Batista", "Maria"] },
  { nome: "Natal", periodo: "Dezembro/Janeiro", cor: "hsl(var(--secondary))", gradient: "from-secondary to-secondary/70", descricao: "Celebração do nascimento de Jesus.", semanas: 2, temas: ["Nascimento de Jesus", "Sagrada Família", "Epifania", "Batismo do Senhor"] },
  { nome: "Quaresma", periodo: "Fevereiro/Março", cor: "hsl(var(--primary)/0.8)", gradient: "from-primary/80 to-accent/70", descricao: "40 dias de preparação para a Páscoa. Penitência, oração e caridade.", semanas: 6, temas: ["Tentações", "Transfiguração", "Conversão", "Penitência", "Cruz", "Ramos"] },
  { nome: "Semana Santa", periodo: "Março/Abril", cor: "hsl(var(--destructive))", gradient: "from-destructive to-destructive/70", descricao: "Paixão, morte e ressurreição de Cristo.", semanas: 1, temas: ["Entrada em Jerusalém", "Última Ceia", "Paixão", "Ressurreição"] },
  { nome: "Páscoa", periodo: "Abril/Maio", cor: "hsl(var(--secondary))", gradient: "from-secondary to-secondary/70", descricao: "50 dias celebrando a Ressurreição.", semanas: 7, temas: ["Ressurreição", "Aparições", "Bom Pastor", "Ascensão", "Pentecostes"] },
  { nome: "Pentecostes", periodo: "Maio/Junho", cor: "hsl(var(--destructive)/0.8)", gradient: "from-destructive/80 to-secondary/70", descricao: "Vinda do Espírito Santo sobre os apóstolos.", semanas: 1, temas: ["Espírito Santo", "Dons", "Missão", "Igreja"] },
  { nome: "Tempo Comum", periodo: "Maior parte do ano", cor: "hsl(var(--success))", gradient: "from-success to-success/70", descricao: "Tempo para aprofundar o seguimento de Jesus.", semanas: 34, temas: ["Parábolas", "Milagres", "Ensinamentos", "Bem-aventuranças"] },
];

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

const tipoColors: Record<string, string> = {
  encontro: "bg-primary",
  reuniao: "bg-accent",
  celebracao: "bg-secondary",
  outro: "bg-muted-foreground",
};

const stickyColors = [
  "bg-yellow-50 border-yellow-200",
  "bg-pink-50 border-pink-200",
  "bg-green-50 border-green-200",
  "bg-blue-50 border-blue-200",
  "bg-purple-50 border-purple-200",
  "bg-orange-50 border-orange-200",
];

// ==================
// SKELETON COMPONENTS
// ==================

function OrganizacaoSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-0 shadow-card">
            <CardContent className="p-4 space-y-2">
              <Skeleton className="h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-3 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

function ChecklistSkeleton() {
  return (
    <div className="space-y-2">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="flex items-center gap-3 p-3">
          <Skeleton className="h-4 w-4 rounded" />
          <Skeleton className="h-4 flex-1" />
        </div>
      ))}
    </div>
  );
}

// ==================
// UPCOMING EVENTS BANNER
// ==================

function ProximosEventos({ agenda }: { agenda: any[] | undefined }) {
  const upcoming = useMemo(() => {
    if (!agenda) return [];
    const today = new Date().toISOString().split("T")[0];
    return agenda
      .filter((e) => e.data >= today)
      .sort((a, b) => a.data.localeCompare(b.data))
      .slice(0, 3);
  }, [agenda]);

  if (upcoming.length === 0) return null;

  return (
    <Card className="border-0 shadow-card overflow-hidden card-shine">
      <CardContent className="p-4">
        <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">📅 Próximos Eventos</h3>
        <div className="flex gap-3 overflow-x-auto pb-1">
          {upcoming.map((ev) => (
            <div key={ev.id} className="flex items-center gap-3 min-w-[200px] p-3 rounded-xl bg-muted/40 shrink-0">
              <div className={`h-10 w-10 rounded-xl ${tipoColors[ev.tipo] || "bg-primary"} flex items-center justify-center shadow-sm`}>
                <CalendarDays className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">{ev.titulo}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(ev.data + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                  {ev.horario && ` • ${ev.horario}`}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ==================
// MAIN PAGE
// ==================

export default function Organizacao() {
  const [activeTab, setActiveTab] = useState("agenda");
  const [searchQuery, setSearchQuery] = useState("");
  const [newCheckItem, setNewCheckItem] = useState("");
  const [newCheckDeadline, setNewCheckDeadline] = useState<Date | undefined>();
  const [newCheckTurma, setNewCheckTurma] = useState<string>("");
  const [checkFilter, setCheckFilter] = useState<"all" | "pending" | "done">("all");
  const [editingCheckId, setEditingCheckId] = useState<string | null>(null);
  const [editingCheckText, setEditingCheckText] = useState("");
  const [newNota, setNewNota] = useState("");
  const [editingNota, setEditingNota] = useState<{ id: string; conteudo: string } | null>(null);
  const [expandedNotas, setExpandedNotas] = useState<Set<string>>(new Set());
  const [avisoTurmaFilter, setAvisoTurmaFilter] = useState<string>("all");
  const [avisosEnviados, setAvisosEnviados] = useState<Set<string>>(new Set());
  const [newIdeia, setNewIdeia] = useState({ titulo: "", descricao: "" });
  const [editingIdeia, setEditingIdeia] = useState<{ id: string; titulo: string; descricao: string } | null>(null);
  const [newAviso, setNewAviso] = useState({ titulo: "", conteudo: "", turma_id: "" });
  const [editingAviso, setEditingAviso] = useState<{ id: string; titulo: string; conteudo: string; turma_id: string } | null>(null);
  // agendaForm and editingEventId are now managed inside AgendaCalendar
  const [dialogType, setDialogType] = useState<string | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{ type: string; id: string; label: string } | null>(null);
  const [expandedLiturgico, setExpandedLiturgico] = useState<string | null>(null);

  // Data hooks
  const { data: checklist, isLoading: loadingChecklist } = useChecklist();
  const createCheckItem = useCreateChecklistItem();
  const toggleCheck = useToggleChecklistItem();
  const deleteCheckItem = useDeleteChecklistItem();
  const updateCheckItem = useUpdateChecklistItem();
  const deleteCompletedChecklist = useDeleteCompletedChecklist();
  const { data: anotacoes, isLoading: loadingAnotacoes } = useAnotacoes();
  const createAnotacao = useCreateAnotacao();
  const updateAnotacao = useUpdateAnotacao();
  const deleteAnotacao = useDeleteAnotacao();
  const { data: ideias, isLoading: loadingIdeias } = useIdeias();
  const createIdeia = useCreateIdeia();
  const updateIdeia = useUpdateIdeia();
  const deleteIdeia = useDeleteIdeia();
  const { data: agenda, isLoading: loadingAgenda } = useAgenda();
  const createAgenda = useCreateAgenda();
  const deleteAgenda = useDeleteAgenda();
  const deleteMultipleAgenda = useDeleteMultipleAgenda();
  const updateAgenda = useUpdateAgenda();
  const duplicateAgenda = useDuplicateAgenda();
  const { data: avisos, isLoading: loadingAvisos } = useAvisos();
  const createAviso = useCreateAviso();
  const updateAviso = useUpdateAviso();
  const deleteAviso = useDeleteAviso();
  const { data: turmas } = useTurmas();
  const { data: favoritos, isLoading: loadingFavoritos } = useFavoritos();
  const { data: stats } = useOrganizacaoStats();
  const { toast } = useToast();

  // Counts for tabs
  const pendingCount = useMemo(() => checklist?.filter(c => !c.concluido).length || 0, [checklist]);
  const counts = useMemo(() => ({
    checklist: pendingCount,
    anotacoes: anotacoes?.length || 0,
    avisos: avisos?.length || 0,
    ideias: ideias?.length || 0,
    favoritos: favoritos?.length || 0,
  }), [pendingCount, anotacoes, avisos, ideias, favoritos]);

  // Checklist progress
  const checklistProgress = useMemo(() => {
    if (!checklist || checklist.length === 0) return { done: 0, total: 0, pct: 0 };
    const done = checklist.filter((c) => c.concluido).length;
    return { done, total: checklist.length, pct: Math.round((done / checklist.length) * 100) };
  }, [checklist]);

  // Global search filter
  const filteredAnotacoes = useMemo(() => {
    if (!anotacoes) return [];
    if (!searchQuery) return anotacoes;
    const q = searchQuery.toLowerCase();
    return anotacoes.filter((n) => n.conteudo.toLowerCase().includes(q));
  }, [anotacoes, searchQuery]);

  const filteredIdeias = useMemo(() => {
    if (!ideias) return [];
    if (!searchQuery) return ideias;
    const q = searchQuery.toLowerCase();
    return ideias.filter((i) => i.titulo.toLowerCase().includes(q) || i.descricao?.toLowerCase().includes(q));
  }, [ideias, searchQuery]);

  const filteredAvisos = useMemo(() => {
    if (!avisos) return [];
    let result = avisos as any[];
    if (avisoTurmaFilter !== "all") {
      result = result.filter((a: any) => a.turma_id === avisoTurmaFilter);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter((a: any) => a.titulo.toLowerCase().includes(q) || a.conteudo?.toLowerCase().includes(q));
    }
    return result;
  }, [avisos, searchQuery, avisoTurmaFilter]);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        if (e.key === "n" || e.key === "N") {
          e.preventDefault();
          if (activeTab === "anotacoes") setDialogType("nota");
          else if (activeTab === "ideias") setDialogType("ideia");
          else if (activeTab === "avisos") setDialogType("aviso");
          // Agenda Ctrl+N is handled inside AgendaCalendar
        }
        if (e.key === "k" || e.key === "K") {
          e.preventDefault();
          const input = document.getElementById("org-search");
          input?.focus();
        }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activeTab]);

  // Handlers
  const handleAddCheckItem = async () => {
    if (!newCheckItem.trim()) return;
    try {
      await createCheckItem.mutateAsync({
        descricao: newCheckItem,
        data_conclusao: newCheckDeadline ? newCheckDeadline.toISOString().split("T")[0] : null,
        turma_id: newCheckTurma && newCheckTurma !== "none" ? newCheckTurma : null,
      });
      setNewCheckItem("");
      setNewCheckDeadline(undefined);
      setNewCheckTurma("");
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleAddNota = async () => {
    if (!newNota.trim()) return;
    try { await createAnotacao.mutateAsync(newNota); setNewNota(""); setDialogType(null); toast({ title: "Anotação salva! 📝" }); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleEditNota = async () => {
    if (!editingNota || !editingNota.conteudo.trim()) return;
    try { await updateAnotacao.mutateAsync(editingNota); setEditingNota(null); setDialogType(null); toast({ title: "Anotação atualizada! ✏️" }); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleAddIdeia = async () => {
    if (!newIdeia.titulo.trim()) return;
    try { await createIdeia.mutateAsync(newIdeia); setNewIdeia({ titulo: "", descricao: "" }); setDialogType(null); toast({ title: "Ideia registrada! 💡" }); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleEditIdeia = async () => {
    if (!editingIdeia || !editingIdeia.titulo.trim()) return;
    try { await updateIdeia.mutateAsync(editingIdeia); setEditingIdeia(null); setDialogType(null); toast({ title: "Ideia atualizada! ✏️" }); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleAddAviso = async () => {
    if (!newAviso.titulo.trim()) return;
    try {
      await createAviso.mutateAsync({ titulo: newAviso.titulo, conteudo: newAviso.conteudo || undefined, turma_id: newAviso.turma_id || undefined });
      setNewAviso({ titulo: "", conteudo: "", turma_id: "" }); setDialogType(null); toast({ title: "Aviso criado! 📢" });
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleEditAviso = async () => {
    if (!editingAviso || !editingAviso.titulo.trim()) return;
    try {
      await updateAviso.mutateAsync({ id: editingAviso.id, titulo: editingAviso.titulo, conteudo: editingAviso.conteudo || undefined, turma_id: editingAviso.turma_id || null });
      setEditingAviso(null); setDialogType(null); toast({ title: "Aviso atualizado! ✏️" });
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleExportWhatsApp = (aviso: any) => {
    const text = `📢 *${aviso.titulo}*\n\n${aviso.conteudo || ""}${aviso.turmas?.nome ? `\n\n📚 Turma: ${aviso.turmas.nome}` : ""}`;
    const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
    toast({ title: "Aviso preparado para envio! 📲" });
  };

  const handleCopyAviso = (aviso: any) => {
    const text = `📢 ${aviso.titulo}\n\n${aviso.conteudo || ""}${aviso.turmas?.nome ? `\n\nTurma: ${aviso.turmas.nome}` : ""}`;
    navigator.clipboard.writeText(text);
    toast({ title: "Aviso copiado! 📋" });
  };

  const handleToggleEnviado = (id: string) => {
    setAvisosEnviados(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
    toast({ title: avisosEnviados.has(id) ? "Aviso desmarcado" : "Aviso marcado como enviado ✅" });
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirm) return;
    const { type, id } = deleteConfirm;
    try {
      if (type === "anotacao") await deleteAnotacao.mutateAsync(id);
      else if (type === "ideia") await deleteIdeia.mutateAsync(id);
      else if (type === "aviso") await deleteAviso.mutateAsync(id);
      else if (type === "checklist") await deleteCheckItem.mutateAsync(id);
      else if (type === "agenda") await deleteAgenda.mutateAsync(id);
      toast({ title: "Excluído com sucesso! 🗑️" });
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
    setDeleteConfirm(null);
  };

  // Agenda handlers are now in AgendaCalendar component

  return (
    <PageTransition><div className="space-y-5 max-w-5xl mx-auto">
      <PageHeader title="Organização" description="Sua central de rotina, planejamento e acompanhamento" icon={ClipboardList} gradient="from-success to-success/70" />

      {/* Global search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input id="org-search" placeholder="Buscar em anotações, avisos, ideias... (Ctrl+K)" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-9 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" />
        {searchQuery && <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>}
      </div>

      {/* Upcoming events banner */}
      <ProximosEventos agenda={agenda as any[]} />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-muted/40 rounded-xl p-1 flex-nowrap h-auto gap-1 overflow-x-auto scrollbar-hide w-full justify-start">
          <TabsTrigger value="agenda" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs"><CalendarDays className="h-3.5 w-3.5" />Agenda</TabsTrigger>
          <TabsTrigger value="checklist" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs"><ClipboardList className="h-3.5 w-3.5" />Checklist{counts.checklist > 0 && <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 justify-center text-[10px] rounded-full">{counts.checklist}</Badge>}</TabsTrigger>
          <TabsTrigger value="anotacoes" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs"><StickyNote className="h-3.5 w-3.5" />Notas{counts.anotacoes > 0 && <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 justify-center text-[10px] rounded-full">{counts.anotacoes}</Badge>}</TabsTrigger>
          <TabsTrigger value="avisos" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs"><Megaphone className="h-3.5 w-3.5" />Avisos{counts.avisos > 0 && <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 justify-center text-[10px] rounded-full">{counts.avisos}</Badge>}</TabsTrigger>
          <TabsTrigger value="liturgico" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs"><Church className="h-3.5 w-3.5" />Litúrgico</TabsTrigger>
          <TabsTrigger value="ideias" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs"><Lightbulb className="h-3.5 w-3.5" />Ideias{counts.ideias > 0 && <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 justify-center text-[10px] rounded-full">{counts.ideias}</Badge>}</TabsTrigger>
          <TabsTrigger value="favoritos" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs"><Heart className="h-3.5 w-3.5" />Favoritos{counts.favoritos > 0 && <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 justify-center text-[10px] rounded-full">{counts.favoritos}</Badge>}</TabsTrigger>
          <TabsTrigger value="relatorio" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm shrink-0 text-xs"><BarChart3 className="h-3.5 w-3.5" />Relatório</TabsTrigger>
        </TabsList>

        {/* ==================== AGENDA ==================== */}
        <TabsContent value="agenda" className="mt-5">
          <AgendaCalendar
            agenda={agenda as any[]}
            turmas={turmas as any[]}
            isLoading={loadingAgenda}
            onCreateEvent={(item) => createAgenda.mutateAsync(item)}
            onUpdateEvent={(item) => updateAgenda.mutateAsync(item)}
            onDeleteEvent={(id) => setDeleteConfirm({ type: "agenda", id, label: "este evento" })}
            onDeleteMultipleEvents={async (ids) => {
              try {
                await deleteMultipleAgenda.mutateAsync(ids);
              } catch (err: any) {
                toast({ title: "Erro ao excluir eventos", description: err.message, variant: "destructive" });
              }
            }}
            onDuplicateEvent={(item) => duplicateAgenda.mutateAsync({ titulo: item.titulo, descricao: item.descricao, data: item.data, horario: item.horario, tipo: item.tipo, turma_id: item.turma_id })}
            createPending={createAgenda.isPending}
            updatePending={updateAgenda.isPending}
          />
        </TabsContent>

        {/* ==================== CHECKLIST ==================== */}
        <TabsContent value="checklist" className="mt-5 space-y-4">
          <Card className="border-0 shadow-card overflow-hidden">
            {/* Gradient header */}
            <div className="bg-gradient-to-r from-accent/10 via-accent/5 to-transparent p-5 pb-4 border-b border-border/30">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-accent to-accent/70 flex items-center justify-center shadow-sm">
                    <ClipboardList className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm">Meu Checklist</h3>
                    <p className="text-[11px] text-muted-foreground">
                      {checklist && checklist.length > 0 
                        ? `${checklistProgress.done} de ${checklistProgress.total} concluídos`
                        : "Organize suas tarefas do dia"}
                    </p>
                  </div>
                </div>
                {checklistProgress.done > 0 && (
                  <Button size="sm" variant="ghost" className="h-8 text-xs rounded-xl text-muted-foreground hover:text-destructive gap-1.5 border border-border/40 hover:border-destructive/30 hover:bg-destructive/5" onClick={async () => { await deleteCompletedChecklist.mutateAsync(); toast({ title: "Itens concluídos removidos! 🧹" }); }}>
                    <Trash2 className="h-3 w-3" />Limpar
                  </Button>
                )}
              </div>

              {/* Progress bar */}
              {checklist && checklist.length > 0 && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <div className="flex gap-1.5">
                      {(["all", "pending", "done"] as const).map((f) => (
                        <button key={f} onClick={() => setCheckFilter(f)} className={`px-2.5 py-1 rounded-lg font-medium transition-all ${checkFilter === f ? "bg-accent/15 text-accent shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-muted/60"}`}>
                          {f === "all" ? "Todos" : f === "pending" ? "Pendentes" : "Feitos"}
                        </button>
                      ))}
                    </div>
                    <span className="font-bold text-accent text-xs">{checklistProgress.pct}%</span>
                  </div>
                  <div className="h-2 bg-muted/60 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-accent to-success rounded-full transition-all duration-500 ease-out" style={{ width: `${checklistProgress.pct}%` }} />
                  </div>
                </div>
              )}
            </div>

            <CardContent className="p-5 space-y-3">
              {/* Input area */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  <div className="flex-1 relative">
                    <ClipboardList className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/50" />
                    <Input
                      placeholder="O que precisa fazer? (Enter para adicionar)"
                      value={newCheckItem}
                      onChange={(e) => setNewCheckItem(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddCheckItem()}
                      className="pl-10 h-12 rounded-xl bg-muted/30 border-2 border-dashed border-border/60 shadow-none focus:border-accent focus:bg-card focus:border-solid focus:ring-2 focus:ring-accent/10 transition-all text-sm placeholder:text-muted-foreground/60"
                    />
                  </div>
                  <Button className="h-12 w-12 rounded-xl bg-gradient-to-br from-accent to-accent/70 text-white shadow-md hover:shadow-lg hover:scale-105 transition-all" onClick={handleAddCheckItem} disabled={createCheckItem.isPending}>
                    <Plus className="h-5 w-5" />
                  </Button>
                </div>
                {/* Optional fields row */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" size="sm" className={cn("h-8 rounded-lg text-xs gap-1.5 border-dashed", newCheckDeadline ? "border-accent text-accent" : "text-muted-foreground")}>
                        <CalendarDays className="h-3 w-3" />
                        {newCheckDeadline ? format(newCheckDeadline, "dd/MM/yyyy") : "Prazo"}
                        {newCheckDeadline && <button onClick={(e) => { e.stopPropagation(); setNewCheckDeadline(undefined); }} className="ml-0.5 hover:text-destructive"><X className="h-3 w-3" /></button>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar mode="single" selected={newCheckDeadline} onSelect={setNewCheckDeadline} locale={ptBR} className={cn("p-3 pointer-events-auto")} />
                    </PopoverContent>
                  </Popover>
                  <Select value={newCheckTurma} onValueChange={setNewCheckTurma}>
                    <SelectTrigger className={cn("h-8 w-[150px] rounded-lg text-xs border-dashed", newCheckTurma ? "border-accent text-accent" : "text-muted-foreground")}>
                      <Users className="h-3 w-3 mr-1" />
                      <SelectValue placeholder="Turma" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Sem turma</SelectItem>
                      {turmas?.map((t) => <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {loadingChecklist ? <ChecklistSkeleton /> : (() => {
                if (!checklist || checklist.length === 0) return (
                  <div className="text-center py-12">
                    <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-accent/15 to-accent/5 flex items-center justify-center mx-auto mb-4">
                      <ClipboardList className="h-8 w-8 text-accent/50" />
                    </div>
                    <h3 className="font-bold mb-1 text-foreground/80">Nenhuma tarefa ainda</h3>
                    <p className="text-sm text-muted-foreground max-w-[250px] mx-auto">Adicione tarefas acima para organizar seu dia de catequese</p>
                  </div>
                );

                const pending = checklist.filter(c => !c.concluido);
                const done = checklist.filter(c => c.concluido);
                const visiblePending = checkFilter === "done" ? [] : pending;
                const visibleDone = checkFilter === "pending" ? [] : done;

                if (visiblePending.length === 0 && visibleDone.length === 0) return (
                  <p className="text-center text-sm text-muted-foreground py-8">Nenhum item {checkFilter === "pending" ? "pendente" : "concluído"}</p>
                );

                const renderItem = (item: typeof checklist[0]) => {
                  const isEditing = editingCheckId === item.id;
                  const deadline = item.data_conclusao ? parseISO(item.data_conclusao) : null;
                  const daysLeft = deadline ? differenceInDays(deadline, new Date()) : null;
                  const isOverdue = daysLeft !== null && daysLeft < 0 && !item.concluido;
                  const isDueSoon = daysLeft !== null && daysLeft >= 0 && daysLeft <= 2 && !item.concluido;
                  return (
                    <div key={item.id} className={`flex items-start gap-3 p-3.5 rounded-xl transition-all duration-200 group border ${item.concluido ? "bg-success/5 border-success/10" : isOverdue ? "bg-destructive/5 border-destructive/15" : "bg-card border-border/30 hover:border-accent/20 hover:bg-accent/[0.02] hover:shadow-sm"}`}>
                      <Checkbox
                        checked={item.concluido}
                        onCheckedChange={(v) => toggleCheck.mutate({ id: item.id, concluido: !!v })}
                        className={`h-5 w-5 rounded-md transition-all mt-0.5 ${item.concluido ? "data-[state=checked]:bg-success data-[state=checked]:border-success" : "border-2 border-muted-foreground/30"}`}
                      />
                      <div className="flex-1 min-w-0">
                        {isEditing ? (
                          <Input
                            autoFocus
                            value={editingCheckText}
                            onChange={(e) => setEditingCheckText(e.target.value)}
                            onBlur={async () => {
                              if (editingCheckText.trim() && editingCheckText !== item.descricao) {
                                await updateCheckItem.mutateAsync({ id: item.id, descricao: editingCheckText.trim() });
                                toast({ title: "Item atualizado! ✏️" });
                              }
                              setEditingCheckId(null);
                            }}
                            onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); if (e.key === "Escape") setEditingCheckId(null); }}
                            className="h-8 text-sm rounded-lg"
                          />
                        ) : (
                          <span
                            className={`text-sm transition-all duration-300 cursor-text block ${item.concluido ? "line-through text-muted-foreground/60" : "text-foreground"}`}
                            onClick={() => { setEditingCheckId(item.id); setEditingCheckText(item.descricao); }}
                          >
                            {item.descricao}
                          </span>
                        )}
                        {/* Meta info row */}
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <span className="text-[10px] text-muted-foreground/50 flex items-center gap-1">
                            <Clock className="h-2.5 w-2.5" />
                            {new Date(item.created_at).toLocaleDateString("pt-BR")}
                          </span>
                          {deadline && (
                            <span className={`text-[10px] font-medium flex items-center gap-1 px-1.5 py-0.5 rounded-md ${isOverdue ? "bg-destructive/10 text-destructive" : isDueSoon ? "bg-secondary/10 text-secondary" : "bg-muted/60 text-muted-foreground"}`}>
                              <CalendarDays className="h-2.5 w-2.5" />
                              {isOverdue ? `Atrasado (${format(deadline, "dd/MM")})` : daysLeft === 0 ? "Hoje" : daysLeft === 1 ? "Amanhã" : format(deadline, "dd/MM")}
                            </span>
                          )}
                          {item.turmas?.nome && (
                            <Badge variant="outline" className="text-[10px] h-5 rounded-md px-1.5 border-primary/20 text-primary/70">
                              <Users className="h-2.5 w-2.5 mr-0.5" />{item.turmas.nome}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all shrink-0">
                        <button onClick={() => { setEditingCheckId(item.id); setEditingCheckText(item.descricao); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10 transition-all"><Pencil className="h-3 w-3" /></button>
                        <button onClick={() => setDeleteConfirm({ type: "checklist", id: item.id, label: `"${item.descricao}"` })} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"><X className="h-3.5 w-3.5" /></button>
                      </div>
                    </div>
                  );
                };

                return (
                  <div className="space-y-1.5">
                    {visiblePending.map(renderItem)}
                    {visiblePending.length > 0 && visibleDone.length > 0 && (
                      <div className="flex items-center gap-3 py-3 px-2">
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border/60 to-transparent" />
                        <span className="text-[11px] text-success font-semibold flex items-center gap-1.5">
                          <CheckCircle2 className="h-3 w-3" /> Concluídos ({done.length})
                        </span>
                        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-border/60 to-transparent" />
                      </div>
                    )}
                    {visibleDone.map(renderItem)}
                  </div>
                );
              })()}
            </CardContent>
          </Card>
        </TabsContent>

        {/* ==================== ANOTAÇÕES (Sticky Notes) ==================== */}
        <TabsContent value="anotacoes" className="mt-5 space-y-4">
          {/* Header card */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-secondary/10 via-secondary/5 to-transparent border border-secondary/10">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center shadow-sm">
                <StickyNote className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Anotações rápidas</h3>
                <p className="text-[11px] text-muted-foreground">{filteredAnotacoes.length > 0 ? `${filteredAnotacoes.length} anotação(ões)` : "Seus lembretes pessoais"}</p>
              </div>
            </div>
            <Dialog open={dialogType === "nota"} onOpenChange={(o) => { if (!o) { setNewNota(""); setEditingNota(null); } setDialogType(o ? "nota" : null); }}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1.5 rounded-xl bg-gradient-to-r from-secondary to-secondary/80 text-white shadow-md hover:shadow-lg hover:scale-105 transition-all">
                  <Plus className="h-3.5 w-3.5" />Nova nota
                  <span className="text-[10px] opacity-70 ml-1 hidden sm:inline">Ctrl+N</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center">
                      <StickyNote className="h-4 w-4 text-white" />
                    </div>
                    {editingNota ? "Editar anotação" : "Nova anotação"}
                  </DialogTitle>
                </DialogHeader>
                <Textarea
                  placeholder="💭 O que você quer lembrar?"
                  value={editingNota ? editingNota.conteudo : newNota}
                  onChange={(e) => editingNota ? setEditingNota({ ...editingNota, conteudo: e.target.value }) : setNewNota(e.target.value)}
                  className="min-h-[120px] rounded-xl bg-muted/30 border-2 border-dashed border-border/60 focus:border-secondary focus:border-solid focus:ring-2 focus:ring-secondary/10 transition-all text-sm"
                />
                <Button className="h-11 rounded-xl bg-gradient-to-r from-secondary to-secondary/80 text-white shadow-md" onClick={editingNota ? handleEditNota : handleAddNota} disabled={createAnotacao.isPending || updateAnotacao.isPending}>
                  {(createAnotacao.isPending || updateAnotacao.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}{editingNota ? "Salvar alterações" : "Salvar anotação"}
                </Button>
              </DialogContent>
            </Dialog>
          </div>

          {loadingAnotacoes ? <OrganizacaoSkeleton /> : filteredAnotacoes.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredAnotacoes.map((nota, idx) => {
                const isLong = nota.conteudo.length > 150;
                const isExpanded = expandedNotas.has(nota.id);
                const displayText = isLong && !isExpanded ? nota.conteudo.slice(0, 150) + "…" : nota.conteudo;
                const colorSet = stickyColors[idx % stickyColors.length];
                return (
                  <Card key={nota.id} className={`border-2 shadow-card group hover:shadow-card-hover hover:-translate-y-1.5 hover:rotate-[0.5deg] transition-all duration-300 ${colorSet} relative overflow-hidden`}>
                    {/* Pin decoration */}
                    <div className="absolute top-2 right-3">
                      <Pin className="h-3.5 w-3.5 text-muted-foreground/30 rotate-45" />
                    </div>
                    <CardContent className="p-4 pt-5">
                      <div className="flex flex-col gap-2">
                        <p className="text-sm whitespace-pre-wrap leading-relaxed pr-4">{displayText}</p>
                        {isLong && (
                          <button
                            onClick={() => setExpandedNotas(prev => {
                              const next = new Set(prev);
                              next.has(nota.id) ? next.delete(nota.id) : next.add(nota.id);
                              return next;
                            })}
                            className="text-xs text-secondary font-semibold flex items-center gap-0.5 transition-colors hover:text-secondary/80"
                          >
                            {isExpanded ? <><ChevronUp className="h-3 w-3" />Ver menos</> : <><ChevronDown className="h-3 w-3" />Ver mais</>}
                          </button>
                        )}
                      </div>
                      <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-current/5">
                        <div className="flex items-center gap-1.5 text-muted-foreground/60">
                          <Clock className="h-3 w-3" />
                          <span className="text-[10px] font-medium">{new Date(nota.created_at).toLocaleDateString("pt-BR")}</span>
                        </div>
                        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-all">
                          <button onClick={() => { navigator.clipboard.writeText(nota.conteudo); toast({ title: "Copiado! 📋" }); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-secondary hover:bg-secondary/10 transition-all" title="Copiar"><Copy className="h-3.5 w-3.5" /></button>
                          <button onClick={() => { setEditingNota({ id: nota.id, conteudo: nota.conteudo }); setDialogType("nota"); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-secondary hover:bg-secondary/10 transition-all"><Pencil className="h-3.5 w-3.5" /></button>
                          <button onClick={() => setDeleteConfirm({ type: "anotacao", id: nota.id, label: "esta anotação" })} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="border-2 border-dashed border-secondary/20 bg-secondary/[0.02]">
              <CardContent className="p-12 text-center">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-secondary/15 to-secondary/5 flex items-center justify-center mx-auto mb-4">
                  <StickyNote className="h-8 w-8 text-secondary/50" />
                </div>
                <h3 className="font-bold mb-1 text-foreground/80">{searchQuery ? "Nenhuma anotação encontrada" : "Suas anotações aparecem aqui"}</h3>
                <p className="text-sm text-muted-foreground max-w-[280px] mx-auto">{searchQuery ? "Tente outra busca." : "Use para lembretes rápidos, insights de encontros ou recados pessoais."}</p>
                {!searchQuery && (
                  <Button size="sm" variant="outline" className="mt-4 rounded-xl gap-1.5 border-secondary/30 text-secondary hover:bg-secondary/10" onClick={() => setDialogType("nota")}>
                    <Plus className="h-3.5 w-3.5" />Criar primeira nota
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* ==================== AVISOS ==================== */}
        <TabsContent value="avisos" className="mt-5 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between gap-2 flex-wrap p-4 rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/10">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary/80 to-accent/70 flex items-center justify-center shadow-sm">
                <Megaphone className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Avisos para os pais</h3>
                <p className="text-[11px] text-muted-foreground">{filteredAvisos.length > 0 ? `${filteredAvisos.length} aviso(s)` : "Comunicados para as famílias"}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Select value={avisoTurmaFilter} onValueChange={setAvisoTurmaFilter}>
                <SelectTrigger className="h-9 w-[150px] rounded-xl text-xs border-primary/20 bg-card">
                  <Filter className="h-3.5 w-3.5 mr-1.5 text-primary/50" />
                  <SelectValue placeholder="Filtrar turma" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as turmas</SelectItem>
                  {turmas?.map((t) => <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>)}
                </SelectContent>
              </Select>
              <Dialog open={dialogType === "aviso"} onOpenChange={(o) => { if (!o) { setNewAviso({ titulo: "", conteudo: "", turma_id: "" }); setEditingAviso(null); } setDialogType(o ? "aviso" : null); }}>
                <DialogTrigger asChild>
                  <Button size="sm" className="gap-1.5 rounded-xl bg-gradient-to-r from-primary/80 to-accent/70 text-white shadow-md hover:shadow-lg hover:scale-105 transition-all">
                    <Plus className="h-3.5 w-3.5" />Criar aviso
                  </Button>
                </DialogTrigger>
                <DialogContent className="rounded-2xl">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary/80 to-accent/70 flex items-center justify-center">
                        <Megaphone className="h-4 w-4 text-white" />
                      </div>
                      {editingAviso ? "Editar aviso" : "Novo aviso"}
                    </DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <Label className="text-xs font-semibold text-muted-foreground">Título do aviso</Label>
                      <Input className="mt-1.5 h-12 rounded-xl bg-muted/30 border-2 border-dashed border-border/60 focus:border-primary focus:border-solid focus:ring-2 focus:ring-primary/10 transition-all" placeholder="Ex: Reunião de pais dia 15/04" value={editingAviso ? editingAviso.titulo : newAviso.titulo} onChange={(e) => editingAviso ? setEditingAviso({ ...editingAviso, titulo: e.target.value }) : setNewAviso({ ...newAviso, titulo: e.target.value })} />
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-muted-foreground">Conteúdo</Label>
                      <Textarea className="mt-1.5 rounded-xl bg-muted/30 border-2 border-dashed border-border/60 focus:border-primary focus:border-solid focus:ring-2 focus:ring-primary/10 transition-all min-h-[100px]" placeholder="Detalhes do aviso..." value={editingAviso ? editingAviso.conteudo : newAviso.conteudo} onChange={(e) => editingAviso ? setEditingAviso({ ...editingAviso, conteudo: e.target.value }) : setNewAviso({ ...newAviso, conteudo: e.target.value })} />
                    </div>
                    <div>
                      <Label className="text-xs font-semibold text-muted-foreground">Turma (opcional)</Label>
                      <Select value={editingAviso ? editingAviso.turma_id : newAviso.turma_id} onValueChange={(v) => editingAviso ? setEditingAviso({ ...editingAviso, turma_id: v }) : setNewAviso({ ...newAviso, turma_id: v })}>
                        <SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue placeholder="Todas as turmas" /></SelectTrigger>
                        <SelectContent><SelectItem value="none">Todas as turmas</SelectItem>{turmas?.map((t) => <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <Button className="w-full h-11 rounded-xl bg-gradient-to-r from-primary/80 to-accent/70 text-white shadow-md" onClick={editingAviso ? handleEditAviso : handleAddAviso} disabled={createAviso.isPending || updateAviso.isPending}>
                      {(createAviso.isPending || updateAviso.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}{editingAviso ? "Salvar alterações" : "Criar aviso"}
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>

          {loadingAvisos ? <OrganizacaoSkeleton /> : filteredAvisos.length > 0 ? (
            <div className="space-y-3">
              {filteredAvisos.map((aviso: any) => {
                const isEnviado = avisosEnviados.has(aviso.id);
                return (
                  <Card key={aviso.id} className={`border-0 shadow-card hover:shadow-card-hover transition-all duration-300 group overflow-hidden ${isEnviado ? "opacity-75" : ""}`}>
                    <div className="flex">
                      {/* Color accent bar */}
                      <div className={`w-1 shrink-0 ${isEnviado ? "bg-gradient-to-b from-success to-success/50" : "bg-gradient-to-b from-primary to-accent/70"}`} />
                      <CardContent className="p-4 flex-1">
                        <div className="flex items-start gap-3">
                          <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-all ${isEnviado ? "bg-success/10" : "bg-gradient-to-br from-primary/10 to-accent/10"}`}>
                            {isEnviado ? <CheckCircle2 className="h-5 w-5 text-success" /> : <Megaphone className="h-5 w-5 text-primary" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <h3 className={`font-bold text-sm ${isEnviado ? "line-through text-muted-foreground" : ""}`}>{aviso.titulo}</h3>
                              {isEnviado && <Badge className="text-[10px] rounded-full bg-success/10 text-success border-success/20 px-2">✓ Enviado</Badge>}
                              {aviso.turmas?.nome && <Badge variant="outline" className="text-[10px] rounded-full border-primary/20 text-primary/70">{aviso.turmas.nome}</Badge>}
                            </div>
                            {aviso.conteudo && <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{aviso.conteudo}</p>}
                            <div className="flex items-center gap-3 mt-3">
                              <div className="flex items-center gap-1 text-muted-foreground/50">
                                <Clock className="h-3 w-3" />
                                <span className="text-[10px] font-medium">{new Date(aviso.created_at).toLocaleDateString("pt-BR")}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-all">
                            <Button size="icon" variant="ghost" className={`h-8 w-8 rounded-lg ${isEnviado ? "text-success hover:bg-success/10" : "text-muted-foreground hover:text-success hover:bg-success/10"}`} onClick={() => handleToggleEnviado(aviso.id)} title={isEnviado ? "Desmarcar" : "Marcar enviado"}><Check className="h-4 w-4" /></Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted" onClick={() => handleCopyAviso(aviso)} title="Copiar"><Copy className="h-4 w-4" /></Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-accent hover:bg-accent/10" onClick={() => handleExportWhatsApp(aviso)} title="WhatsApp"><Share2 className="h-4 w-4" /></Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10" onClick={() => { setEditingAviso({ id: aviso.id, titulo: aviso.titulo, conteudo: aviso.conteudo || "", turma_id: aviso.turma_id || "" }); setDialogType("aviso"); }}><Pencil className="h-4 w-4" /></Button>
                            <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => setDeleteConfirm({ type: "aviso", id: aviso.id, label: `"${aviso.titulo}"` })}><Trash2 className="h-4 w-4" /></Button>
                          </div>
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                );
              })}
            </div>
          ) : (
            <Card className="border-2 border-dashed border-primary/15 bg-primary/[0.02]">
              <CardContent className="p-12 text-center">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/15 to-accent/10 flex items-center justify-center mx-auto mb-4">
                  <Megaphone className="h-8 w-8 text-primary/50" />
                </div>
                <h3 className="font-bold mb-1 text-foreground/80">{searchQuery || avisoTurmaFilter !== "all" ? "Nenhum aviso encontrado" : "Nenhum aviso ainda"}</h3>
                <p className="text-sm text-muted-foreground max-w-[280px] mx-auto">{searchQuery || avisoTurmaFilter !== "all" ? "Tente outro filtro ou busca." : "Crie comunicados para enviar aos pais via WhatsApp ou copiar."}</p>
                {!searchQuery && avisoTurmaFilter === "all" && (
                  <Button size="sm" variant="outline" className="mt-4 rounded-xl gap-1.5 border-primary/30 text-primary hover:bg-primary/10" onClick={() => setDialogType("aviso")}>
                    <Plus className="h-3.5 w-3.5" />Criar primeiro aviso
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
        <TabsContent value="liturgico" className="mt-5 space-y-4">
          <h2 className="text-lg font-bold">Calendário Litúrgico</h2>
          <div className="space-y-3">
            {temposLiturgicos.map((tempo) => {
              const isExpanded = expandedLiturgico === tempo.nome;
              return (
                <Card key={tempo.nome} className="border-0 shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden card-shine">
                  <CardContent className="p-0">
                    <button onClick={() => setExpandedLiturgico(isExpanded ? null : tempo.nome)} className="w-full p-4 flex items-center gap-4 text-left">
                      <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${tempo.gradient} flex items-center justify-center shrink-0 shadow-sm transition-transform duration-300 ${isExpanded ? "scale-110" : ""}`}><Church className="h-6 w-6 text-white" /></div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm">{tempo.nome}</p>
                        <p className="text-xs text-muted-foreground">{tempo.periodo}</p>
                      </div>
                      <Badge variant="outline" className="text-[10px] rounded-lg shrink-0">{tempo.semanas} semanas</Badge>
                      {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" /> : <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />}
                    </button>
                    {isExpanded && (
                      <div className="px-4 pb-4 border-t border-border/40 pt-3 space-y-3 animate-in slide-in-from-top-2 duration-200">
                        <p className="text-sm text-muted-foreground">{tempo.descricao}</p>
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Temas sugeridos</p>
                          <div className="flex flex-wrap gap-1.5">
                            {tempo.temas.map((tema) => (
                              <Badge key={tema} variant="secondary" className="text-xs rounded-lg">{tema}</Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* ==================== IDEIAS ==================== */}
        <TabsContent value="ideias" className="mt-5 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-primary/10 via-primary/5 to-transparent border border-primary/10">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-sm">
                <Lightbulb className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="font-bold text-sm">Ideias de encontros</h3>
                <p className="text-[11px] text-muted-foreground">{filteredIdeias.length > 0 ? `${filteredIdeias.length} ideia(s) registrada(s)` : "Banco de inspirações"}</p>
              </div>
            </div>
            <Dialog open={dialogType === "ideia"} onOpenChange={(o) => { if (!o) { setNewIdeia({ titulo: "", descricao: "" }); setEditingIdeia(null); } setDialogType(o ? "ideia" : null); }}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1.5 rounded-xl bg-gradient-to-r from-primary to-primary/70 text-white shadow-md hover:shadow-lg hover:scale-105 transition-all">
                  <Zap className="h-3.5 w-3.5" />Nova ideia
                </Button>
              </DialogTrigger>
              <DialogContent className="rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                      <Lightbulb className="h-4 w-4 text-white" />
                    </div>
                    {editingIdeia ? "Editar ideia" : "Registrar ideia"}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground">Título da ideia</Label>
                    <Input className="mt-1.5 h-12 rounded-xl bg-muted/30 border-2 border-dashed border-border/60 focus:border-primary focus:border-solid focus:ring-2 focus:ring-primary/10 transition-all" placeholder="Ex: Dinâmica do perdão com balões" value={editingIdeia ? editingIdeia.titulo : newIdeia.titulo} onChange={(e) => editingIdeia ? setEditingIdeia({ ...editingIdeia, titulo: e.target.value }) : setNewIdeia({ ...newIdeia, titulo: e.target.value })} />
                  </div>
                  <div>
                    <Label className="text-xs font-semibold text-muted-foreground">Descrição (opcional)</Label>
                    <Textarea className="mt-1.5 rounded-xl bg-muted/30 border-2 border-dashed border-border/60 focus:border-primary focus:border-solid focus:ring-2 focus:ring-primary/10 transition-all min-h-[80px]" placeholder="Detalhes, materiais necessários, referências..." value={editingIdeia ? editingIdeia.descricao : newIdeia.descricao} onChange={(e) => editingIdeia ? setEditingIdeia({ ...editingIdeia, descricao: e.target.value }) : setNewIdeia({ ...newIdeia, descricao: e.target.value })} />
                  </div>
                  <Button className="w-full h-11 rounded-xl bg-gradient-to-r from-primary to-primary/70 text-white shadow-md" onClick={editingIdeia ? handleEditIdeia : handleAddIdeia} disabled={createIdeia.isPending || updateIdeia.isPending}>
                    {(createIdeia.isPending || updateIdeia.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}{editingIdeia ? "Salvar alterações" : "💡 Salvar ideia"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {loadingIdeias ? <OrganizacaoSkeleton /> : filteredIdeias.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredIdeias.map((ideia, idx) => (
                <Card key={ideia.id} className="border-0 shadow-card hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 group overflow-hidden">
                  <div className="flex">
                    {/* Accent bar */}
                    <div className={`w-1 shrink-0 bg-gradient-to-b ${idx % 3 === 0 ? "from-primary to-primary/40" : idx % 3 === 1 ? "from-secondary to-secondary/40" : "from-accent to-accent/40"}`} />
                    <CardContent className="p-4 flex-1">
                      <div className="flex items-start gap-3">
                        <div className={`h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ${idx % 3 === 0 ? "bg-primary/10" : idx % 3 === 1 ? "bg-secondary/10" : "bg-accent/10"}`}>
                          <Lightbulb className={`h-5 w-5 ${idx % 3 === 0 ? "text-primary" : idx % 3 === 1 ? "text-secondary" : "text-accent"}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-sm">{ideia.titulo}</h3>
                          {ideia.descricao && <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">{ideia.descricao}</p>}
                          <div className="flex items-center gap-1.5 mt-2 text-muted-foreground/50">
                            <Clock className="h-3 w-3" />
                            <span className="text-[10px] font-medium">{new Date(ideia.created_at).toLocaleDateString("pt-BR")}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-all">
                          <button onClick={() => { setEditingIdeia({ id: ideia.id, titulo: ideia.titulo, descricao: ideia.descricao || "" }); setDialogType("ideia"); }} className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-all"><Pencil className="h-3.5 w-3.5" /></button>
                          <button onClick={() => setDeleteConfirm({ type: "ideia", id: ideia.id, label: `"${ideia.titulo}"` })} className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-all"><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                    </CardContent>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-2 border-dashed border-primary/15 bg-primary/[0.02]">
              <CardContent className="p-12 text-center">
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/15 to-primary/5 flex items-center justify-center mx-auto mb-4">
                  <Lightbulb className="h-8 w-8 text-primary/50" />
                </div>
                <h3 className="font-bold mb-1 text-foreground/80">{searchQuery ? "Nenhuma ideia encontrada" : "Banco de ideias vazio"}</h3>
                <p className="text-sm text-muted-foreground max-w-[280px] mx-auto">{searchQuery ? "Tente outra busca." : "Anote dinâmicas, atividades e inspirações para seus encontros."}</p>
                {!searchQuery && (
                  <Button size="sm" variant="outline" className="mt-4 rounded-xl gap-1.5 border-primary/30 text-primary hover:bg-primary/10" onClick={() => setDialogType("ideia")}>
                    <Zap className="h-3.5 w-3.5" />Registrar primeira ideia
                  </Button>
                )}
              </CardContent>
            </Card>
          )}
        </TabsContent>
        <TabsContent value="favoritos" className="mt-5 space-y-4">
          <h2 className="text-lg font-bold">Materiais Favoritos</h2>
          {loadingFavoritos ? <OrganizacaoSkeleton /> : favoritos && favoritos.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(favoritos as any[]).map((fav: any) => (
                <Card key={fav.id} className="border-0 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 group card-shine">
                  <CardContent className="p-4 flex items-start gap-3">
                    {fav.materiais?.capa_url ? (
                      <img src={fav.materiais.capa_url} alt="" className="h-14 w-10 rounded-lg object-cover shadow-sm shrink-0" />
                    ) : (
                      <div className="h-14 w-10 rounded-lg bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center shrink-0 shadow-sm"><BookOpen className="h-5 w-5 text-white" /></div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm truncate">{fav.materiais?.titulo || "Material"}</h3>
                      {fav.materiais?.categoria && <Badge variant="secondary" className="text-[10px] rounded-lg mt-1">{fav.materiais.categoria}</Badge>}
                      {fav.materiais?.descricao && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{fav.materiais.descricao}</p>}
                    </div>
                    <Heart className="h-4 w-4 text-destructive fill-destructive shrink-0" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-0 shadow-card"><CardContent className="p-12 text-center"><div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-destructive/60 to-destructive/40 flex items-center justify-center mx-auto mb-4 shadow-sm"><Heart className="h-7 w-7 text-white" /></div><h3 className="font-bold mb-1">Nenhum material salvo</h3><p className="text-sm text-muted-foreground">Favorite materiais na biblioteca para acessá-los aqui.</p></CardContent></Card>
          )}
        </TabsContent>

        {/* ==================== RELATÓRIO ==================== */}
        <TabsContent value="relatorio" className="mt-5 space-y-4">
          <h2 className="text-lg font-bold">Relatório da Catequese</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: "Turmas", value: stats?.totalTurmas || 0, icon: Users, gradient: "from-primary to-primary/70" },
              { label: "Catequizandos", value: stats?.totalCatequizandos || 0, icon: GraduationCap, gradient: "from-accent to-accent/70" },
              { label: "Encontros", value: stats?.totalEncontros || 0, icon: CalendarDays, gradient: "from-secondary to-secondary/70" },
              { label: "Materiais Salvos", value: stats?.totalMateriais || 0, icon: Star, gradient: "from-success to-success/70" },
            ].map((stat) => (
              <Card key={stat.label} className="border-0 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 card-shine card-accent-top">
                <CardContent className="p-4 text-center">
                  <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center mx-auto mb-3 shadow-sm`}><stat.icon className="h-5 w-5 text-white" /></div>
                  <p className="text-2xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="border-0 shadow-card">
            <CardContent className="p-5 space-y-4">
              <h3 className="font-bold text-sm">Resumo rápido</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40">
                  <span className="text-sm">Eventos na agenda</span>
                  <span className="font-bold text-sm">{agenda?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40">
                  <span className="text-sm">Checklist pendentes</span>
                  <span className="font-bold text-sm">{checklistProgress.total - checklistProgress.done}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40">
                  <span className="text-sm">Anotações</span>
                  <span className="font-bold text-sm">{anotacoes?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40">
                  <span className="text-sm">Ideias registradas</span>
                  <span className="font-bold text-sm">{ideias?.length || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40">
                  <span className="text-sm">Avisos criados</span>
                  <span className="font-bold text-sm">{avisos?.length || 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ==================== DELETE CONFIRMATION ==================== */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={(o) => !o && setDeleteConfirm(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>Tem certeza que deseja excluir {deleteConfirm?.label}? Esta ação não pode ser desfeita.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
            <AlertDialogAction className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={handleConfirmDelete}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div></PageTransition>
  );
}
