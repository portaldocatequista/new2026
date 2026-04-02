import { useState, useMemo, useCallback } from "react";
import { addWeeks, addMonths, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay, parseISO, format, isBefore, isEqual } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Skeleton } from "@/components/ui/skeleton";
import {
  CalendarDays, Plus, Loader2, Trash2, ChevronLeft, ChevronRight, Pencil,
  Search, Copy, X, List, Calendar as CalendarIcon, LayoutGrid, Clock, Filter, Church,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getEventosLiturgicos, COR_LITURGICA, type EventoLiturgico } from "@/lib/calendario-liturgico";

// ==================
// TYPES & CONSTANTS
// ==================

type AgendaView = "month" | "week" | "day" | "list";

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const WEEKDAYS_FULL = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const MONTHS = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

const tipoColors: Record<string, string> = {
  encontro: "bg-primary",
  reuniao: "bg-accent",
  celebracao: "bg-secondary",
  outro: "bg-muted-foreground",
};

const tipoLabels: Record<string, string> = {
  encontro: "Encontro",
  reuniao: "Reunião",
  celebracao: "Celebração",
  outro: "Outro",
};

interface AgendaCalendarProps {
  agenda: any[] | undefined;
  turmas: any[] | undefined;
  isLoading: boolean;
  onCreateEvent: (item: any) => Promise<void>;
  onUpdateEvent: (item: any) => Promise<void>;
  onDeleteEvent: (id: string) => void;
  onDeleteMultipleEvents?: (ids: string[]) => void;
  onDuplicateEvent: (item: any) => Promise<void>;
  createPending: boolean;
  updatePending: boolean;
}

export default function AgendaCalendar({
  agenda, turmas, isLoading, onCreateEvent, onUpdateEvent, onDeleteEvent, onDeleteMultipleEvents, onDuplicateEvent, createPending, updatePending,
}: AgendaCalendarProps) {
  const [view, setView] = useState<AgendaView>("month");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterTipo, setFilterTipo] = useState<string>("all");
  const [filterTurma, setFilterTurma] = useState<string>("all");
  const [popoverEvent, setPopoverEvent] = useState<any | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [deleteChoice, setDeleteChoice] = useState<{ item: any; futureIds: string[] } | null>(null);
  const [form, setForm] = useState({ titulo: "", descricao: "", data: "", horario: "", tipo: "encontro", turma_id: "", recorrencia: "nenhuma", recorrenciaAte: "" });
  const { toast } = useToast();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Liturgical events map by date string
  const liturgicoByDate = useMemo(() => {
    const map: Record<string, EventoLiturgico> = {};
    const eventos = [...getEventosLiturgicos(year), ...getEventosLiturgicos(year - 1), ...getEventosLiturgicos(year + 1)];
    eventos.forEach((e) => {
      const key = format(e.data, "yyyy-MM-dd");
      map[key] = e;
    });
    return map;
  }, [year]);

  // Navigation
  const navigate = (dir: number) => {
    if (view === "month") setCurrentDate(new Date(year, month + dir, 1));
    else if (view === "week") setCurrentDate(new Date(currentDate.getTime() + dir * 7 * 86400000));
    else if (view === "day") setCurrentDate(new Date(currentDate.getTime() + dir * 86400000));
    else setCurrentDate(new Date(year, month + dir, 1));
  };
  const goToday = () => { setCurrentDate(new Date()); setSelectedDate(new Date().toISOString().split("T")[0]); };

  // Filtered agenda
  const filteredAgenda = useMemo(() => {
    if (!agenda) return [];
    let items = [...agenda];
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter((e) => e.titulo.toLowerCase().includes(q) || e.descricao?.toLowerCase().includes(q));
    }
    if (filterTipo !== "all") items = items.filter((e) => e.tipo === filterTipo);
    if (filterTurma !== "all") items = items.filter((e) => e.turma_id === filterTurma);
    return items;
  }, [agenda, searchQuery, filterTipo, filterTurma]);

  // Events by date map
  const eventsByDate = useMemo(() => {
    const map: Record<string, any[]> = {};
    filteredAgenda.forEach((item) => {
      if (!map[item.data]) map[item.data] = [];
      map[item.data].push(item);
    });
    return map;
  }, [filteredAgenda]);

  // Monthly count
  const monthlyCount = useMemo(() => {
    return filteredAgenda.filter((e) => {
      const d = new Date(e.data + "T12:00:00");
      return d.getFullYear() === year && d.getMonth() === month;
    }).length;
  }, [filteredAgenda, year, month]);

  const today = new Date().toISOString().split("T")[0];

  // Form helpers
  const resetForm = () => { setForm({ titulo: "", descricao: "", data: "", horario: "", tipo: "encontro", turma_id: "", recorrencia: "nenhuma", recorrenciaAte: "" }); setEditingEventId(null); };
  const openNewEvent = (date?: string) => {
    resetForm();
    if (date) setForm((f) => ({ ...f, data: date }));
    setDialogOpen(true);
  };
  const openEditEvent = (item: any) => {
    setForm({ titulo: item.titulo, descricao: item.descricao || "", data: item.data, horario: item.horario || "", tipo: item.tipo || "encontro", turma_id: item.turma_id || "", recorrencia: "nenhuma", recorrenciaAte: "" });
    setEditingEventId(item.id);
    setPopoverEvent(null);
    setDialogOpen(true);
  };

  const generateRecurringDates = useCallback((startDate: string, recorrencia: string, ate: string) => {
    const dates: string[] = [startDate];
    if (recorrencia === "nenhuma" || !ate) return dates;
    const start = parseISO(startDate);
    const end = parseISO(ate);
    const addFn = recorrencia === "semanal" ? (d: Date) => addWeeks(d, 1) : recorrencia === "quinzenal" ? (d: Date) => addWeeks(d, 2) : (d: Date) => addMonths(d, 1);
    let current = addFn(start);
    while (isBefore(current, end) || isEqual(current, end)) {
      dates.push(current.toISOString().split("T")[0]);
      current = addFn(current);
    }
    return dates;
  }, []);

  const handleSubmit = async () => {
    if (!form.titulo.trim() || !form.data) { toast({ title: "Preencha título e data", variant: "destructive" }); return; }
    if (form.recorrencia !== "nenhuma" && !form.recorrenciaAte) { toast({ title: "Defina a data final da recorrência", variant: "destructive" }); return; }
    try {
      if (editingEventId) {
        await onUpdateEvent({ id: editingEventId, titulo: form.titulo, descricao: form.descricao || undefined, data: form.data, horario: form.horario || undefined, tipo: form.tipo, turma_id: form.turma_id || null });
        toast({ title: "Evento atualizado! ✏️" });
      } else {
        const dates = generateRecurringDates(form.data, form.recorrencia, form.recorrenciaAte);
        for (const date of dates) {
          await onCreateEvent({ titulo: form.titulo, descricao: form.descricao || undefined, data: date, horario: form.horario || undefined, tipo: form.tipo, turma_id: form.turma_id || undefined });
        }
        toast({ title: dates.length > 1 ? `${dates.length} eventos agendados! 🔁` : "Evento agendado! 📅" });
      }
      resetForm();
      setDialogOpen(false);
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleDuplicate = async (item: any) => {
    try {
      await onDuplicateEvent(item);
      setPopoverEvent(null);
      toast({ title: "Evento duplicado! 📋" });
    } catch (err: any) { toast({ title: "Erro", description: err.message, variant: "destructive" }); }
  };

  const handleDeleteWithChoice = (item: any) => {
    setPopoverEvent(null);
    // Find future events with same title, type, horario, and turma_id (likely from same recurrence)
    const futureIds = (agenda || [])
      .filter((e) =>
        e.id !== item.id &&
        e.titulo === item.titulo &&
        e.tipo === item.tipo &&
        (e.horario || "") === (item.horario || "") &&
        (e.turma_id || "") === (item.turma_id || "") &&
        e.data > item.data
      )
      .map((e) => e.id);

    if (futureIds.length > 0 && onDeleteMultipleEvents) {
      setDeleteChoice({ item, futureIds });
    } else {
      onDeleteEvent(item.id);
    }
  };

  // Day click handler (single click = select, triggers pre-fill)
  const handleDayClick = (dateStr: string) => {
    setSelectedDate(dateStr);
  };

  // Double click = create event
  const handleDayDoubleClick = (dateStr: string) => {
    openNewEvent(dateStr);
  };

  // ==================
  // CALENDAR GRID DAYS
  // ==================
  const calendarDays = useMemo(() => {
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevDays = new Date(year, month, 0).getDate();
    const days: { date: number; month: "prev" | "current" | "next"; full: string }[] = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = prevDays - i;
      const m = month === 0 ? 11 : month - 1;
      const y = month === 0 ? year - 1 : year;
      days.push({ date: d, month: "prev", full: `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}` });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      days.push({ date: d, month: "current", full: `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}` });
    }
    const remaining = 42 - days.length;
    for (let d = 1; d <= remaining; d++) {
      const m = month === 11 ? 0 : month + 1;
      const y = month === 11 ? year + 1 : year;
      days.push({ date: d, month: "next", full: `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}` });
    }
    return days;
  }, [year, month]);

  // Week days
  const weekDays = useMemo(() => {
    const start = startOfWeek(currentDate, { locale: ptBR });
    const end = endOfWeek(currentDate, { locale: ptBR });
    return eachDayOfInterval({ start, end }).map((d) => ({
      date: d,
      full: format(d, "yyyy-MM-dd"),
      label: format(d, "EEE dd", { locale: ptBR }),
    }));
  }, [currentDate]);

  // ==================
  // HEADER LABEL
  // ==================
  const headerLabel = useMemo(() => {
    if (view === "month" || view === "list") return `${MONTHS[month]} ${year}`;
    if (view === "week") {
      const s = weekDays[0];
      const e = weekDays[weekDays.length - 1];
      return `${format(s.date, "dd MMM", { locale: ptBR })} – ${format(e.date, "dd MMM yyyy", { locale: ptBR })}`;
    }
    return format(currentDate, "EEEE, dd 'de' MMMM yyyy", { locale: ptBR });
  }, [view, month, year, currentDate, weekDays]);

  const selectedEvents = selectedDate ? (eventsByDate[selectedDate] || []) : [];

  if (isLoading) return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} className="border-0 shadow-card"><CardContent className="p-4 space-y-2"><Skeleton className="h-4 w-3/4" /><Skeleton className="h-3 w-1/2" /></CardContent></Card>
        ))}
      </div>
    </div>
  );

  // ==================
  // EVENT CARD (reusable)
  // ==================
  const EventCard = ({ item, compact = false }: { item: any; compact?: boolean }) => (
    <Popover open={popoverEvent?.id === item.id} onOpenChange={(o) => setPopoverEvent(o ? item : null)}>
      <PopoverTrigger asChild>
        <Card className="border-0 shadow-card hover:shadow-card-hover transition-all duration-200 cursor-pointer group">
          <CardContent className={compact ? "p-3" : "p-3.5"}>
            <div className="flex items-start gap-3">
              <div className={`h-9 w-9 rounded-xl ${tipoColors[item.tipo] || "bg-primary"} flex items-center justify-center shrink-0 shadow-sm`}>
                <CalendarDays className="h-4 w-4 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-sm truncate">{item.titulo}</h4>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  {!compact && <span className="text-xs text-muted-foreground">{new Date(item.data + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}</span>}
                  {item.horario && <span className="text-xs text-muted-foreground flex items-center gap-0.5"><Clock className="h-3 w-3" />{item.horario}</span>}
                  <Badge variant="secondary" className="text-[10px] rounded-lg capitalize">{tipoLabels[item.tipo] || item.tipo}</Badge>
                </div>
                {item.turmas?.nome && <p className="text-xs text-muted-foreground mt-1">📚 {item.turmas.nome}</p>}
                {item.descricao && !compact && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{item.descricao}</p>}
              </div>
            </div>
          </CardContent>
        </Card>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0 rounded-2xl" align="start">
        <div className="p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div className={`h-10 w-10 rounded-xl ${tipoColors[item.tipo] || "bg-primary"} flex items-center justify-center shrink-0 shadow-sm`}>
              <CalendarDays className="h-5 w-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="font-bold">{item.titulo}</h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                {new Date(item.data + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}
                {item.horario && ` • ${item.horario}`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="secondary" className="text-xs rounded-lg capitalize">{tipoLabels[item.tipo] || item.tipo}</Badge>
            {item.turmas?.nome && <Badge variant="outline" className="text-xs rounded-lg">📚 {item.turmas.nome}</Badge>}
          </div>
          {item.descricao && (
            <div className="bg-muted/40 rounded-xl p-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Descrição</p>
              <p className="text-sm whitespace-pre-wrap">{item.descricao}</p>
            </div>
          )}
          <div className="flex items-center gap-1.5 border-t border-border/40 pt-3">
            <Button size="sm" variant="outline" className="rounded-xl gap-1.5 flex-1" onClick={() => openEditEvent(item)}>
              <Pencil className="h-3.5 w-3.5" />Editar
            </Button>
            <Button size="sm" variant="outline" className="rounded-xl gap-1.5 flex-1" onClick={() => handleDuplicate(item)}>
              <Copy className="h-3.5 w-3.5" />Duplicar
            </Button>
            <Button size="sm" variant="outline" className="rounded-xl gap-1.5 text-destructive hover:text-destructive" onClick={() => handleDeleteWithChoice(item)}>
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );

  return (
    <div className="space-y-4">
      {/* TOOLBAR: Search + Filters + View switcher */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar eventos..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-10 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20"
          />
          {searchQuery && <button onClick={() => setSearchQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>}
        </div>
        <div className="flex gap-2">
          <Select value={filterTipo} onValueChange={setFilterTipo}>
            <SelectTrigger className="h-10 w-[130px] rounded-xl text-xs">
              <Filter className="h-3.5 w-3.5 mr-1.5 shrink-0" /><SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos tipos</SelectItem>
              <SelectItem value="encontro">Encontro</SelectItem>
              <SelectItem value="reuniao">Reunião</SelectItem>
              <SelectItem value="celebracao">Celebração</SelectItem>
              <SelectItem value="outro">Outro</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterTurma} onValueChange={setFilterTurma}>
            <SelectTrigger className="h-10 w-[140px] rounded-xl text-xs">
              <SelectValue placeholder="Turma" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas turmas</SelectItem>
              {turmas?.map((t) => <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-0.5 bg-muted/40 rounded-xl p-1">
          {([
            { v: "month" as const, icon: LayoutGrid, label: "Mês" },
            { v: "week" as const, icon: CalendarIcon, label: "Semana" },
            { v: "day" as const, icon: Clock, label: "Dia" },
            { v: "list" as const, icon: List, label: "Lista" },
          ]).map(({ v, icon: Icon, label }) => (
            <Button key={v} size="sm" variant={view === v ? "default" : "ghost"} className={`rounded-lg h-8 px-2.5 text-xs gap-1 ${view === v ? "gradient-primary text-white shadow-sm" : ""}`} onClick={() => setView(v)}>
              <Icon className="h-3.5 w-3.5" /><span className="hidden sm:inline">{label}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* HEADER: navigation + counter */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-bold capitalize">{headerLabel}</h2>
          <Badge variant="outline" className="rounded-lg text-xs">{monthlyCount} evento{monthlyCount !== 1 ? "s" : ""}</Badge>
          <Button size="sm" variant="outline" className="h-8 rounded-lg text-xs" onClick={goToday}>Hoje</Button>
        </div>
        <div className="flex items-center gap-1">
          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg" onClick={() => navigate(-1)}><ChevronLeft className="h-4 w-4" /></Button>
          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg" onClick={() => navigate(1)}><ChevronRight className="h-4 w-4" /></Button>
          <Button size="sm" className="ml-2 gap-1.5 rounded-xl gradient-primary text-white" onClick={() => openNewEvent(selectedDate || undefined)}><Plus className="h-3.5 w-3.5" />Novo</Button>
        </div>
      </div>

      {/* ==================== MONTH VIEW ==================== */}
      {view === "month" && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5">
          <Card className="border-0 shadow-card overflow-hidden">
            <CardContent className="p-0">
              <div className="grid grid-cols-7 border-b border-border/40">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="py-2.5 text-center text-xs font-semibold text-muted-foreground uppercase tracking-wider">{day}</div>
                ))}
              </div>
               <div className="grid grid-cols-7">
                <TooltipProvider delayDuration={200}>
                {calendarDays.map((day, i) => {
                  const events = eventsByDate[day.full] || [];
                  const liturgico = liturgicoByDate[day.full];
                  const isToday = day.full === today;
                  const isSelected = day.full === selectedDate;
                  const isCurrentMonth = day.month === "current";
                  const corInfo = liturgico ? COR_LITURGICA[liturgico.cor] : null;

                  const cell = (
                    <button
                      key={i}
                      onClick={() => handleDayClick(day.full)}
                      onDoubleClick={() => handleDayDoubleClick(day.full)}
                      className={`relative min-h-[72px] p-1.5 border-b border-r border-border/20 text-left transition-colors ${isCurrentMonth ? "bg-card" : "bg-muted/30"} ${isSelected ? "ring-2 ring-primary ring-inset bg-primary/5" : "hover:bg-muted/40"}`}
                    >
                      <div className="flex items-center gap-1">
                        <span className={`inline-flex items-center justify-center h-7 w-7 rounded-full text-xs font-semibold ${isToday ? "gradient-primary text-white shadow-sm" : ""} ${!isToday && isCurrentMonth ? "text-foreground" : ""} ${!isToday && !isCurrentMonth ? "text-muted-foreground/40" : ""}`}>{day.date}</span>
                        {liturgico && corInfo && (
                          <Church className={`h-3 w-3 shrink-0 ${corInfo.text}`} />
                        )}
                      </div>
                      {liturgico && corInfo && isCurrentMonth && (
                        <div className={`mt-0.5 text-[9px] leading-tight px-1 py-0.5 rounded ${corInfo.bg} ${corInfo.text} font-medium truncate`}>
                          {liturgico.nome.length > 18 ? liturgico.nome.slice(0, 16) + "…" : liturgico.nome}
                        </div>
                      )}
                      {events.length > 0 && (
                        <div className="mt-0.5 space-y-0.5">
                          {events.slice(0, liturgico ? 1 : 2).map((ev, j) => (
                            <div key={j} className={`text-[10px] leading-tight px-1.5 py-0.5 rounded-md text-white truncate ${tipoColors[ev.tipo] || "bg-primary"}`}>{ev.titulo}</div>
                          ))}
                          {events.length > (liturgico ? 1 : 2) && <p className="text-[10px] text-muted-foreground pl-1">+{events.length - (liturgico ? 1 : 2)} mais</p>}
                        </div>
                      )}
                    </button>
                  );

                  if (liturgico) {
                    return (
                      <Tooltip key={i}>
                        <TooltipTrigger asChild>{cell}</TooltipTrigger>
                        <TooltipContent side="top" className="max-w-[220px] text-center">
                          <p className="font-semibold text-xs">{liturgico.nome}</p>
                          {liturgico.descricao && <p className="text-[11px] text-muted-foreground mt-0.5">{liturgico.descricao}</p>}
                          <div className="flex items-center justify-center gap-1 mt-1">
                            <div className={`h-2 w-2 rounded-full`} style={{ backgroundColor: corInfo?.hex }} />
                            <span className="text-[10px] text-muted-foreground">Cor litúrgica: {corInfo?.label}</span>
                          </div>
                        </TooltipContent>
                      </Tooltip>
                    );
                  }

                  return cell;
                })}
                </TooltipProvider>
              </div>
            </CardContent>
          </Card>

          {/* Sidebar */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm">
              {selectedDate
                ? new Date(selectedDate + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" })
                : "Clique em um dia"}
            </h3>
            {/* Liturgical event card for selected day */}
            {selectedDate && liturgicoByDate[selectedDate] && (() => {
              const lit = liturgicoByDate[selectedDate];
              const cor = COR_LITURGICA[lit.cor];
              return (
                <Card className={`border-0 shadow-card overflow-hidden`}>
                  <div className={`h-1.5 ${cor.bg}`} style={{ backgroundColor: cor.hex }} />
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`h-9 w-9 rounded-xl ${cor.bg} flex items-center justify-center shrink-0`}>
                        <Church className={`h-4 w-4 ${cor.text}`} />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-sm">{lit.nome}</p>
                        {lit.descricao && <p className="text-xs text-muted-foreground mt-0.5">{lit.descricao}</p>}
                        <div className="flex items-center gap-1.5 mt-1.5">
                          <Badge variant="outline" className="text-[10px] rounded-lg capitalize gap-1">
                            <div className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: cor.hex }} />
                            {cor.label}
                          </Badge>
                          <Badge variant="secondary" className="text-[10px] rounded-lg capitalize">{lit.tipo}</Badge>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })()}

            {selectedDate && selectedEvents.length > 0 ? (
              <div className="space-y-2">
                {selectedEvents.map((item: any) => <EventCard key={item.id} item={item} compact />)}
              </div>
            ) : selectedDate ? (
              <Card className="border-0 shadow-card">
                <CardContent className="p-6 text-center">
                  {!liturgicoByDate[selectedDate] && <p className="text-sm text-muted-foreground">Nenhum evento neste dia</p>}
                  <Button size="sm" variant="outline" className="mt-3 rounded-xl gap-1.5" onClick={() => openNewEvent(selectedDate)}>
                    <Plus className="h-3.5 w-3.5" />Agendar evento
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <Card className="border-0 shadow-card">
                <CardContent className="p-6 text-center">
                  <CalendarDays className="h-8 w-8 text-muted-foreground/40 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">Clique em um dia para ver eventos</p>
                  <p className="text-xs text-muted-foreground mt-1">Duplo-clique para criar novo</p>
                </CardContent>
              </Card>
            )}

            <div className="flex flex-wrap gap-3 px-1">
              {Object.entries(tipoColors).map(([tipo, color]) => (
                <div key={tipo} className="flex items-center gap-1.5">
                  <div className={`h-2.5 w-2.5 rounded-full ${color}`} />
                  <span className="text-[11px] text-muted-foreground capitalize">{tipoLabels[tipo]}</span>
                </div>
              ))}
              <div className="flex items-center gap-1.5">
                <Church className="h-3 w-3 text-primary" />
                <span className="text-[11px] text-muted-foreground">Litúrgico</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== WEEK VIEW ==================== */}
      {view === "week" && (
        <Card className="border-0 shadow-card overflow-hidden">
          <CardContent className="p-0">
            <div className="grid grid-cols-7 divide-x divide-border/20">
              {weekDays.map((wd) => {
                const events = eventsByDate[wd.full] || [];
                const isToday = wd.full === today;
                return (
                  <div
                    key={wd.full}
                    className={`min-h-[200px] p-2 cursor-pointer transition-colors hover:bg-muted/30 ${isToday ? "bg-primary/5" : ""}`}
                    onClick={() => handleDayClick(wd.full)}
                    onDoubleClick={() => handleDayDoubleClick(wd.full)}
                  >
                    <div className="text-center mb-2">
                      <p className="text-[10px] font-semibold text-muted-foreground uppercase">{format(wd.date, "EEE", { locale: ptBR })}</p>
                      <p className={`text-lg font-bold ${isToday ? "text-primary" : ""}`}>{format(wd.date, "dd")}</p>
                    </div>
                    <div className="space-y-1">
                      {events.map((ev) => (
                        <div key={ev.id} onClick={(e) => { e.stopPropagation(); setPopoverEvent(popoverEvent?.id === ev.id ? null : ev); }} className={`text-[10px] leading-tight px-1.5 py-1 rounded-md text-white truncate cursor-pointer hover:opacity-80 ${tipoColors[ev.tipo] || "bg-primary"}`}>
                          {ev.horario && <span className="opacity-70">{ev.horario} </span>}{ev.titulo}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* ==================== DAY VIEW ==================== */}
      {view === "day" && (
        <div className="space-y-3">
          {(() => {
            const dateStr = format(currentDate, "yyyy-MM-dd");
            const events = eventsByDate[dateStr] || [];
            return events.length > 0 ? (
              events.map((item) => <EventCard key={item.id} item={item} />)
            ) : (
              <Card className="border-0 shadow-card">
                <CardContent className="p-12 text-center">
                  <CalendarDays className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                  <h3 className="font-bold mb-1">Sem eventos hoje</h3>
                  <p className="text-sm text-muted-foreground">Nenhum evento agendado para este dia.</p>
                  <Button size="sm" variant="outline" className="mt-4 rounded-xl gap-1.5" onClick={() => openNewEvent(dateStr)}>
                    <Plus className="h-3.5 w-3.5" />Criar evento
                  </Button>
                </CardContent>
              </Card>
            );
          })()}
        </div>
      )}

      {/* ==================== LIST VIEW ==================== */}
      {view === "list" && (
        <div className="space-y-2">
          {filteredAgenda
            .filter((e) => {
              const d = new Date(e.data + "T12:00:00");
              return d.getFullYear() === year && d.getMonth() === month;
            })
            .sort((a, b) => a.data.localeCompare(b.data) || (a.horario || "").localeCompare(b.horario || ""))
            .length > 0 ? (
            filteredAgenda
              .filter((e) => {
                const d = new Date(e.data + "T12:00:00");
                return d.getFullYear() === year && d.getMonth() === month;
              })
              .sort((a, b) => a.data.localeCompare(b.data) || (a.horario || "").localeCompare(b.horario || ""))
              .map((item) => <EventCard key={item.id} item={item} />)
          ) : (
            <Card className="border-0 shadow-card">
              <CardContent className="p-12 text-center">
                <CalendarDays className="h-10 w-10 text-muted-foreground/40 mx-auto mb-3" />
                <h3 className="font-bold mb-1">Nenhum evento</h3>
                <p className="text-sm text-muted-foreground">Sem eventos para este período.</p>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Popover for week view event clicks */}
      {popoverEvent && view === "week" && (
        <Dialog open={!!popoverEvent} onOpenChange={(o) => !o && setPopoverEvent(null)}>
          <DialogContent className="rounded-2xl max-w-sm">
            <DialogHeader><DialogTitle>{popoverEvent.titulo}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {new Date(popoverEvent.data + "T12:00:00").toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })}
                {popoverEvent.horario && ` • ${popoverEvent.horario}`}
              </p>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="text-xs rounded-lg capitalize">{tipoLabels[popoverEvent.tipo] || popoverEvent.tipo}</Badge>
                {popoverEvent.turmas?.nome && <Badge variant="outline" className="text-xs rounded-lg">📚 {popoverEvent.turmas.nome}</Badge>}
              </div>
              {popoverEvent.descricao && <div className="bg-muted/40 rounded-xl p-3"><p className="text-sm">{popoverEvent.descricao}</p></div>}
              <div className="flex items-center gap-1.5 pt-2">
                <Button size="sm" variant="outline" className="rounded-xl gap-1.5 flex-1" onClick={() => openEditEvent(popoverEvent)}><Pencil className="h-3.5 w-3.5" />Editar</Button>
                <Button size="sm" variant="outline" className="rounded-xl gap-1.5 flex-1" onClick={() => handleDuplicate(popoverEvent)}><Copy className="h-3.5 w-3.5" />Duplicar</Button>
                <Button size="sm" variant="outline" className="rounded-xl gap-1.5 text-destructive hover:text-destructive" onClick={() => handleDeleteWithChoice(popoverEvent)}><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* ==================== EVENT FORM DIALOG ==================== */}
      <Dialog open={dialogOpen} onOpenChange={(o) => { if (!o) resetForm(); setDialogOpen(o); }}>
        <DialogContent className="rounded-2xl">
          <DialogHeader><DialogTitle>{editingEventId ? "Editar evento" : "Agendar evento"}</DialogTitle></DialogHeader>
          <div className="space-y-4 mt-2">
            <div><Label>Título *</Label><Input className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" placeholder="Ex: Encontro de catequese" value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} /></div>
            <div><Label>Descrição</Label><Textarea className="mt-1.5 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20 min-h-[60px]" placeholder="Detalhes do evento..." value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><Label>Data *</Label><Input type="date" className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} /></div>
              <div><Label>Horário</Label><Input type="time" className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" value={form.horario} onChange={(e) => setForm({ ...form, horario: e.target.value })} /></div>
            </div>
            <div><Label>Tipo</Label><Select value={form.tipo} onValueChange={(v) => setForm({ ...form, tipo: v })}><SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="encontro">Encontro</SelectItem><SelectItem value="reuniao">Reunião</SelectItem><SelectItem value="celebracao">Celebração</SelectItem><SelectItem value="outro">Outro</SelectItem></SelectContent></Select></div>
            <div><Label>Turma (opcional)</Label><Select value={form.turma_id} onValueChange={(v) => setForm({ ...form, turma_id: v })}><SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger><SelectContent><SelectItem value="none">Nenhuma</SelectItem>{turmas?.map((t) => <SelectItem key={t.id} value={t.id}>{t.nome}</SelectItem>)}</SelectContent></Select></div>
            {!editingEventId && (
              <>
                <div><Label>Recorrência</Label><Select value={form.recorrencia} onValueChange={(v) => setForm({ ...form, recorrencia: v })}><SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="nenhuma">Evento único</SelectItem><SelectItem value="semanal">Semanal</SelectItem><SelectItem value="quinzenal">Quinzenal</SelectItem><SelectItem value="mensal">Mensal</SelectItem></SelectContent></Select></div>
                {form.recorrencia !== "nenhuma" && (
                  <div><Label>Repetir até *</Label><Input type="date" className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20" value={form.recorrenciaAte} onChange={(e) => setForm({ ...form, recorrenciaAte: e.target.value })} min={form.data} /></div>
                )}
              </>
            )}
            <Button className="w-full h-11 rounded-xl gradient-primary text-white" onClick={handleSubmit} disabled={createPending || updatePending}>
              {(createPending || updatePending) && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}{editingEventId ? "Salvar alterações" : "Agendar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* ==================== DELETE CHOICE DIALOG ==================== */}
      <AlertDialog open={!!deleteChoice} onOpenChange={(o) => !o && setDeleteChoice(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir evento recorrente</AlertDialogTitle>
            <AlertDialogDescription>
              Este evento possui <strong>{deleteChoice?.futureIds.length}</strong> ocorrência{(deleteChoice?.futureIds.length || 0) > 1 ? "s" : ""} futura{(deleteChoice?.futureIds.length || 0) > 1 ? "s" : ""} com o mesmo título. O que deseja fazer?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
            <AlertDialogCancel className="rounded-xl">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteChoice) {
                  onDeleteEvent(deleteChoice.item.id);
                  setDeleteChoice(null);
                }
              }}
            >
              Excluir só este
            </AlertDialogAction>
            <AlertDialogAction
              className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteChoice && onDeleteMultipleEvents) {
                  const allIds = [deleteChoice.item.id, ...deleteChoice.futureIds];
                  onDeleteMultipleEvents(allIds);
                  setDeleteChoice(null);
                  toast({ title: `${allIds.length} eventos excluídos! 🗑️` });
                }
              }}
            >
              Excluir este e os próximos ({(deleteChoice?.futureIds.length || 0) + 1})
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
