import { useState, useMemo, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { format, differenceInYears, differenceInDays, parseISO } from "date-fns";
import { ptBR } from "date-fns/locale";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { StaggerContainer, StaggerItem } from "@/components/motion";
import {
  ArrowLeft, Plus, Search, Users, ClipboardCheck, Gift, Star, BookOpen,
  Trash2, Loader2, Edit2, Eye, BarChart3, Award, Phone, ChevronRight,
  CheckCheck, ArrowRightLeft, Calendar, TrendingUp, Timer, Camera,
  Image as ImageIcon, Upload, X, FileDown,
} from "lucide-react";
import {
  useTurma, useTurmas, useUpdateTurma, useCatequizandos, useCreateCatequizando, useUpdateCatequizando,
  useDeleteCatequizando, usePresencaByDate, useSavePresenca, usePresencaHistory,
  useParticipacoes, useCreateParticipacao, useSacramentos, useCreateSacramento, useSacramentosByTurma,
  useTransferCatequizando, usePresencaIndividual,
} from "@/hooks/useTurmas";
import { useEncontrosRealizados } from "@/hooks/useEncontros";
import { useFotosEncontros, useUploadFotoEncontro, useDeleteFotoEncontro } from "@/hooks/useFotosEncontros";
import { useToast } from "@/hooks/use-toast";
import { CatequizandoCardSkeleton } from "@/components/TurmaSkeleton";
import { getAvatarColor, getTipoColor, getStatusConfig, tipoLabels } from "@/lib/turma-helpers";
import type { CatequizandoInsert, Catequizando, TurmaInsert } from "@/types/database";
import { useConfirm } from "@/hooks/useConfirm";
import { exportarPresenca, exportarFichaCatequizando, exportarRelatorioTurma } from "@/lib/pdf-export";
import { validateCatequizando, getFieldError } from "@/lib/validations";
import { FieldError } from "@/components/FieldError";
import { TurmaProgress } from "@/components/TurmaProgress";
import { api } from "@/lib/api";

const sacLabels: Record<string, { label: string; emoji: string }> = {
  batismo: { label: "Batismo", emoji: "💧" },
  primeira_comunhao: { label: "1ª Comunhão", emoji: "🍞" },
  crisma: { label: "Crisma", emoji: "🔥" },
  retiro: { label: "Retiro", emoji: "⛰️" },
  celebracao: { label: "Celebração", emoji: "🎉" },
};

type SortField = "nome" | "idade" | "frequencia";
type FilterFrequencia = "todos" | "alta" | "media" | "baixa";

export default function TurmaDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: turma, isLoading: turmaLoading } = useTurma(id);
  const { data: turmas } = useTurmas();
  const { data: catequizandos, isLoading: catLoading } = useCatequizandos(id);
  const { data: encontrosRealizados } = useEncontrosRealizados(id);
  const { data: presencaHistory } = usePresencaHistory(id);
  const { data: allSacramentos } = useSacramentosByTurma(id);
  const { data: fotosEncontros, isLoading: loadingFotos } = useFotosEncontros(id);
  const uploadFoto = useUploadFotoEncontro();
  const deleteFoto = useDeleteFotoEncontro();

  const [activeTab, setActiveTab] = useState("lista");
  const [searchTerm, setSearchTerm] = useState("");
  const [catDialogOpen, setCatDialogOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<Catequizando | null>(null);
  const [viewingCat, setViewingCat] = useState<Catequizando | null>(null);
  const [catForm, setCatForm] = useState<CatequizandoInsert>({ turma_id: id || "", nome: "" });
  const [sortField, setSortField] = useState<SortField>("nome");
  const [filterSacramento, setFilterSacramento] = useState<string>("todos");
  const [filterFrequencia, setFilterFrequencia] = useState<FilterFrequencia>("todos");
  const [catFotoFile, setCatFotoFile] = useState<File | null>(null);
  const [catFotoPreview, setCatFotoPreview] = useState<string | null>(null);

  const [turmaDialogOpen, setTurmaDialogOpen] = useState(false);
  const [turmaForm, setTurmaForm] = useState<Partial<TurmaInsert>>({});
  const updateTurma = useUpdateTurma();
  const { confirm, ConfirmDialog } = useConfirm();
  const [catErrors, setCatErrors] = useState<any[]>([]);

  // Mural state
  const [muralDialogOpen, setMuralDialogOpen] = useState(false);
  const [muralFile, setMuralFile] = useState<File | null>(null);
  const [muralPreview, setMuralPreview] = useState<string | null>(null);
  const [muralLegenda, setMuralLegenda] = useState("");
  const [muralData, setMuralData] = useState(format(new Date(), "yyyy-MM-dd"));
  const [viewingFoto, setViewingFoto] = useState<any | null>(null);

  const [transferCatId, setTransferCatId] = useState<string | null>(null);
  const [transferTurmaId, setTransferTurmaId] = useState<string>("");
  const transferCat = useTransferCatequizando();

  const today = format(new Date(), "yyyy-MM-dd");
  const [presencaDate, setPresencaDate] = useState(today);
  const { data: presencaData } = usePresencaByDate(id, presencaDate);
  const [presencaMap, setPresencaMap] = useState<Record<string, boolean>>({});
  const savePresenca = useSavePresenca();
  const createCat = useCreateCatequizando();
  const updateCat = useUpdateCatequizando();
  const deleteCat = useDeleteCatequizando();

  // Sync presença map
  useEffect(() => {
    if (presencaData && catequizandos) {
      const map: Record<string, boolean> = {};
      catequizandos.forEach((c) => {
        const record = presencaData.find((p) => p.catequizando_id === c.id);
        map[c.id] = record?.presente ?? false;
      });
      setPresencaMap(map);
    }
  }, [presencaData, catequizandos, presencaDate]);

  // Sacramento indicators by catequizando
  const sacramentosByCat = useMemo(() => {
    const map: Record<string, string[]> = {};
    allSacramentos?.forEach((s) => {
      if (!map[s.catequizando_id]) map[s.catequizando_id] = [];
      if (!map[s.catequizando_id].includes(s.tipo)) map[s.catequizando_id].push(s.tipo);
    });
    return map;
  }, [allSacramentos]);

  // Frequency stats
  const frequencyStats = useMemo(() => {
    if (!presencaHistory || !catequizandos) return null;
    const totalDates = new Set(presencaHistory.map((p: any) => p.data)).size;
    if (totalDates === 0) return { average: 0, totalDates: 0, byCat: {} as Record<string, number> };
    const byCat: Record<string, { present: number; total: number }> = {};
    presencaHistory.forEach((p: any) => {
      if (!byCat[p.catequizando_id]) byCat[p.catequizando_id] = { present: 0, total: 0 };
      byCat[p.catequizando_id].total++;
      if (p.presente) byCat[p.catequizando_id].present++;
    });
    const presentCount = presencaHistory.filter((p: any) => p.presente).length;
    const totalRecords = presencaHistory.length;
    const catFreqs: Record<string, number> = {};
    Object.entries(byCat).forEach(([catId, s]) => {
      catFreqs[catId] = s.total > 0 ? Math.round((s.present / s.total) * 100) : 0;
    });
    return { average: totalRecords > 0 ? Math.round((presentCount / totalRecords) * 100) : 0, totalDates, byCat: catFreqs };
  }, [presencaHistory, catequizandos]);

  // Frequency by date for chart
  const frequencyByDate = useMemo(() => {
    if (!presencaHistory || !catequizandos?.length) return [];
    const dateMap: Record<string, { present: number; total: number }> = {};
    presencaHistory.forEach((p: any) => {
      if (!dateMap[p.data]) dateMap[p.data] = { present: 0, total: 0 };
      dateMap[p.data].total++;
      if (p.presente) dateMap[p.data].present++;
    });
    return Object.entries(dateMap)
      .map(([date, s]) => ({ date, percent: Math.round((s.present / s.total) * 100), present: s.present, total: s.total }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-12);
  }, [presencaHistory, catequizandos]);

  // Ranking
  const ranking = useMemo(() => {
    if (!frequencyStats?.byCat || !catequizandos) return [];
    return catequizandos
      .map((c) => ({ ...c, freq: frequencyStats.byCat[c.id] || 0 }))
      .sort((a, b) => b.freq - a.freq);
  }, [frequencyStats, catequizandos]);

  // Sacramento countdown
  const daysUntilSacramento = useMemo(() => {
    if (!turma?.data_sacramento) return null;
    const d = differenceInDays(parseISO(turma.data_sacramento), new Date());
    return d > 0 ? d : null;
  }, [turma]);

  // Aniversariantes
  const currentMonth = new Date().getMonth();
  const aniversariantes = catequizandos?.filter((c) => {
    if (!c.data_nascimento) return false;
    return parseISO(c.data_nascimento).getMonth() === currentMonth;
  });

  const calcAge = (dateStr: string | null) => { if (!dateStr) return null; return differenceInYears(new Date(), parseISO(dateStr)); };

  // Filtered & sorted catequizandos
  const filteredCatequizandos = useMemo(() => {
    let list = catequizandos?.filter((c) => c.nome.toLowerCase().includes(searchTerm.toLowerCase())) || [];
    
    // Filter by sacramento
    if (filterSacramento !== "todos") {
      if (filterSacramento === "nenhum") {
        list = list.filter((c) => !sacramentosByCat[c.id] || sacramentosByCat[c.id].length === 0);
      } else {
        list = list.filter((c) => sacramentosByCat[c.id]?.includes(filterSacramento));
      }
    }

    // Filter by frequency
    if (filterFrequencia !== "todos" && frequencyStats?.byCat) {
      list = list.filter((c) => {
        const freq = frequencyStats.byCat[c.id] || 0;
        if (filterFrequencia === "alta") return freq >= 75;
        if (filterFrequencia === "media") return freq >= 50 && freq < 75;
        if (filterFrequencia === "baixa") return freq < 50;
        return true;
      });
    }

    // Sort
    return [...list].sort((a, b) => {
      if (sortField === "nome") return a.nome.localeCompare(b.nome);
      if (sortField === "idade") {
        const ageA = a.data_nascimento ? differenceInYears(new Date(), parseISO(a.data_nascimento)) : 999;
        const ageB = b.data_nascimento ? differenceInYears(new Date(), parseISO(b.data_nascimento)) : 999;
        return ageA - ageB;
      }
      if (sortField === "frequencia") {
        return (frequencyStats?.byCat[b.id] || 0) - (frequencyStats?.byCat[a.id] || 0);
      }
      return 0;
    });
  }, [catequizandos, searchTerm, sortField, filterSacramento, filterFrequencia, sacramentosByCat, frequencyStats]);

  const openEditTurma = () => {
    if (!turma) return;
    setTurmaForm({ nome: turma.nome, tipo_catequese: turma.tipo_catequese, faixa_etaria: turma.faixa_etaria || undefined, sacramento: turma.sacramento || undefined, dia_semana: turma.dia_semana || undefined, horario: turma.horario || undefined, observacoes: turma.observacoes || undefined, status: turma.status || "ativa", data_sacramento: turma.data_sacramento || undefined });
    setTurmaDialogOpen(true);
  };

  const handleUpdateTurma = async () => {
    if (!turmaForm.nome?.trim() || !id) return;
    try { await updateTurma.mutateAsync({ id, ...turmaForm }); toast({ title: "Turma atualizada! ✏️" }); setTurmaDialogOpen(false); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const uploadCatFoto = async (file: File): Promise<string> => {
    // Mock upload for now
    return "https://github.com/shadcn.png";
  };

  const handleSaveCat = async () => {
    if (!catForm.nome.trim()) { toast({ title: "Preencha o nome", variant: "destructive" }); return; }
    try {
      let foto_url = catForm.foto_url;
      if (catFotoFile) {
        foto_url = await uploadCatFoto(catFotoFile);
      }
      const payload = { ...catForm, foto_url };
      if (editingCat) { await updateCat.mutateAsync({ id: editingCat.id, ...payload }); toast({ title: "Catequizando atualizado! ✏️" }); }
      else { await createCat.mutateAsync({ ...payload, turma_id: id! }); toast({ title: "Catequizando cadastrado! 🎉" }); }
      setCatDialogOpen(false); setEditingCat(null); setCatForm({ turma_id: id || "", nome: "" }); setCatFotoFile(null); setCatFotoPreview(null);
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleDeleteCat = async (cat: Catequizando) => {
    const ok = await confirm({ title: `Excluir "${cat.nome}"?`, description: "O catequizando e seus registros de presença serão removidos.", confirmLabel: "Excluir" });
    if (!ok) return;
    try { await deleteCat.mutateAsync(cat.id); toast({ title: "Catequizando excluído" }); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const openEdit = (cat: Catequizando) => {
    setEditingCat(cat);
    setCatForm({ turma_id: cat.turma_id, nome: cat.nome, data_nascimento: cat.data_nascimento || undefined, nome_responsavel: cat.nome_responsavel || undefined, telefone_responsavel: cat.telefone_responsavel || undefined, email_responsavel: cat.email_responsavel || undefined, foto_url: cat.foto_url || undefined, observacoes: cat.observacoes || undefined });
    setCatFotoPreview(cat.foto_url || null);
    setCatFotoFile(null);
    setCatDialogOpen(true);
  };

  const handleSavePresenca = async () => {
    if (!catequizandos || !id) return;
    const records = catequizandos.map((c) => ({ catequizando_id: c.id, turma_id: id, data: presencaDate, presente: presencaMap[c.id] ?? false }));
    const presentes = records.filter((r) => r.presente).length;
    const faltas = records.length - presentes;
    try {
      await savePresenca.mutateAsync(records);
      toast({
        title: "Presença salva! ✅",
        description: `${presentes} presentes, ${faltas} ${faltas === 1 ? "falta" : "faltas"}`,
      });
    } catch (err: any) { toast({ title: "Erro ao salvar presença", description: err.message, variant: "destructive" }); }
  };

  const markAllPresent = () => {
    if (!catequizandos) return;
    const map: Record<string, boolean> = {};
    catequizandos.forEach((c) => { map[c.id] = true; });
    setPresencaMap(map);
  };

  const markAllAbsent = () => {
    if (!catequizandos) return;
    const map: Record<string, boolean> = {};
    catequizandos.forEach((c) => { map[c.id] = false; });
    setPresencaMap(map);
  };

  const handleTransfer = async () => {
    if (!transferCatId || !transferTurmaId) return;
    try {
      await transferCat.mutateAsync({ catequizandoId: transferCatId, newTurmaId: transferTurmaId });
      toast({ title: "Catequizando transferido! 🔄" });
      setTransferCatId(null);
      setTransferTurmaId("");
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  // Keyboard shortcut: Enter to save presence
  useEffect(() => {
    if (activeTab !== "presenca") return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Enter" && e.ctrlKey) { e.preventDefault(); handleSavePresenca(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activeTab, presencaMap, catequizandos, id, presencaDate]);

  if (turmaLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  if (!turma) return <div className="text-center py-20"><p className="text-muted-foreground">Turma não encontrada</p><Button variant="outline" className="mt-4 rounded-xl" onClick={() => navigate("/turmas")}>Voltar</Button></div>;

  const tipoColor = getTipoColor(turma.tipo_catequese);
  const statusConfig = getStatusConfig(turma.status);

  return (
    <><ConfirmDialog />
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => navigate("/turmas")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${tipoColor.gradient} flex items-center justify-center shrink-0 shadow-sm`}>
          <Users className="h-5 w-5 text-white" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold">{turma.nome}</h1>
            <Badge className={`text-[9px] rounded-lg px-1.5 py-0 h-4 border ${statusConfig.color}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${statusConfig.dot} mr-1`} />
              {statusConfig.label}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">{tipoLabels[turma.tipo_catequese] || turma.tipo_catequese} {turma.dia_semana && `• ${turma.dia_semana}`} {turma.horario && `• ${turma.horario}`}</p>
        </div>
        <Button variant="outline" size="icon" className="rounded-xl shadow-sm" title="Exportar relatório PDF"
          onClick={() => {
            if (!turma || !catequizandos) return;
            exportarRelatorioTurma({
              nome: turma.nome,
              tipo: tipoLabels[turma.tipo_catequese] || turma.tipo_catequese,
              totalCatequizandos: catequizandos.length,
              catequizandos: catequizandos.map((c) => ({
                nome: c.nome,
                frequencia: frequencyStats?.byCat[c.id] || 0,
                sacramentos: sacramentosByCat[c.id]?.length || 0,
              })),
              totalEncontros: encontrosRealizados?.length || 0,
            });
            toast({ title: "Relatório exportado! 📄" });
          }}
        ><FileDown className="h-4 w-4" /></Button>
        <Button variant="outline" size="icon" className="rounded-xl shadow-sm" onClick={openEditTurma}><Edit2 className="h-4 w-4" /></Button>
        <Dialog open={catDialogOpen} onOpenChange={(v) => { setCatDialogOpen(v); if (!v) { setEditingCat(null); setCatForm({ turma_id: id || "", nome: "" }); setCatFotoFile(null); setCatFotoPreview(null); } }}>
          <DialogTrigger asChild><Button className="gap-2 rounded-xl gradient-primary text-white shadow-sm"><Plus className="h-4 w-4" />Novo Catequizando</Button></DialogTrigger>
          <DialogContent className="sm:max-w-md rounded-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader><DialogTitle>{editingCat ? "Editar Catequizando" : "Cadastrar Catequizando"}</DialogTitle></DialogHeader>
            <div className="space-y-4 mt-2">
              {/* Photo upload */}
              <div className="flex justify-center">
                <label className="relative cursor-pointer group">
                  {catFotoPreview ? (
                    <div className="relative">
                      <img src={catFotoPreview} alt="Foto" className="h-20 w-20 rounded-2xl object-cover shadow-sm border-2 border-border/40" />
                      <button type="button" onClick={(e) => { e.preventDefault(); setCatFotoFile(null); setCatFotoPreview(null); setCatForm({ ...catForm, foto_url: undefined }); }} className="absolute -top-1.5 -right-1.5 h-5 w-5 bg-destructive rounded-full flex items-center justify-center text-white shadow-sm"><X className="h-3 w-3" /></button>
                    </div>
                  ) : (
                    <div className="h-20 w-20 rounded-2xl bg-muted/50 border-2 border-dashed border-border/60 flex flex-col items-center justify-center group-hover:bg-muted/80 transition-colors">
                      <Camera className="h-5 w-5 text-muted-foreground mb-0.5" />
                      <span className="text-[9px] text-muted-foreground">Foto</span>
                    </div>
                  )}
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      if (file.size > 5 * 1024 * 1024) { toast({ title: "Imagem muito grande", description: "Máximo: 5MB", variant: "destructive" }); return; }
                      setCatFotoFile(file);
                      setCatFotoPreview(URL.createObjectURL(file));
                    }
                  }} />
                </label>
              </div>
              <div><Label>Nome completo *</Label><Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="Nome do catequizando" value={catForm.nome} onChange={(e) => setCatForm({ ...catForm, nome: e.target.value })} /></div>
              <div><Label>Data de nascimento</Label><Input type="date" className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" value={catForm.data_nascimento || ""} onChange={(e) => setCatForm({ ...catForm, data_nascimento: e.target.value })} /></div>
              <div><Label>Nome do responsável</Label><Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="Nome do pai/mãe/responsável" value={catForm.nome_responsavel || ""} onChange={(e) => setCatForm({ ...catForm, nome_responsavel: e.target.value })} /></div>
              <div><Label>Telefone do responsável</Label><Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="(00) 00000-0000" value={catForm.telefone_responsavel || ""} onChange={(e) => setCatForm({ ...catForm, telefone_responsavel: e.target.value })} /></div>
              <div><Label>E-mail do responsável</Label><Input type="email" className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="email@exemplo.com" value={catForm.email_responsavel || ""} onChange={(e) => setCatForm({ ...catForm, email_responsavel: e.target.value })} /></div>
              <div><Label>Observações</Label><Textarea className="mt-1.5 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="Observações importantes" value={catForm.observacoes || ""} onChange={(e) => setCatForm({ ...catForm, observacoes: e.target.value })} /></div>
              <Button className="w-full h-11 rounded-xl gradient-primary text-white" onClick={handleSaveCat} disabled={createCat.isPending || updateCat.isPending}>
                {(createCat.isPending || updateCat.isPending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}{editingCat ? "Salvar alterações" : "Cadastrar"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Catequizandos", value: catequizandos?.length || 0, icon: Users, gradient: tipoColor.gradient },
          { label: "Frequência média", value: `${frequencyStats?.average || 0}%`, icon: BarChart3, gradient: "from-accent to-accent/70" },
          { label: "Aniver. do mês", value: aniversariantes?.length || 0, icon: Gift, gradient: "from-secondary to-secondary/70" },
          { label: "Encontros", value: encontrosRealizados?.length || 0, icon: BookOpen, gradient: "from-success to-success/70" },
        ].map((stat) => (
          <Card key={stat.label} className="border-0 shadow-card animate-fade-in">
            <CardContent className="p-4 text-center">
              <div className={`h-10 w-10 rounded-2xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center mx-auto mb-2 shadow-sm`}>
                <stat.icon className="h-5 w-5 text-white" />
              </div>
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Sacramento countdown */}
      {daysUntilSacramento && (
        <Card className="border-0 shadow-card bg-gradient-to-r from-primary/5 to-secondary/5 animate-fade-in">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shrink-0 shadow-sm">
              <Timer className="h-6 w-6 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-xs font-semibold text-muted-foreground">Contagem regressiva para o sacramento</p>
              <p className="text-lg font-bold">
                <span className="text-primary">{daysUntilSacramento}</span> dias restantes
              </p>
              <p className="text-xs text-muted-foreground">{format(parseISO(turma.data_sacramento!), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground">Progresso estimado</p>
              <Progress value={Math.min(100, ((frequencyStats?.totalDates || 0) / Math.max(1, (frequencyStats?.totalDates || 0) + Math.ceil(daysUntilSacramento / 7))) * 100)} className="h-2 w-24 mt-1" />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="bg-muted/40 rounded-xl p-1 flex-nowrap h-auto gap-1 overflow-x-auto scrollbar-hide w-full">
          <TabsTrigger value="lista" className="gap-1.5 text-xs rounded-lg data-[state=active]:shadow-sm shrink-0"><Users className="h-3.5 w-3.5" />Lista</TabsTrigger>
          <TabsTrigger value="dashboard" className="gap-1.5 text-xs rounded-lg data-[state=active]:shadow-sm shrink-0"><TrendingUp className="h-3.5 w-3.5" />Dashboard</TabsTrigger>
          <TabsTrigger value="presenca" className="gap-1.5 text-xs rounded-lg data-[state=active]:shadow-sm shrink-0"><ClipboardCheck className="h-3.5 w-3.5" />Presença</TabsTrigger>
          <TabsTrigger value="aniversariantes" className="gap-1.5 text-xs rounded-lg data-[state=active]:shadow-sm shrink-0"><Gift className="h-3.5 w-3.5" />Aniver.</TabsTrigger>
          <TabsTrigger value="historico" className="gap-1.5 text-xs rounded-lg data-[state=active]:shadow-sm shrink-0"><BookOpen className="h-3.5 w-3.5" />Histórico</TabsTrigger>
          <TabsTrigger value="mural" className="gap-1.5 text-xs rounded-lg data-[state=active]:shadow-sm shrink-0"><Camera className="h-3.5 w-3.5" />Mural</TabsTrigger>
        </TabsList>

        {/* Lista */}
        <TabsContent value="lista" className="mt-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar catequizando..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" />
            </div>
            <Select value={sortField} onValueChange={(v) => setSortField(v as SortField)}>
              <SelectTrigger className="w-40 h-11 rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="nome">Por nome</SelectItem>
                <SelectItem value="idade">Por idade</SelectItem>
                <SelectItem value="frequencia">Por frequência</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterSacramento} onValueChange={setFilterSacramento}>
              <SelectTrigger className="w-44 h-11 rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Todos os sacramentos</SelectItem>
                <SelectItem value="nenhum">Sem sacramento</SelectItem>
                <SelectItem value="batismo">Com Batismo</SelectItem>
                <SelectItem value="primeira_comunhao">Com 1ª Comunhão</SelectItem>
                <SelectItem value="crisma">Com Crisma</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterFrequencia} onValueChange={(v) => setFilterFrequencia(v as FilterFrequencia)}>
              <SelectTrigger className="w-40 h-11 rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todos">Toda frequência</SelectItem>
                <SelectItem value="alta">🟢 Alta (≥75%)</SelectItem>
                <SelectItem value="media">🟡 Média (50-74%)</SelectItem>
                <SelectItem value="baixa">🔴 Baixa (&lt;50%)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {catLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => <CatequizandoCardSkeleton key={i} />)}
            </div>
          ) : filteredCatequizandos && filteredCatequizandos.length > 0 ? (
            <StaggerContainer className="space-y-2">
              {filteredCatequizandos.map((cat) => {
                const avatarColor = getAvatarColor(cat.nome);
                const freq = frequencyStats?.byCat[cat.id];
                return (
                  <StaggerItem key={cat.id}>
                    <Card className="border-0 shadow-card hover:shadow-card-hover transition-all duration-300">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            {cat.foto_url ? (
                              <img src={cat.foto_url} alt={cat.nome} className="h-10 w-10 rounded-2xl object-cover shadow-sm" />
                            ) : (
                              <div className={`h-10 w-10 rounded-2xl bg-gradient-to-br ${avatarColor} flex items-center justify-center shrink-0 shadow-sm`}>
                                <span className="text-sm font-bold text-white">{cat.nome.charAt(0).toUpperCase()}</span>
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <h3 className="font-bold text-sm truncate">{cat.nome}</h3>
                                {freq !== undefined && frequencyStats?.totalDates && frequencyStats.totalDates >= 3 && freq < 25 && (
                                  <Badge className="text-[9px] rounded-lg h-4 bg-destructive/10 text-destructive border-0 px-1.5">Em risco</Badge>
                                )}
                                {freq !== undefined && frequencyStats?.totalDates && frequencyStats.totalDates >= 3 && freq >= 75 && (
                                  <Badge className="text-[9px] rounded-lg h-4 bg-success/10 text-success border-0 px-1.5">Ativo</Badge>
                                )}
                                {freq !== undefined && (
                                  <span className={`text-[10px] font-semibold ${freq >= 75 ? "text-success" : freq >= 50 ? "text-secondary" : "text-destructive"}`}>
                                    {freq}%
                                  </span>
                                )}
                              </div>
                              <div className="flex flex-wrap gap-x-3 text-xs text-muted-foreground mt-0.5">
                                {cat.data_nascimento && <span>{calcAge(cat.data_nascimento)} anos</span>}
                                {cat.nome_responsavel && <span>Resp: {cat.nome_responsavel}</span>}
                              </div>
                              {sacramentosByCat[cat.id] && sacramentosByCat[cat.id].length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-1.5">
                                  {sacramentosByCat[cat.id].map((tipo) => (
                                    <Badge key={tipo} variant="outline" className="text-[10px] rounded-lg px-1.5 py-0 h-5 border-primary/30 text-primary font-medium">
                                      {sacLabels[tipo]?.emoji || "✝️"} {sacLabels[tipo]?.label || tipo}
                                    </Badge>
                                  ))}
                                </div>
                              )}
                              {cat.telefone_responsavel && (
                                <div className="flex items-center gap-2 mt-1.5">
                                  <a href={`tel:${cat.telefone_responsavel}`} onClick={(e) => e.stopPropagation()} className="inline-flex items-center gap-1 text-[11px] text-muted-foreground hover:text-primary transition-colors">
                                    <Phone className="h-3 w-3" />{cat.telefone_responsavel}
                                  </a>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={() => setViewingCat(cat)} title="Ver detalhes"><Eye className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={() => openEdit(cat)} title="Editar"><Edit2 className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl" onClick={() => { setTransferCatId(cat.id); setTransferTurmaId(""); }} title="Transferir">
                              <ArrowRightLeft className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl text-destructive" onClick={() => handleDeleteCat(cat)} title="Excluir"><Trash2 className="h-4 w-4" /></Button>
                          </div>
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
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center mb-4 shadow-sm"><Users className="h-7 w-7 text-white" /></div>
                <h3 className="font-bold mb-1">Nenhum catequizando</h3>
                <p className="text-sm text-muted-foreground mb-4">Cadastre o primeiro catequizando desta turma.</p>
                <Button className="gap-2 rounded-xl gradient-primary text-white" onClick={() => setCatDialogOpen(true)}><Plus className="h-4 w-4" />Cadastrar</Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Dashboard */}
        <TabsContent value="dashboard" className="mt-5 space-y-5">
          {/* Turma Progress Widget */}
          <TurmaProgress
            totalEncontrosRealizados={encontrosRealizados?.length || 0}
            frequenciaMedia={frequencyStats?.average || 0}
            catequizandosBaixaPresenca={
              (catequizandos || [])
                .filter((c) => (frequencyStats?.byCat[c.id] || 0) < 50 && frequencyStats?.totalDates && frequencyStats.totalDates > 0)
                .map((c) => ({ nome: c.nome, freq: frequencyStats?.byCat[c.id] || 0 }))
                .sort((a, b) => a.freq - b.freq)
            }
            sacramentoStats={
              Object.entries(sacLabels).map(([tipo, config]) => {
                const concluidos = catequizandos?.filter((c) => sacramentosByCat[c.id]?.includes(tipo)).length || 0;
                const total = catequizandos?.length || 0;
                return { tipo, label: config.label, concluidos, pendentes: total - concluidos };
              })
            }
          />

          {/* Frequency chart */}
          <Card className="border-0 shadow-card animate-fade-in">
            <CardContent className="p-5">
              <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><BarChart3 className="h-4 w-4 text-accent" /> Frequência por encontro</h3>
              {frequencyByDate.length > 0 ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={frequencyByDate} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
                    <XAxis dataKey="date" tickFormatter={(v) => format(parseISO(v), "dd/MM")} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} width={40} />
                    <Tooltip
                      contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 12, fontSize: 12 }}
                      formatter={(v: number) => [`${v}%`, "Frequência"]}
                      labelFormatter={(v) => format(parseISO(v as string), "dd/MM/yyyy")}
                      cursor={{ fill: "hsl(var(--muted) / 0.3)" }}
                    />
                    <Bar dataKey="percent" radius={[6, 6, 0, 0]} barSize={28}>
                      {frequencyByDate.map((d, i) => (
                        <Cell key={i} fill={d.percent >= 75 ? "hsl(var(--success))" : d.percent >= 50 ? "hsl(var(--secondary))" : "hsl(var(--destructive))"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">Registre presenças para ver o gráfico.</p>
              )}
            </CardContent>
          </Card>

          {/* Ranking */}
          <Card className="border-0 shadow-card animate-fade-in" style={{ animationDelay: "100ms" }}>
            <CardContent className="p-5">
              <h3 className="font-bold text-sm mb-4 flex items-center gap-2"><TrendingUp className="h-4 w-4 text-primary" /> Ranking de presença</h3>
              {ranking.length > 0 ? (
                <div className="space-y-2">
                  {ranking.slice(0, 10).map((cat, i) => {
                    const avatarColor = getAvatarColor(cat.nome);
                    return (
                      <div key={cat.id} className="flex items-center gap-3 animate-fade-in" style={{ animationDelay: `${i * 40}ms` }}>
                        <span className={`text-xs font-bold w-5 text-center ${i < 3 ? "text-secondary" : "text-muted-foreground"}`}>
                          {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `${i + 1}`}
                        </span>
                        <div className={`h-7 w-7 rounded-lg bg-gradient-to-br ${avatarColor} flex items-center justify-center shrink-0`}>
                          <span className="text-[10px] font-bold text-white">{cat.nome.charAt(0)}</span>
                        </div>
                        <span className="text-sm font-medium flex-1 truncate">{cat.nome}</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <Progress value={cat.freq} className="h-1.5 w-16" />
                          <span className={`text-xs font-bold min-w-[32px] text-right ${cat.freq >= 75 ? "text-success" : cat.freq >= 50 ? "text-secondary" : "text-destructive"}`}>
                            {cat.freq}%
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">Registre presenças para ver o ranking.</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Presença */}
        <TabsContent value="presenca" className="mt-5 space-y-4">
          <div className="flex items-center gap-3 flex-wrap">
            <div>
              <Label className="text-xs text-muted-foreground">Data do encontro</Label>
              <Input type="date" value={presencaDate} onChange={(e) => setPresencaDate(e.target.value)} className="w-44 mt-1 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" />
            </div>
            <div className="flex items-end gap-2 mt-5">
              <Button variant="outline" className="rounded-xl gap-1.5 text-xs h-11" onClick={markAllPresent}>
                <CheckCheck className="h-4 w-4 text-success" /> Todos presentes
              </Button>
              <Button variant="outline" className="rounded-xl gap-1.5 text-xs h-11" onClick={markAllAbsent}>
                Limpar
              </Button>
              <Button className="rounded-xl gradient-primary text-white h-11" onClick={handleSavePresenca} disabled={savePresenca.isPending || !catequizandos?.length}>
                {savePresenca.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Salvar <span className="hidden sm:inline ml-1 text-[10px] opacity-70">(Ctrl+Enter)</span>
              </Button>
            </div>
          </div>

          {/* Presence summary */}
          {catequizandos && catequizandos.length > 0 && (
            <div className="flex items-center gap-3 text-xs">
              <Badge className="bg-success/15 text-success border-0 rounded-lg">
                {Object.values(presencaMap).filter(Boolean).length} presentes
              </Badge>
              <Badge className="bg-destructive/15 text-destructive border-0 rounded-lg">
                {Object.values(presencaMap).filter((v) => !v).length} faltas
              </Badge>
            </div>
          )}

          {catequizandos && catequizandos.length > 0 ? (
            <Card className="border-0 shadow-card">
              <CardContent className="p-0">
                <div className="divide-y divide-border/50">
                  {catequizandos.map((cat) => {
                    const avatarColor = getAvatarColor(cat.nome);
                    const isPresent = presencaMap[cat.id] ?? false;
                    return (
                      <label
                        key={cat.id}
                        className={`flex items-center gap-3 px-4 py-4 md:py-3.5 cursor-pointer transition-all active:scale-[0.98] ${
                          isPresent ? "bg-success/5" : "hover:bg-muted/30"
                        }`}
                      >
                        <Checkbox
                          checked={isPresent}
                          onCheckedChange={(checked) => setPresencaMap({ ...presencaMap, [cat.id]: !!checked })}
                          className="h-6 w-6 md:h-5 md:w-5 rounded-md"
                        />
                        {cat.foto_url ? (
                          <img src={cat.foto_url} alt="" className="h-9 w-9 md:h-8 md:w-8 rounded-xl object-cover shadow-sm" />
                        ) : (
                          <div className={`h-9 w-9 md:h-8 md:w-8 rounded-xl bg-gradient-to-br ${avatarColor} flex items-center justify-center shrink-0 shadow-sm`}>
                            <span className="text-xs font-bold text-white">{cat.nome.charAt(0).toUpperCase()}</span>
                          </div>
                        )}
                        <span className="text-sm font-medium flex-1 truncate">{cat.nome}</span>
                        <Badge
                          className={`text-[10px] rounded-lg min-w-[70px] justify-center ${
                            isPresent
                              ? "bg-success/15 text-success border-0"
                              : "bg-destructive/10 text-destructive border-0"
                          }`}
                        >
                          {isPresent ? "✓ Presente" : "Faltou"}
                        </Badge>
                      </label>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-0 shadow-card"><CardContent className="p-12 text-center"><p className="text-sm text-muted-foreground">Cadastre catequizandos primeiro para registrar presença.</p></CardContent></Card>
          )}
        </TabsContent>

        {/* Aniversariantes */}
        <TabsContent value="aniversariantes" className="mt-5">
          {aniversariantes && aniversariantes.length > 0 ? (
            <StaggerContainer className="space-y-2">
              {aniversariantes.map((cat) => (
                <StaggerItem key={cat.id}>
                  <Card className="border-0 shadow-card hover:shadow-card-hover transition-all duration-300">
                    <CardContent className="p-4 flex items-center gap-3">
                      <div className="h-10 w-10 rounded-2xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center shrink-0 shadow-sm"><Gift className="h-5 w-5 text-white" /></div>
                      <div>
                        <h3 className="font-bold text-sm">{cat.nome}</h3>
                        <p className="text-xs text-muted-foreground">{cat.data_nascimento && format(parseISO(cat.data_nascimento), "dd 'de' MMMM", { locale: ptBR })} — {calcAge(cat.data_nascimento)} anos</p>
                      </div>
                    </CardContent>
                  </Card>
                </StaggerItem>
              ))}
            </StaggerContainer>
          ) : (
            <Card className="border-0 shadow-card"><CardContent className="p-12 text-center"><div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center mx-auto mb-4 shadow-sm"><Gift className="h-7 w-7 text-white" /></div><h3 className="font-bold mb-1">Nenhum aniversariante este mês</h3><p className="text-sm text-muted-foreground">Cadastre catequizandos com data de nascimento.</p></CardContent></Card>
          )}
        </TabsContent>

        {/* Histórico / Timeline */}
        <TabsContent value="historico" className="mt-5 space-y-4">
          <h3 className="font-bold text-sm">Timeline dos Encontros</h3>
          {encontrosRealizados && encontrosRealizados.length > 0 ? (
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-[18px] top-2 bottom-2 w-0.5 bg-border/60" />
              <StaggerContainer className="space-y-0">
                {encontrosRealizados.map((er: any, idx: number) => {
                  const isFirst = idx === 0;
                  return (
                    <StaggerItem key={er.id}>
                      <div className="flex gap-4 relative pb-6">
                        {/* Timeline dot */}
                        <div className={`relative z-10 h-9 w-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${isFirst ? "bg-gradient-to-br from-primary to-primary/70" : "bg-gradient-to-br from-success to-success/70"}`}>
                          <BookOpen className="h-4 w-4 text-white" />
                        </div>
                        {/* Content */}
                        <Card className={`border-0 shadow-card flex-1 ${isFirst ? "ring-1 ring-primary/20" : ""}`}>
                          <CardContent className="p-4">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <h4 className="font-bold text-sm">{er.tema_trabalhado || er.encontros?.titulo || "Encontro"}</h4>
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  {format(parseISO(er.data), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                                  {er.materiais_utilizados && ` • ${er.materiais_utilizados}`}
                                </p>
                              </div>
                              {isFirst && <Badge className="text-[9px] gradient-primary text-white border-0 rounded-lg shrink-0">Mais recente</Badge>}
                            </div>
                            {(er.funcionou_bem || er.dificuldades) && (
                              <div className="mt-2 pt-2 border-t border-border/30 space-y-1">
                                {er.funcionou_bem && <p className="text-xs text-success flex items-start gap-1"><span>✓</span> {er.funcionou_bem}</p>}
                                {er.dificuldades && <p className="text-xs text-destructive flex items-start gap-1"><span>✗</span> {er.dificuldades}</p>}
                              </div>
                            )}
                            {er.observacoes && <p className="text-xs text-muted-foreground mt-1.5 italic">{er.observacoes}</p>}
                          </CardContent>
                        </Card>
                      </div>
                    </StaggerItem>
                  );
                })}
              </StaggerContainer>
            </div>
          ) : (
            <Card className="border-0 shadow-card"><CardContent className="p-12 text-center"><div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-success to-success/70 flex items-center justify-center mx-auto mb-4 shadow-sm"><BookOpen className="h-7 w-7 text-white" /></div><p className="text-sm text-muted-foreground">Nenhum encontro realizado registrado para esta turma.</p></CardContent></Card>
          )}
        </TabsContent>

        {/* Mural de Encontros */}
        <TabsContent value="mural" className="mt-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm">Mural de Encontros</h3>
              <p className="text-xs text-muted-foreground">Registre fotos dos encontros com sua turma 📸</p>
            </div>
            <Dialog open={muralDialogOpen} onOpenChange={(o) => { if (!o) { setMuralFile(null); setMuralPreview(null); setMuralLegenda(""); setMuralData(format(new Date(), "yyyy-MM-dd")); } setMuralDialogOpen(o); }}>
              <DialogTrigger asChild>
                <Button size="sm" className="gap-1.5 rounded-xl gradient-primary text-white"><Upload className="h-3.5 w-3.5" />Enviar foto</Button>
              </DialogTrigger>
              <DialogContent className="rounded-2xl">
                <DialogHeader><DialogTitle>Enviar foto do encontro</DialogTitle></DialogHeader>
                <div className="space-y-4 mt-2">
                  <div>
                    <Label>Foto (máx. 5MB — JPG, PNG ou WebP)</Label>
                    <div className="mt-1.5">
                      {muralPreview ? (
                        <div className="relative rounded-xl overflow-hidden">
                          <img src={muralPreview} alt="Preview" className="w-full h-48 object-cover rounded-xl" />
                          <button onClick={() => { setMuralFile(null); setMuralPreview(null); }} className="absolute top-2 right-2 h-7 w-7 bg-black/50 rounded-full flex items-center justify-center text-white hover:bg-black/70 transition-colors">
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <label className="flex flex-col items-center justify-center h-48 rounded-xl border-2 border-dashed border-border/60 bg-muted/20 hover:bg-muted/40 cursor-pointer transition-colors">
                          <Camera className="h-8 w-8 text-muted-foreground mb-2" />
                          <span className="text-sm text-muted-foreground">Clique para selecionar</span>
                          <span className="text-[10px] text-muted-foreground mt-1">JPG, PNG ou WebP • Máx. 5MB</span>
                          <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              if (file.size > 5 * 1024 * 1024) { toast({ title: "Imagem muito grande", description: "Máximo: 5MB", variant: "destructive" }); return; }
                              setMuralFile(file);
                              setMuralPreview(URL.createObjectURL(file));
                            }
                          }} />
                        </label>
                      )}
                    </div>
                  </div>
                  <div>
                    <Label>Data do encontro</Label>
                    <Input type="date" className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" value={muralData} onChange={(e) => setMuralData(e.target.value)} />
                  </div>
                  <div>
                    <Label>Legenda (opcional)</Label>
                    <Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="Descreva o momento..." value={muralLegenda} onChange={(e) => setMuralLegenda(e.target.value)} />
                  </div>
                  <Button
                    className="w-full h-11 rounded-xl gradient-primary text-white"
                    disabled={!muralFile || uploadFoto.isPending}
                    onClick={async () => {
                      if (!muralFile || !id) return;
                      try {
                        await uploadFoto.mutateAsync({ turmaId: id, file: muralFile, legenda: muralLegenda || undefined, dataEncontro: muralData || undefined });
                        toast({ title: "Foto enviada! 📸" });
                        setMuralDialogOpen(false);
                        setMuralFile(null); setMuralPreview(null); setMuralLegenda(""); setMuralData(format(new Date(), "yyyy-MM-dd"));
                      } catch (err: any) { toast({ title: "Erro ao enviar", description: err.message, variant: "destructive" }); }
                    }}
                  >
                    {uploadFoto.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Enviar foto
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {loadingFotos ? (
            <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
          ) : fotosEncontros && fotosEncontros.length > 0 ? (
            <>
              {/* Group by date */}
              {(() => {
                const grouped: Record<string, typeof fotosEncontros> = {};
                fotosEncontros.forEach((f) => {
                  const key = f.data_encontro || "sem-data";
                  if (!grouped[key]) grouped[key] = [];
                  grouped[key].push(f);
                });
                return Object.entries(grouped)
                  .sort(([a], [b]) => (b === "sem-data" ? -1 : a === "sem-data" ? 1 : b.localeCompare(a)))
                  .map(([date, fotos]) => (
                    <div key={date} className="space-y-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-xs font-semibold text-muted-foreground">
                          {date === "sem-data" ? "Sem data" : format(parseISO(date), "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                        </span>
                        <span className="text-[10px] text-muted-foreground">({fotos.length} {fotos.length === 1 ? "foto" : "fotos"})</span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                        {fotos.map((foto) => (
                          <div key={foto.id} className="group relative rounded-xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 cursor-pointer" onClick={() => setViewingFoto(foto)}>
                            <img src={foto.url} alt={foto.legenda || "Foto do encontro"} className="w-full h-32 sm:h-40 object-cover" loading="lazy" />
                            {foto.legenda && (
                              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2 pt-6">
                                <p className="text-[11px] text-white line-clamp-2">{foto.legenda}</p>
                              </div>
                            )}
                            <button
                              onClick={async (e) => {
                                e.stopPropagation();
                                const ok = await confirm({ title: "Excluir esta foto?", description: "A foto será removida permanentemente.", confirmLabel: "Excluir" });
                                if (!ok) return;
                                deleteFoto.mutate({ id: foto.id, url: foto.url, turmaId: id! }, {
                                  onSuccess: () => toast({ title: "Foto excluída 🗑️" }),
                                  onError: (err: any) => toast({ title: "Erro", description: err.message, variant: "destructive" }),
                                });
                              }}
                              className="absolute top-2 right-2 h-7 w-7 bg-black/50 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-destructive/80"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ));
              })()}
            </>
          ) : (
            <Card className="border-0 shadow-card">
              <CardContent className="p-12 text-center">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/80 to-accent/70 flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <Camera className="h-7 w-7 text-white" />
                </div>
                <h3 className="font-bold mb-1">Nenhuma foto ainda</h3>
                <p className="text-sm text-muted-foreground mb-4">Registre os momentos especiais dos encontros com sua turma!</p>
                <Button onClick={() => setMuralDialogOpen(true)} className="gap-2 rounded-xl gradient-primary text-white"><Upload className="h-4 w-4" />Enviar primeira foto</Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>

      {/* Foto viewer dialog */}
      <Dialog open={!!viewingFoto} onOpenChange={(o) => { if (!o) setViewingFoto(null); }}>
        <DialogContent className="sm:max-w-2xl rounded-2xl p-0 overflow-hidden">
          {viewingFoto && (
            <div>
              <img src={viewingFoto.url} alt={viewingFoto.legenda || "Foto"} className="w-full max-h-[70vh] object-contain bg-black" />
              <div className="p-4">
                {viewingFoto.legenda && <p className="text-sm font-medium mb-1">{viewingFoto.legenda}</p>}
                <p className="text-xs text-muted-foreground">
                  {viewingFoto.data_encontro ? format(parseISO(viewingFoto.data_encontro), "dd 'de' MMMM 'de' yyyy", { locale: ptBR }) : "Sem data"}
                </p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* View catequizando dialog */}
      <Dialog open={!!viewingCat} onOpenChange={(v) => !v && setViewingCat(null)}>
        <DialogContent className="sm:max-w-lg rounded-2xl">{viewingCat && <CatequizandoDetailView cat={viewingCat} turmaId={id!} />}</DialogContent>
      </Dialog>

      {/* Transfer dialog */}
      <Dialog open={!!transferCatId} onOpenChange={(v) => { if (!v) { setTransferCatId(null); setTransferTurmaId(""); } }}>
        <DialogContent className="sm:max-w-sm rounded-2xl">
          <DialogHeader><DialogTitle className="flex items-center gap-2"><ArrowRightLeft className="h-4 w-4" /> Transferir Catequizando</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <p className="text-sm text-muted-foreground">Selecione a turma de destino:</p>
            <Select value={transferTurmaId} onValueChange={setTransferTurmaId}>
              <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Selecione a turma" /></SelectTrigger>
              <SelectContent>
                {turmas?.filter((t) => t.id !== id).map((t) => (
                  <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button className="w-full h-11 rounded-xl gradient-primary text-white" onClick={handleTransfer} disabled={!transferTurmaId || transferCat.isPending}>
              {transferCat.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Transferir
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit turma dialog */}
      <Dialog open={turmaDialogOpen} onOpenChange={setTurmaDialogOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader><DialogTitle>Editar Turma</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label>Nome da turma *</Label><Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" value={turmaForm.nome || ""} onChange={(e) => setTurmaForm({ ...turmaForm, nome: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Tipo de catequese</Label><Select value={turmaForm.tipo_catequese || ""} onValueChange={(v) => setTurmaForm({ ...turmaForm, tipo_catequese: v })}><SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="infantil">Catequese Infantil</SelectItem><SelectItem value="eucaristia">Primeira Eucaristia</SelectItem><SelectItem value="crisma">Crisma</SelectItem><SelectItem value="adolescentes">Adolescentes</SelectItem><SelectItem value="adultos">Adultos</SelectItem></SelectContent></Select></div>
              <div><Label>Status</Label><Select value={turmaForm.status || "ativa"} onValueChange={(v) => setTurmaForm({ ...turmaForm, status: v })}><SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="ativa">🟢 Ativa</SelectItem><SelectItem value="pausa">🟡 Em pausa</SelectItem><SelectItem value="concluida">⚪ Concluída</SelectItem></SelectContent></Select></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Faixa etária</Label><Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="Ex: 7-9 anos" value={turmaForm.faixa_etaria || ""} onChange={(e) => setTurmaForm({ ...turmaForm, faixa_etaria: e.target.value })} /></div>
              <div><Label>Sacramento</Label><Select value={turmaForm.sacramento || ""} onValueChange={(v) => setTurmaForm({ ...turmaForm, sacramento: v })}><SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent><SelectItem value="batismo">Batismo</SelectItem><SelectItem value="eucaristia">Eucaristia</SelectItem><SelectItem value="crisma">Crisma</SelectItem></SelectContent></Select></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Dia da semana</Label><Select value={turmaForm.dia_semana || ""} onValueChange={(v) => setTurmaForm({ ...turmaForm, dia_semana: v })}><SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent><SelectItem value="segunda">Segunda</SelectItem><SelectItem value="terca">Terça</SelectItem><SelectItem value="quarta">Quarta</SelectItem><SelectItem value="quinta">Quinta</SelectItem><SelectItem value="sexta">Sexta</SelectItem><SelectItem value="sabado">Sábado</SelectItem><SelectItem value="domingo">Domingo</SelectItem></SelectContent></Select></div>
              <div><Label>Horário</Label><Input type="time" className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" value={turmaForm.horario || ""} onChange={(e) => setTurmaForm({ ...turmaForm, horario: e.target.value })} /></div>
            </div>
            <div><Label>Data do sacramento</Label><Input type="date" className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" value={turmaForm.data_sacramento || ""} onChange={(e) => setTurmaForm({ ...turmaForm, data_sacramento: e.target.value })} /></div>
            <div><Label>Observações</Label><Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" value={turmaForm.observacoes || ""} onChange={(e) => setTurmaForm({ ...turmaForm, observacoes: e.target.value })} /></div>
            <Button className="w-full h-11 rounded-xl gradient-primary text-white" onClick={handleUpdateTurma} disabled={updateTurma.isPending}>
              {updateTurma.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}Salvar alterações
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
    </>
  );
}

function CatequizandoDetailView({ cat, turmaId }: { cat: Catequizando; turmaId: string }) {
  const { toast } = useToast();
  const { data: participacoes } = useParticipacoes(cat.id);
  const { data: sacramentos } = useSacramentos(cat.id);
  const { data: presencaIndividual } = usePresencaIndividual(cat.id);
  const createParticipacao = useCreateParticipacao();
  const createSacramento = useCreateSacramento();
  const [partObs, setPartObs] = useState("");
  const [sacTipo, setSacTipo] = useState("");
  const [sacData, setSacData] = useState("");

  const calcAge = (dateStr: string | null) => { if (!dateStr) return null; return differenceInYears(new Date(), parseISO(dateStr)); };
  const avatarColor = getAvatarColor(cat.nome);

  // Individual frequency
  const individualFreq = useMemo(() => {
    if (!presencaIndividual || presencaIndividual.length === 0) return null;
    const present = presencaIndividual.filter((p) => p.presente).length;
    return Math.round((present / presencaIndividual.length) * 100);
  }, [presencaIndividual]);

  // Presence heatmap (last 3 months)
  const presenceMap = useMemo(() => {
    const map: Record<string, boolean> = {};
    presencaIndividual?.forEach((p) => { map[p.data] = p.presente; });
    return map;
  }, [presencaIndividual]);

  const last90Days = useMemo(() => {
    const days: string[] = [];
    const now = new Date();
    for (let i = 89; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      days.push(format(d, "yyyy-MM-dd"));
    }
    return days;
  }, []);

  const handleAddParticipacao = async () => {
    if (!partObs.trim()) return;
    try { await createParticipacao.mutateAsync({ catequizando_id: cat.id, turma_id: turmaId, data: format(new Date(), "yyyy-MM-dd"), observacao: partObs }); toast({ title: "Participação registrada! ⭐" }); setPartObs(""); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleAddSacramento = async () => {
    if (!sacTipo) return;
    try { await createSacramento.mutateAsync({ catequizando_id: cat.id, tipo: sacTipo, data: sacData || undefined }); toast({ title: "Sacramento registrado! 🎉" }); setSacTipo(""); setSacData(""); }
    catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  return (
    <div className="space-y-5">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-3">
          {cat.foto_url ? (
            <img src={cat.foto_url} alt={cat.nome} className="h-12 w-12 rounded-2xl object-cover shadow-sm" />
          ) : (
            <div className={`h-12 w-12 rounded-2xl bg-gradient-to-br ${avatarColor} flex items-center justify-center shadow-sm`}>
              <span className="text-base font-bold text-white">{cat.nome.charAt(0).toUpperCase()}</span>
            </div>
          )}
          <div>
            {cat.nome}
            {individualFreq !== null && (
              <span className={`ml-2 text-xs font-normal ${individualFreq >= 75 ? "text-success" : individualFreq >= 50 ? "text-secondary" : "text-destructive"}`}>
                {individualFreq}% frequência
              </span>
            )}
          </div>
        </DialogTitle>
      </DialogHeader>

      <div className="grid grid-cols-2 gap-3 text-sm">
        {cat.data_nascimento && <div><span className="text-muted-foreground text-xs">Idade</span><p className="font-medium">{calcAge(cat.data_nascimento)} anos ({format(parseISO(cat.data_nascimento), "dd/MM/yyyy")})</p></div>}
        {cat.observacoes && <div className="col-span-2"><span className="text-muted-foreground text-xs">Observações</span><p className="font-medium">{cat.observacoes}</p></div>}
      </div>

      {/* Presence heatmap */}
      <div>
        <h4 className="font-bold text-sm flex items-center gap-1.5 mb-2"><Calendar className="h-4 w-4 text-accent" /> Histórico de presença</h4>
        <div className="flex flex-wrap gap-[3px]">
          {last90Days.map((day) => {
            const hasData = presenceMap[day] !== undefined;
            const present = presenceMap[day];
            return (
              <div
                key={day}
                className={`h-3 w-3 rounded-sm transition-colors ${
                  !hasData ? "bg-muted/40" : present ? "bg-success" : "bg-destructive/60"
                }`}
                title={`${format(parseISO(day), "dd/MM")} — ${!hasData ? "Sem registro" : present ? "Presente" : "Faltou"}`}
              />
            );
          })}
        </div>
        <div className="flex items-center gap-3 mt-1.5 text-[10px] text-muted-foreground">
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-success inline-block" /> Presente</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-destructive/60 inline-block" /> Faltou</span>
          <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-muted/40 inline-block" /> Sem registro</span>
        </div>
      </div>

      {/* Responsável */}
      {(cat.nome_responsavel || cat.telefone_responsavel) && (
        <div className="rounded-xl bg-muted/40 p-4 space-y-2">
          <h4 className="font-bold text-sm flex items-center gap-1.5"><Users className="h-4 w-4 text-primary" />Responsável</h4>
          {cat.nome_responsavel && <p className="text-sm font-medium">{cat.nome_responsavel}</p>}
          <div className="flex flex-wrap gap-2">
            {cat.telefone_responsavel && (
              <a href={`https://wa.me/55${cat.telefone_responsavel.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-xs bg-success/10 text-success px-3 py-1.5 rounded-lg hover:bg-success/20 transition-colors font-medium">
                <Phone className="h-3 w-3" />WhatsApp
              </a>
            )}
            {cat.telefone_responsavel && (
              <a href={`tel:${cat.telefone_responsavel}`} className="inline-flex items-center gap-1.5 text-xs bg-primary/10 text-primary px-3 py-1.5 rounded-lg hover:bg-primary/20 transition-colors font-medium">
                <Phone className="h-3 w-3" />{cat.telefone_responsavel}
              </a>
            )}
          </div>
        </div>
      )}

      {/* Participação */}
      <div>
        <h4 className="font-bold text-sm flex items-center gap-1.5 mb-2"><Star className="h-4 w-4 text-secondary" />Participação</h4>
        <div className="flex gap-2 mb-2">
          <Input placeholder="Ex: participou muito bem" value={partObs} onChange={(e) => setPartObs(e.target.value)} className="text-sm h-9 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" onKeyDown={(e) => { if (e.key === "Enter") handleAddParticipacao(); }} />
          <Button size="sm" className="h-9 rounded-xl gradient-primary text-white" onClick={handleAddParticipacao} disabled={createParticipacao.isPending}><Plus className="h-3.5 w-3.5" /></Button>
        </div>
        {participacoes && participacoes.length > 0 ? (
          <div className="space-y-1 max-h-32 overflow-y-auto">
            {participacoes.map((p) => (
              <div key={p.id} className="flex items-center gap-2 text-xs bg-muted/50 rounded-xl px-3 py-2">
                <Star className="h-3 w-3 text-secondary shrink-0" /><span className="flex-1">{p.observacao}</span><span className="text-muted-foreground">{format(parseISO(p.data), "dd/MM")}</span>
              </div>
            ))}
          </div>
        ) : <p className="text-xs text-muted-foreground">Nenhuma observação registrada.</p>}
      </div>

      {/* Sacramentos - Timeline */}
      <div>
        <h4 className="font-bold text-sm flex items-center gap-1.5 mb-3"><Award className="h-4 w-4 text-primary" />Histórico de Sacramentos</h4>
        <div className="flex gap-2 mb-3">
          <Select value={sacTipo} onValueChange={setSacTipo}>
            <SelectTrigger className="text-sm flex-1 h-9 rounded-xl"><SelectValue placeholder="Tipo" /></SelectTrigger>
            <SelectContent><SelectItem value="batismo">Batismo</SelectItem><SelectItem value="primeira_comunhao">Primeira Comunhão</SelectItem><SelectItem value="crisma">Crisma</SelectItem><SelectItem value="retiro">Retiro</SelectItem><SelectItem value="celebracao">Celebração Especial</SelectItem></SelectContent>
          </Select>
          <Input type="date" value={sacData} onChange={(e) => setSacData(e.target.value)} className="w-36 text-sm h-9 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" />
          <Button size="sm" className="h-9 rounded-xl gradient-primary text-white" onClick={handleAddSacramento} disabled={createSacramento.isPending}><Plus className="h-3.5 w-3.5" /></Button>
        </div>
        {sacramentos && sacramentos.length > 0 ? (
          <div className="relative pl-6 space-y-4">
            {/* Timeline line */}
            <div className="absolute left-[9px] top-1 bottom-1 w-0.5 bg-gradient-to-b from-primary/40 via-secondary/40 to-accent/40 rounded-full" />
            {sacramentos.map((s, i) => {
              const sacInfo = sacLabels[s.tipo] || { label: s.tipo, emoji: "✝️" };
              return (
                <div key={s.id} className="relative flex items-start gap-3 animate-fade-in" style={{ animationDelay: `${i * 60}ms` }}>
                  {/* Timeline dot */}
                  <div className="absolute -left-6 top-0.5 h-5 w-5 rounded-full bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-sm ring-2 ring-background">
                    <span className="text-[10px]">{sacInfo.emoji}</span>
                  </div>
                  <div className="flex-1 bg-muted/40 rounded-xl p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{sacInfo.label}</span>
                      {s.data && (
                        <span className="text-[11px] text-muted-foreground bg-background/80 px-2 py-0.5 rounded-lg">
                          {format(parseISO(s.data), "dd 'de' MMM 'de' yyyy", { locale: ptBR })}
                        </span>
                      )}
                    </div>
                    {s.observacao && <p className="text-xs text-muted-foreground mt-1">{s.observacao}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-4 bg-muted/20 rounded-xl">
            <Award className="h-6 w-6 text-muted-foreground/30 mx-auto mb-1" />
            <p className="text-xs text-muted-foreground">Nenhum sacramento registrado ainda</p>
          </div>
        )}
      </div>
    </div>
  );
}
