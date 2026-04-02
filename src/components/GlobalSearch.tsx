import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Users, BookOpen, CalendarDays, StickyNote, ClipboardList, Loader2 } from "lucide-react";
import { useTurmas, useAllCatequizandos } from "@/hooks/useTurmas";
import { useEncontros } from "@/hooks/useEncontros";
import { useAnotacoes, useAgenda } from "@/hooks/useOrganizacao";

interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  type: "catequizando" | "turma" | "encontro" | "anotacao" | "agenda";
  href: string;
}

const typeConfig = {
  catequizando: { label: "Catequizando", icon: Users, gradient: "from-primary to-primary/70" },
  turma: { label: "Turma", icon: Users, gradient: "from-accent to-accent/70" },
  encontro: { label: "Encontro", icon: BookOpen, gradient: "from-secondary to-secondary/70" },
  anotacao: { label: "Anotação", icon: StickyNote, gradient: "from-success to-success/70" },
  agenda: { label: "Agenda", icon: CalendarDays, gradient: "from-primary/80 to-accent/80" },
};

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const { data: turmas } = useTurmas();
  const { data: catequizandos } = useAllCatequizandos();
  const { data: encontros } = useEncontros();
  const { data: anotacoes } = useAnotacoes();
  const { data: agenda } = useAgenda();

  // Keyboard shortcut (Ctrl/Cmd + K)
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const results = useMemo(() => {
    if (!query.trim() || query.length < 2) return [];
    const q = query.toLowerCase();
    const items: SearchResult[] = [];

    // Catequizandos
    catequizandos?.forEach((c: any) => {
      if (c.nome.toLowerCase().includes(q) || c.nome_responsavel?.toLowerCase().includes(q)) {
        items.push({
          id: `cat-${c.id}`,
          title: c.nome,
          subtitle: c.turmas?.nome ? `Turma: ${c.turmas.nome}` : undefined,
          type: "catequizando",
          href: `/turmas/${c.turma_id}`,
        });
      }
    });

    // Turmas
    turmas?.forEach((t) => {
      if (t.nome.toLowerCase().includes(q) || t.tipo_catequese.toLowerCase().includes(q)) {
        items.push({
          id: `turma-${t.id}`,
          title: t.nome,
          subtitle: t.tipo_catequese,
          type: "turma",
          href: `/turmas/${t.id}`,
        });
      }
    });

    // Encontros (roteiros)
    encontros?.forEach((e) => {
      if (e.titulo.toLowerCase().includes(q) || e.tema?.toLowerCase().includes(q)) {
        items.push({
          id: `enc-${e.id}`,
          title: e.titulo,
          subtitle: e.tema || undefined,
          type: "encontro",
          href: "/encontros",
        });
      }
    });

    // Anotações
    anotacoes?.forEach((a) => {
      if (a.conteudo.toLowerCase().includes(q)) {
        items.push({
          id: `nota-${a.id}`,
          title: a.conteudo.substring(0, 60) + (a.conteudo.length > 60 ? "…" : ""),
          type: "anotacao",
          href: "/organizacao",
        });
      }
    });

    // Agenda
    (agenda as any[])?.forEach((a) => {
      if (a.titulo.toLowerCase().includes(q)) {
        items.push({
          id: `agenda-${a.id}`,
          title: a.titulo,
          subtitle: a.data ? new Date(a.data).toLocaleDateString("pt-BR") : undefined,
          type: "agenda",
          href: "/organizacao",
        });
      }
    });

    return items.slice(0, 15);
  }, [query, catequizandos, turmas, encontros, anotacoes, agenda]);

  const handleSelect = (result: SearchResult) => {
    setOpen(false);
    setQuery("");
    navigate(result.href);
  };

  // Group results by type
  const grouped = useMemo(() => {
    const map: Record<string, SearchResult[]> = {};
    results.forEach((r) => {
      if (!map[r.type]) map[r.type] = [];
      map[r.type].push(r);
    });
    return map;
  }, [results]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 md:gap-2 h-8 md:h-10 px-2.5 md:px-3 rounded-lg md:rounded-xl bg-muted/50 hover:bg-muted border border-border/40 transition-colors text-muted-foreground text-xs md:text-sm w-full max-w-[140px] md:max-w-none md:w-48 lg:w-64"
      >
        <Search className="h-3.5 w-3.5 md:h-4 md:w-4 shrink-0" />
        <span className="flex-1 text-left truncate">Buscar...</span>
        <kbd className="hidden md:inline-flex h-5 items-center gap-0.5 rounded-md border border-border/60 bg-card px-1.5 text-[10px] font-medium text-muted-foreground">
          ⌘K
        </kbd>
      </button>

      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) setQuery(""); }}>
        <DialogContent className="sm:max-w-lg p-0 rounded-2xl overflow-hidden gap-0">
          <div className="flex items-center gap-3 px-4 border-b border-border/40">
            <Search className="h-4 w-4 text-muted-foreground shrink-0" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar catequizandos, turmas, encontros, anotações..."
              className="flex-1 h-12 bg-transparent text-sm outline-none placeholder:text-muted-foreground/60"
              autoFocus
            />
            {query && (
              <button onClick={() => setQuery("")} className="text-xs text-muted-foreground hover:text-foreground">
                Limpar
              </button>
            )}
          </div>

          <div className="max-h-[360px] overflow-y-auto p-2">
            {query.length < 2 ? (
              <div className="py-10 text-center">
                <Search className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Digite pelo menos 2 caracteres para buscar</p>
              </div>
            ) : results.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-muted-foreground">Nenhum resultado para "{query}"</p>
              </div>
            ) : (
              Object.entries(grouped).map(([type, items]) => {
                const config = typeConfig[type as keyof typeof typeConfig];
                return (
                  <div key={type} className="mb-2">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground px-2 py-1.5">
                      {config.label}s
                    </p>
                    {items.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item)}
                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-muted/60 transition-colors text-left group"
                      >
                        <div className={`h-8 w-8 rounded-xl bg-gradient-to-br ${config.gradient} flex items-center justify-center shrink-0`}>
                          <config.icon className="h-3.5 w-3.5 text-white" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium truncate">{item.title}</p>
                          {item.subtitle && <p className="text-[11px] text-muted-foreground truncate">{item.subtitle}</p>}
                        </div>
                        <Badge variant="secondary" className="text-[9px] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity">
                          Ir →
                        </Badge>
                      </button>
                    ))}
                  </div>
                );
              })
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
