import { useState, useMemo, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent,
} from "@/components/ui/dialog";
import {
  BookOpen, Search, Heart, Download, ExternalLink, Filter, Loader2,
  Sparkles, X, Star, Tag, FileText, Baby, Church, Clock,
  ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize2, Minimize2,
  FolderPlus, Plus, Trash2, Layers,
} from "lucide-react";
import { useMateriais, useFavoritos, useToggleFavorito } from "@/hooks/useMateriais";
import { useColecoes, useCriarColecao, useExcluirColecao, useColecaoMateriais } from "@/hooks/useColecoes";
import { PageHeader } from "@/components/PageHeader";
import { useToast } from "@/hooks/use-toast";
import { useDebounce } from "@/hooks/useDebounce";
import { MaterialCardSkeleton } from "@/components/MaterialSkeleton";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/esm/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

const FILTERS_STORAGE_KEY = "materiais-filters";

const categories = [
  { label: "Todos", value: "Todos", icon: "📚" },
  { label: "Encontros", value: "Encontros", icon: "🤝" },
  { label: "Atividades", value: "Atividades", icon: "✏️" },
  { label: "Dinâmicas", value: "Dinâmicas", icon: "🎯" },
  { label: "Jogos", value: "Jogos", icon: "🎲" },
  { label: "Orações", value: "Orações", icon: "🙏" },
  { label: "Cat. Infantil", value: "Catequese Infantil", icon: "👶" },
  { label: "1ª Eucaristia", value: "Primeira Eucaristia", icon: "🍞" },
  { label: "Crisma", value: "Crisma", icon: "🕊️" },
  { label: "Sacramentos", value: "Sacramentos", icon: "⛪" },
  { label: "Litúrgicos", value: "Tempos Litúrgicos", icon: "🕯️" },
];

const faixasEtarias = [
  { label: "Todas as idades", value: "todas" },
  { label: "5 a 7 anos", value: "5-7" },
  { label: "8 a 10 anos", value: "8-10" },
  { label: "11 a 14 anos", value: "11-14" },
  { label: "15+ anos", value: "15+" },
  { label: "Adultos", value: "adultos" },
];

const temposLiturgicos = [
  { label: "Todos", value: "todos" },
  { label: "Advento", value: "advento" },
  { label: "Natal", value: "natal" },
  { label: "Quaresma", value: "quaresma" },
  { label: "Páscoa", value: "pascoa" },
  { label: "Pentecostes", value: "pentecostes" },
  { label: "Tempo Comum", value: "comum" },
];

const categoryColorMap: Record<string, string> = {
  "Encontros": "from-primary/20 to-primary/5",
  "Atividades": "from-secondary/20 to-secondary/5",
  "Dinâmicas": "from-accent/20 to-accent/5",
  "Jogos": "from-destructive/15 to-destructive/5",
  "Orações": "from-primary/15 to-primary/5",
  "Catequese Infantil": "from-secondary/25 to-secondary/5",
  "Primeira Eucaristia": "from-secondary/20 to-secondary/5",
  "Crisma": "from-accent/15 to-accent/5",
  "Sacramentos": "from-primary/10 to-primary/5",
  "Tempos Litúrgicos": "from-accent/20 to-accent/5",
};

function isNewMaterial(createdAt: string | undefined): boolean {
  if (!createdAt) return false;
  const created = new Date(createdAt);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  return created > sevenDaysAgo;
}

function PdfViewerDialog({ open, onOpenChange, pdfUrl, title }: { open: boolean; onOpenChange: (open: boolean) => void; pdfUrl: string; title: string }) {
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [scrollMode, setScrollMode] = useState(false);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setPageNumber(1);
  };

  const goToPrev = () => setPageNumber((p) => Math.max(1, p - 1));
  const goToNext = () => setPageNumber((p) => Math.min(numPages, p + 1));
  const zoomIn = () => setScale((s) => Math.min(3, s + 0.25));
  const zoomOut = () => setScale((s) => Math.max(0.5, s - 0.25));

  // Keyboard shortcuts
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); goToPrev(); }
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); goToNext(); }
      if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomIn(); }
      if (e.key === "-") { e.preventDefault(); zoomOut(); }
      if (e.key === "f") { e.preventDefault(); setIsFullscreen((f) => !f); }
      if (e.key === "Escape") { e.preventDefault(); onOpenChange(false); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, numPages, pageNumber]);

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) { setPageNumber(1); setScale(1.0); setScrollMode(false); } onOpenChange(o); }}>
      <DialogContent className={`rounded-2xl p-0 overflow-hidden flex flex-col border-0 ${isFullscreen ? "max-w-[100vw] w-[100vw] h-[100vh] rounded-none" : "max-w-4xl w-[95vw] h-[90vh]"}`}>
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/40 bg-card shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <FileText className="h-4 w-4 text-primary shrink-0" />
            <h3 className="text-sm font-bold truncate">{title}</h3>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant={scrollMode ? "default" : "ghost"}
              size="icon"
              className={`h-8 w-8 rounded-lg ${scrollMode ? "gradient-primary text-white" : ""}`}
              onClick={() => setScrollMode(!scrollMode)}
              title="Modo leitura contínua"
            >
              <Layers className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => handleDownloadFile(pdfUrl, `${title}.pdf`)}>
              <Download className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={() => setIsFullscreen(!isFullscreen)}>
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        {/* PDF content */}
        <div className="flex-1 min-h-0 overflow-auto bg-muted/30 flex justify-center py-4">
          <Document
            file={pdfUrl}
            onLoadSuccess={onDocumentLoadSuccess}
            loading={
              <div className="flex flex-col items-center justify-center py-20 gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
                <p className="text-sm text-muted-foreground">Carregando PDF...</p>
              </div>
            }
            error={
              <div className="flex flex-col items-center justify-center py-20 gap-3 text-center">
                <FileText className="h-10 w-10 text-muted-foreground/40" />
                <p className="text-sm text-muted-foreground">Não foi possível carregar o PDF.</p>
                <Button variant="outline" size="sm" className="rounded-lg mt-2" onClick={() => window.open(pdfUrl, "_blank")}>
                  Abrir em nova aba
                </Button>
              </div>
            }
          >
            {scrollMode ? (
              <div className="space-y-4">
                {Array.from({ length: numPages }, (_, i) => (
                  <Page
                    key={i + 1}
                    pageNumber={i + 1}
                    scale={scale}
                    className="shadow-lg rounded-lg overflow-hidden"
                    renderTextLayer={true}
                    renderAnnotationLayer={true}
                  />
                ))}
              </div>
            ) : (
              <Page
                pageNumber={pageNumber}
                scale={scale}
                className="shadow-lg rounded-lg overflow-hidden"
                renderTextLayer={true}
                renderAnnotationLayer={true}
              />
            )}
          </Document>
        </div>

        {/* Bottom bar - navigation & zoom */}
        {numPages > 0 && (
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-border/40 bg-card shrink-0">
            {/* Page nav */}
            <div className="flex items-center gap-2">
              {!scrollMode && (
                <>
                  <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" onClick={goToPrev} disabled={pageNumber <= 1}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-xs font-semibold text-muted-foreground min-w-[80px] text-center">
                    {pageNumber} de {numPages}
                  </span>
                  <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" onClick={goToNext} disabled={pageNumber >= numPages}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </>
              )}
              {scrollMode && (
                <span className="text-xs text-muted-foreground">{numPages} páginas • Modo leitura contínua</span>
              )}
            </div>

            {/* Zoom */}
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" onClick={zoomOut} disabled={scale <= 0.5}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-xs font-semibold text-muted-foreground min-w-[40px] text-center">
                {Math.round(scale * 100)}%
              </span>
              <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" onClick={zoomIn} disabled={scale >= 3}>
                <ZoomIn className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function handleDownloadFile(url: string, fileName: string) {
  fetch(url)
    .then((res) => res.blob())
    .then((blob) => {
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    })
    .catch((err) => console.error("Download error:", err));
}

function MaterialCard({ material, isFavorite, onToggleFavorite, onOpenPdf }: { material: any; isFavorite: boolean; onToggleFavorite: () => void; onOpenPdf: () => void }) {
  const navigate = useNavigate();
  const [animateFav, setAnimateFav] = useState(false);
  const isNew = isNewMaterial(material.created_at);
  const gradientBg = categoryColorMap[material.categoria] || "from-muted to-muted/60";

  const handleFav = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAnimateFav(true);
    setTimeout(() => setAnimateFav(false), 600);
    onToggleFavorite();
  };

  return (
    <Card className="border-0 shadow-card overflow-hidden hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 group relative flex flex-col card-shine">
      {/* Cover */}
      <div
        className={`aspect-[3/4] bg-gradient-to-br ${gradientBg} flex items-center justify-center relative overflow-hidden cursor-pointer`}
        onClick={() => navigate(`/materiais/${material.id}`)}
      >
        {material.capa_url ? (
          <img src={material.capa_url} alt={material.titulo} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted-foreground/50">
            <FileText className="h-10 w-10" />
            <span className="text-[10px] font-medium uppercase tracking-wider">PDF</span>
          </div>
        )}

        {/* "Novo" badge */}
        {isNew && (
          <div className="absolute bottom-2.5 left-2.5">
            <Badge className="bg-success text-success-foreground border-0 text-[10px] rounded-lg px-2 py-0.5 animate-fade-in gap-1">
              <Sparkles className="h-3 w-3" /> Novo
            </Badge>
          </div>
        )}

        {/* Favorite button */}
        <button
          onClick={handleFav}
          className={`absolute top-2.5 right-2.5 h-8 w-8 rounded-full flex items-center justify-center transition-all duration-200 ${
            isFavorite
              ? "bg-destructive/90 text-white shadow-md"
              : "bg-black/30 backdrop-blur-sm text-white/80 hover:bg-black/50 hover:text-white"
          } ${animateFav ? "scale-125" : ""}`}
        >
          <Heart className={`h-3.5 w-3.5 transition-transform ${isFavorite ? "fill-current" : ""} ${animateFav ? "scale-110" : ""}`} />
        </button>

        {/* Category badge */}
        <div className="absolute top-2.5 left-2.5">
          <Badge className="bg-black/40 backdrop-blur-sm text-white border-0 text-[10px] rounded-lg px-2 py-0.5">
            {material.categoria}
          </Badge>
        </div>
      </div>

      {/* Info */}
      <CardContent className="p-3.5 flex flex-col flex-1">
        <h3 className="text-sm font-bold line-clamp-2 leading-snug">{material.titulo}</h3>
        {material.descricao && (
          <p className="text-[11px] text-muted-foreground mt-1 line-clamp-2">{material.descricao}</p>
        )}
        <div className="flex flex-wrap gap-1 mt-2">
          {material.faixa_etaria && (
            <Badge variant="outline" className="text-[10px] rounded-lg border-border/50 text-muted-foreground">
              {material.faixa_etaria}
            </Badge>
          )}
          {material.tempo_liturgico && (
            <Badge variant="outline" className="text-[10px] rounded-lg border-border/50 text-muted-foreground">
              {material.tempo_liturgico}
            </Badge>
          )}
          {material.tags?.length > 0 && material.tags.slice(0, 2).map((tag: string) => (
            <Badge key={tag} className="text-[10px] rounded-lg bg-primary/10 text-primary border-0">
              {tag}
            </Badge>
          ))}
        </div>

        {/* Action buttons */}
        {material.arquivo_url && (
          <div className="flex gap-2 mt-3 pt-2 border-t border-border/40">
            <Button
              size="sm"
              className="flex-1 h-8 text-[11px] gap-1 rounded-lg gradient-primary text-white"
              onClick={(e) => { e.stopPropagation(); navigate(`/materiais/${material.id}`); }}
            >
              <BookOpen className="h-3 w-3" /> Abrir
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="flex-1 h-8 text-[11px] gap-1 rounded-lg border-accent/40 text-accent hover:bg-accent/10"
              onClick={(e) => {
                e.stopPropagation();
                handleDownloadFile(material.arquivo_url, `${material.titulo}.pdf`);
              }}
            >
              <Download className="h-3 w-3" /> Baixar
            </Button>
          </div>
        )}

      </CardContent>
    </Card>
  );
}

function MaterialListItem({ material, isFavorite, onToggleFavorite }: { material: any; isFavorite: boolean; onToggleFavorite: () => void }) {
  const navigate = useNavigate();
  const isNew = isNewMaterial(material.created_at);

  return (
    <Card className="border-0 shadow-card hover:shadow-card-hover transition-all duration-300 group cursor-pointer card-shine" onClick={() => navigate(`/materiais/${material.id}`)}>
      <CardContent className="p-4 flex gap-4">
        <div className="h-24 w-[72px] bg-gradient-to-br from-muted to-muted/60 rounded-xl flex items-center justify-center shrink-0 overflow-hidden relative">
          {material.capa_url ? (
            <img src={material.capa_url} alt={material.titulo} className="w-full h-full object-cover" />
          ) : (
            <FileText className="h-6 w-6 text-muted-foreground/40" />
          )}
          {isNew && (
            <div className="absolute top-1 right-1">
              <span className="block h-2.5 w-2.5 rounded-full bg-success ring-2 ring-card" />
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm line-clamp-1">{material.titulo}</h3>
              {isNew && <Badge className="bg-success/15 text-success border-0 text-[9px] rounded-lg">Novo</Badge>}
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onToggleFavorite(); }}
              className={`shrink-0 p-1.5 rounded-lg transition-colors ${
                isFavorite ? "text-destructive" : "text-muted-foreground hover:text-destructive"
              }`}
            >
              <Heart className={`h-4 w-4 ${isFavorite ? "fill-current" : ""}`} />
            </button>
          </div>
          {material.descricao && <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{material.descricao}</p>}
          <div className="flex flex-wrap gap-1 mt-2">
            <Badge variant="secondary" className="text-[10px] rounded-lg">{material.categoria}</Badge>
            {material.faixa_etaria && <Badge variant="outline" className="text-[10px] rounded-lg">{material.faixa_etaria}</Badge>}
            {material.tempo_liturgico && <Badge variant="outline" className="text-[10px] rounded-lg">{material.tempo_liturgico}</Badge>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function loadSavedFilters() {
  try {
    const saved = localStorage.getItem(FILTERS_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {}
  return null;
}

function saveFilters(filters: Record<string, string>) {
  try {
    localStorage.setItem(FILTERS_STORAGE_KEY, JSON.stringify(filters));
  } catch {}
}

export default function Materiais() {
  const saved = loadSavedFilters();
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(saved?.category || "Todos");
  const [faixaEtaria, setFaixaEtaria] = useState(saved?.faixaEtaria || "");
  const [tempoLiturgico, setTempoLiturgico] = useState(saved?.tempoLiturgico || "");
  const [activeTab, setActiveTab] = useState("biblioteca");
  const [showFilters, setShowFilters] = useState(false);
  const [pdfViewer, setPdfViewer] = useState<{ url: string; title: string } | null>(null);
  const [novaColecaoNome, setNovaColecaoNome] = useState("");
  const [showNovaColecao, setShowNovaColecao] = useState(false);
  const [selectedColecao, setSelectedColecao] = useState<string | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  const debouncedSearch = useDebounce(searchTerm, 350);

  // Persist filters
  useEffect(() => {
    saveFilters({ category: selectedCategory, faixaEtaria, tempoLiturgico });
  }, [selectedCategory, faixaEtaria, tempoLiturgico]);

  const { data: materiais, isLoading } = useMateriais({
    categoria: selectedCategory,
    faixa_etaria: faixaEtaria && faixaEtaria !== "todas" ? faixaEtaria : undefined,
    tempo_liturgico: tempoLiturgico && tempoLiturgico !== "todos" ? tempoLiturgico : undefined,
    search: debouncedSearch || undefined,
  });

  const { data: favoritos } = useFavoritos();
  const toggleFavorito = useToggleFavorito();
  const { data: colecoes } = useColecoes();
  const criarColecao = useCriarColecao();
  const excluirColecao = useExcluirColecao();
  const { data: colecaoMateriais } = useColecaoMateriais(selectedColecao || "");

  const favoritoIds = useMemo(() => {
    return new Set(favoritos?.map((f: any) => f.material_id) || []);
  }, [favoritos]);

  const handleToggleFavorite = async (materialId: string) => {
    try {
      await toggleFavorito.mutateAsync(materialId);
    } catch (err: any) {
      toast({ title: "Erro ao favoritar", description: err.message, variant: "destructive" });
    }
  };

  const favMateriais = useMemo(() => {
    return favoritos?.map((f: any) => f.materiais).filter(Boolean) || [];
  }, [favoritos]);

  const activeFiltersCount = [
    faixaEtaria && faixaEtaria !== "todas" ? 1 : 0,
    tempoLiturgico && tempoLiturgico !== "todos" ? 1 : 0,
  ].reduce((a, b) => a + b, 0);

  const clearFilters = () => {
    setFaixaEtaria("");
    setTempoLiturgico("");
    setSelectedCategory("Todos");
    setSearchTerm("");
  };

  return (
    <PageTransition>
      <div className="space-y-6 max-w-6xl mx-auto">
        <PageHeader
          title="Materiais Prontos"
          description="Biblioteca de recursos catequéticos prontos para usar nos seus encontros"
          icon={BookOpen}
          gradient="from-secondary to-secondary/70"
        />

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex items-center justify-between gap-3">
            <TabsList className="bg-muted/40 rounded-xl p-1 h-auto gap-1 flex-nowrap overflow-x-auto scrollbar-hide justify-start">
              <TabsTrigger value="biblioteca" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm px-3 shrink-0 text-xs">
                <BookOpen className="h-3.5 w-3.5" />Biblioteca
              </TabsTrigger>
              <TabsTrigger value="favoritos" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm px-3 shrink-0 text-xs">
                <Heart className="h-3.5 w-3.5" />Favoritos
                {favoritos && favoritos.length > 0 && (
                  <span className="ml-1 bg-destructive/15 text-destructive text-[10px] font-bold rounded-full h-5 min-w-[20px] flex items-center justify-center px-1.5">
                    {favoritos.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="colecoes" className="gap-1.5 rounded-lg data-[state=active]:shadow-sm px-3 shrink-0 text-xs">
                <FolderPlus className="h-3.5 w-3.5" />Coleções
                {colecoes && colecoes.length > 0 && (
                  <span className="ml-1 bg-primary/15 text-primary text-[10px] font-bold rounded-full h-5 min-w-[20px] flex items-center justify-center px-1.5">
                    {colecoes.length}
                  </span>
                )}
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Biblioteca tab */}
          <TabsContent value="biblioteca" className="mt-5 space-y-5">
            <div className="flex flex-col gap-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar materiais por título, tema ou palavra-chave..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20"
                  />
                  {searchTerm && (
                    <button onClick={() => setSearchTerm("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <Button
                  variant={showFilters ? "default" : "outline"}
                  className={`h-11 rounded-xl gap-1.5 px-4 ${showFilters ? "gradient-primary text-white" : ""}`}
                  onClick={() => setShowFilters(!showFilters)}
                >
                  <Filter className="h-4 w-4" />
                  Filtros
                  {activeFiltersCount > 0 && (
                    <span className="bg-white/25 text-[10px] font-bold rounded-full h-5 min-w-[20px] flex items-center justify-center px-1">
                      {activeFiltersCount}
                    </span>
                  )}
                </Button>
              </div>

              {/* Expandable filters */}
              {showFilters && (
                <Card className="border-0 shadow-card animate-fade-in">
                  <CardContent className="p-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground mb-1.5 flex items-center gap-1.5">
                          <Baby className="h-3.5 w-3.5" /> Faixa etária
                        </label>
                        <Select value={faixaEtaria} onValueChange={setFaixaEtaria}>
                          <SelectTrigger className="h-10 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {faixasEtarias.map((f) => (
                              <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-muted-foreground mb-1.5 flex items-center gap-1.5">
                          <Church className="h-3.5 w-3.5" /> Tempo litúrgico
                        </label>
                        <Select value={tempoLiturgico} onValueChange={setTempoLiturgico}>
                          <SelectTrigger className="h-10 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger>
                          <SelectContent>
                            {temposLiturgicos.map((t) => (
                              <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    {activeFiltersCount > 0 && (
                      <Button variant="ghost" size="sm" className="mt-3 text-xs text-muted-foreground gap-1" onClick={clearFilters}>
                        <X className="h-3 w-3" /> Limpar filtros
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}

              {/* Category pills */}
              <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide -mx-1 px-1">
                {categories.map((cat) => (
                  <button
                    key={cat.value}
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`
                      flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200
                      ${selectedCategory === cat.value
                        ? "gradient-primary text-white shadow-sm scale-[1.02]"
                        : "bg-card border border-border/50 text-muted-foreground hover:bg-muted/60 hover:border-border"
                      }
                    `}
                  >
                    <span className="text-sm">{cat.icon}</span>
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Results count */}
            {materiais && materiais.length > 0 && (
              <div className="flex items-center justify-between animate-fade-in">
                <p className="text-xs text-muted-foreground">
                  {materiais.length} {materiais.length === 1 ? "material encontrado" : "materiais encontrados"}
                  {selectedCategory !== "Todos" && ` em "${selectedCategory}"`}
                </p>
              </div>
            )}

            {/* Content */}
            {isLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {Array.from({ length: 10 }).map((_, i) => (
                  <MaterialCardSkeleton key={i} />
                ))}
              </div>
            ) : materiais && materiais.length > 0 ? (
              <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {materiais.map((material) => (
                  <StaggerItem key={material.id}>
                    <MaterialCard
                      material={material}
                      isFavorite={favoritoIds.has(material.id)}
                      onToggleFavorite={() => handleToggleFavorite(material.id)}
                      onOpenPdf={() => material.arquivo_url && setPdfViewer({ url: material.arquivo_url, title: material.titulo })}
                    />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            ) : (
              <EmptyLibrary />
            )}
          </TabsContent>

          {/* Favoritos tab */}
          <TabsContent value="favoritos" className="mt-5 space-y-5">
            {favMateriais.length > 0 ? (
              <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {favMateriais.map((material: any) => (
                  <StaggerItem key={material.id}>
                    <MaterialCard
                      material={material}
                      isFavorite={true}
                      onToggleFavorite={() => handleToggleFavorite(material.id)}
                      onOpenPdf={() => material.arquivo_url && setPdfViewer({ url: material.arquivo_url, title: material.titulo })}
                    />
                  </StaggerItem>
                ))}
              </StaggerContainer>
            ) : (
              <Card className="border-0 shadow-card">
                <CardContent className="p-12 flex flex-col items-center justify-center text-center">
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-destructive/20 to-destructive/10 flex items-center justify-center mb-4">
                    <Heart className="h-8 w-8 text-destructive/50" />
                  </div>
                  <h3 className="font-bold text-lg mb-1">Nenhum favorito ainda</h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Clique no ❤️ nos materiais para salvá-los aqui e acessar rapidamente.
                  </p>
                  <Button variant="outline" className="mt-5 rounded-xl gap-1.5" onClick={() => setActiveTab("biblioteca")}>
                    <BookOpen className="h-4 w-4" /> Explorar biblioteca
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Coleções tab */}
          <TabsContent value="colecoes" className="mt-5 space-y-5">
            <Card className="border-0 shadow-card">
              <CardContent className="p-4">
                {showNovaColecao ? (
                  <div className="flex gap-2 animate-fade-in">
                    <Input
                      placeholder="Nome da coleção..."
                      value={novaColecaoNome}
                      onChange={(e) => setNovaColecaoNome(e.target.value)}
                      className="h-10 rounded-xl bg-card border border-border/60"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && novaColecaoNome.trim()) {
                          criarColecao.mutateAsync({ nome: novaColecaoNome.trim() }).then(() => {
                            setNovaColecaoNome("");
                            setShowNovaColecao(false);
                            toast({ title: "Coleção criada! 📁" });
                          });
                        }
                      }}
                    />
                    <Button
                      className="h-10 rounded-xl gradient-primary text-white"
                      disabled={!novaColecaoNome.trim() || criarColecao.isPending}
                      onClick={() => {
                        criarColecao.mutateAsync({ nome: novaColecaoNome.trim() }).then(() => {
                          setNovaColecaoNome("");
                          setShowNovaColecao(false);
                          toast({ title: "Coleção criada! 📁" });
                        });
                      }}
                    >
                      {criarColecao.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Criar"}
                    </Button>
                    <Button variant="ghost" className="h-10 rounded-xl" onClick={() => { setShowNovaColecao(false); setNovaColecaoNome(""); }}>
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <Button variant="outline" className="w-full h-10 rounded-xl gap-1.5 border-dashed" onClick={() => setShowNovaColecao(true)}>
                    <Plus className="h-4 w-4" /> Nova coleção
                  </Button>
                )}
              </CardContent>
            </Card>

            {colecoes && colecoes.length > 0 ? (
              <div className="space-y-3">
                {colecoes.map((col, index) => (
                  <Card
                    key={col.id}
                    className={`border-0 shadow-card cursor-pointer transition-all hover:shadow-card-hover animate-fade-in ${selectedColecao === col.id ? "ring-2 ring-primary/40" : ""}`}
                    style={{ animationDelay: `${index * 50}ms` }}
                    onClick={() => setSelectedColecao(selectedColecao === col.id ? null : col.id)}
                  >
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0" style={{ backgroundColor: col.cor + "20" }}>
                        <FolderPlus className="h-6 w-6" style={{ color: col.cor }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-sm">{col.nome}</h3>
                        <p className="text-xs text-muted-foreground">{col.itens_count} {col.itens_count === 1 ? "material" : "materiais"}</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive shrink-0"
                        onClick={(e) => {
                          e.stopPropagation();
                          excluirColecao.mutateAsync(col.id).then(() => {
                            toast({ title: "Coleção excluída" });
                            if (selectedColecao === col.id) setSelectedColecao(null);
                          });
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}

                {selectedColecao && colecaoMateriais && colecaoMateriais.length > 0 && (
                  <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mt-4">
                    {colecaoMateriais.map((item: any) => (
                      <StaggerItem key={item.id}>
                        <MaterialCard
                          material={item.materiais}
                          isFavorite={favoritoIds.has(item.material_id)}
                          onToggleFavorite={() => handleToggleFavorite(item.material_id)}
                          onOpenPdf={() => item.materiais?.arquivo_url && setPdfViewer({ url: item.materiais.arquivo_url, title: item.materiais.titulo })}
                        />
                      </StaggerItem>
                    ))}
                  </StaggerContainer>
                )}
                {selectedColecao && colecaoMateriais && colecaoMateriais.length === 0 && (
                  <div className="text-center py-8 animate-fade-in">
                    <p className="text-sm text-muted-foreground">Esta coleção está vazia. Adicione materiais pela página de detalhe.</p>
                  </div>
                )}
              </div>
            ) : (
              <Card className="border-0 shadow-card">
                <CardContent className="p-12 flex flex-col items-center justify-center text-center">
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center mb-4">
                    <FolderPlus className="h-8 w-8 text-primary/50" />
                  </div>
                  <h3 className="font-bold text-lg mb-1">Nenhuma coleção ainda</h3>
                  <p className="text-sm text-muted-foreground max-w-sm">
                    Crie coleções para organizar seus materiais favoritos por tema, turma ou como preferir.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>

        {pdfViewer && (
          <PdfViewerDialog
            open={!!pdfViewer}
            onOpenChange={(open) => { if (!open) setPdfViewer(null); }}
            pdfUrl={pdfViewer.url}
            title={pdfViewer.title}
          />
        )}
      </div>
    </PageTransition>
  );
}

function EmptyLibrary() {
  return (
    <Card className="border-0 shadow-card">
      <CardContent className="p-10 sm:p-16">
        <div className="flex flex-col items-center text-center max-w-lg mx-auto">
          <div className="relative mb-6">
            <div className="h-24 w-24 rounded-3xl bg-gradient-to-br from-secondary to-secondary/60 flex items-center justify-center shadow-lg">
              <BookOpen className="h-12 w-12 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 h-10 w-10 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center shadow-md rotate-12">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
          </div>
          <h3 className="font-bold text-xl mb-2">Biblioteca em construção</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Em breve você encontrará aqui dezenas de materiais prontos — encontros, dinâmicas, atividades e orações — tudo organizado para facilitar a sua catequese.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 w-full">
            {[
              { icon: FileText, label: "PDFs prontos", color: "from-primary/15 to-primary/5 text-primary" },
              { icon: Heart, label: "Favoritos", color: "from-destructive/15 to-destructive/5 text-destructive" },
              { icon: Tag, label: "Tags pessoais", color: "from-secondary/20 to-secondary/5 text-secondary" },
              { icon: Filter, label: "Filtros inteligentes", color: "from-accent/25 to-accent/5 text-accent-foreground" },
            ].map((item) => (
              <div
                key={item.label}
                className={`flex flex-col items-center gap-2 p-4 rounded-2xl bg-gradient-to-br ${item.color}`}
              >
                <item.icon className="h-5 w-5" />
                <span className="text-[11px] font-semibold">{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
