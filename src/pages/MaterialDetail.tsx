import { useState, useMemo, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { PageTransition } from "@/components/motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  ArrowLeft, Heart, Download, Star, FileText,
  Loader2, FolderPlus, Check, ChevronLeft, ChevronRight,
  ZoomIn, ZoomOut, Maximize2, Minimize2, Send, BookOpen,
  Layers, Sparkles, Printer,
} from "lucide-react";
import { useMateriais, useFavoritos, useToggleFavorito } from "@/hooks/useMateriais";
import { useAvaliacoes, useMinhaAvaliacao, useSalvarAvaliacao, useMediaAvaliacao } from "@/hooks/useAvaliacoes";
import { useColecoes, useAdicionarMaterialColecao, useRemoverMaterialColecao, useMateriaisNasColecoes } from "@/hooks/useColecoes";
import { useToast } from "@/hooks/use-toast";
import { MaterialDetailSkeleton } from "@/components/MaterialSkeleton";
import { Document, Page as PdfPage, pdfjs } from "react-pdf";
import "react-pdf/dist/esm/Page/AnnotationLayer.css";
import "react-pdf/dist/esm/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.mjs`;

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

function handlePrintFile(url: string) {
  // Open the PDF directly in the current tab for printing
  const printWindow = window.open(url, "_blank", "noopener,noreferrer");
  if (!printWindow) {
    // Fallback: navigate current window
    window.location.href = url;
  }
}

function StarRating({ value, onChange, size = "md", readonly = false }: { value: number; onChange?: (v: number) => void; size?: "sm" | "md" | "lg"; readonly?: boolean }) {
  const [hover, setHover] = useState(0);
  const sizeMap = { sm: "h-3.5 w-3.5", md: "h-5 w-5", lg: "h-7 w-7" };
  const s = sizeMap[size];

  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly}
          className={`transition-transform duration-150 ${readonly ? "cursor-default" : "cursor-pointer hover:scale-125"}`}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          onClick={() => onChange?.(star)}
        >
          <Star
            className={`${s} transition-colors duration-200 ${
              star <= (hover || value)
                ? "text-secondary fill-secondary"
                : "text-muted-foreground/30"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

function PdfViewerInline({ pdfUrl, title, onOpenFullscreen }: { pdfUrl: string; title: string; onOpenFullscreen: () => void }) {
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);

  return (
    <Card className="border-0 shadow-card overflow-hidden animate-fade-in">
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-border/40">
        <span className="text-xs font-semibold text-muted-foreground">Pré-visualização</span>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="h-7 w-7 rounded-lg" onClick={onOpenFullscreen}>
            <Maximize2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
      <div className="overflow-auto bg-muted/20 flex justify-center py-4 max-h-[680px]">
        <Document
          file={pdfUrl}
          onLoadSuccess={({ numPages: n }) => setNumPages(n)}
          loading={
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          }
          error={
            <div className="flex flex-col items-center py-16 gap-2 text-muted-foreground">
              <FileText className="h-8 w-8" />
              <p className="text-xs">Erro ao carregar PDF</p>
            </div>
          }
        >
          <PdfPage pageNumber={pageNumber} scale={0.8} renderTextLayer renderAnnotationLayer className="shadow-md" />
        </Document>
      </div>
      {numPages > 0 && (
        <div className="flex items-center justify-center gap-3 px-4 py-2.5 border-t border-border/40">
          <Button variant="outline" size="icon" className="h-7 w-7 rounded-lg" onClick={() => setPageNumber((p) => Math.max(1, p - 1))} disabled={pageNumber <= 1}>
            <ChevronLeft className="h-3.5 w-3.5" />
          </Button>
          <span className="text-[11px] font-semibold text-muted-foreground">{pageNumber} de {numPages}</span>
          <Button variant="outline" size="icon" className="h-7 w-7 rounded-lg" onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))} disabled={pageNumber >= numPages}>
            <ChevronRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      )}
    </Card>
  );
}

function PdfViewerFullscreen({ pdfUrl, title, onClose }: { pdfUrl: string; title: string; onClose: () => void }) {
  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.2);
  const [scrollMode, setScrollMode] = useState(false);

  const goToPrev = useCallback(() => setPageNumber((p) => Math.max(1, p - 1)), []);
  const goToNext = useCallback(() => setPageNumber((p) => Math.min(numPages, p + 1)), [numPages]);
  const zoomIn = useCallback(() => setScale((s) => Math.min(3, s + 0.25)), []);
  const zoomOut = useCallback(() => setScale((s) => Math.max(0.5, s - 0.25)), []);

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") { e.preventDefault(); goToPrev(); }
      if (e.key === "ArrowRight" || e.key === "ArrowDown") { e.preventDefault(); goToNext(); }
      if (e.key === "+" || e.key === "=") { e.preventDefault(); zoomIn(); }
      if (e.key === "-") { e.preventDefault(); zoomOut(); }
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [goToPrev, goToNext, zoomIn, zoomOut, onClose]);

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-[100vw] w-[100vw] h-[100vh] rounded-none p-0 flex flex-col border-0">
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
            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg" onClick={onClose}>
              <Minimize2 className="h-4 w-4" />
            </Button>
          </div>
        </div>
        <div className="flex-1 min-h-0 overflow-auto bg-muted/30 flex justify-center py-4">
          <Document
            file={pdfUrl}
            onLoadSuccess={({ numPages: n }) => setNumPages(n)}
            loading={<div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>}
          >
            {scrollMode ? (
              <div className="space-y-4">
                {Array.from({ length: numPages }, (_, i) => (
                  <PdfPage key={i + 1} pageNumber={i + 1} scale={scale} renderTextLayer renderAnnotationLayer className="shadow-lg" />
                ))}
              </div>
            ) : (
              <PdfPage pageNumber={pageNumber} scale={scale} renderTextLayer renderAnnotationLayer className="shadow-lg" />
            )}
          </Document>
        </div>
        {numPages > 0 && (
          <div className="flex items-center justify-between px-4 py-2.5 border-t border-border/40 bg-card shrink-0">
            <div className="flex items-center gap-2">
              {!scrollMode ? (
                <>
                  <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" onClick={goToPrev} disabled={pageNumber <= 1}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-xs font-semibold text-muted-foreground min-w-[80px] text-center">{pageNumber} de {numPages}</span>
                  <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" onClick={goToNext} disabled={pageNumber >= numPages}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <span className="text-xs text-muted-foreground">{numPages} páginas • Leitura contínua</span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" onClick={zoomOut} disabled={scale <= 0.5}>
                <ZoomOut className="h-4 w-4" />
              </Button>
              <span className="text-xs font-semibold text-muted-foreground min-w-[40px] text-center">{Math.round(scale * 100)}%</span>
              <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg" onClick={zoomIn} disabled={scale >= 3}>
                <ZoomIn className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Keyboard hints */}
        <div className="hidden sm:flex items-center justify-center gap-4 px-4 py-1.5 bg-muted/20 border-t border-border/20 shrink-0">
          <span className="text-[10px] text-muted-foreground/60">← → navegar</span>
          <span className="text-[10px] text-muted-foreground/60">+ − zoom</span>
          <span className="text-[10px] text-muted-foreground/60">ESC fechar</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function isNewMaterial(createdAt: string | undefined): boolean {
  if (!createdAt) return false;
  const created = new Date(createdAt);
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  return created > sevenDaysAgo;
}

export default function MaterialDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Data
  const { data: materiais, isLoading: loadingMaterial } = useMateriais();
  const material = useMemo(() => materiais?.find((m) => m.id === id), [materiais, id]);
  const { data: favoritos } = useFavoritos();
  const toggleFavorito = useToggleFavorito();
  const isFavorite = useMemo(() => !!favoritos?.find((f: any) => f.material_id === id), [favoritos, id]);

  // Ratings
  const { data: avaliacoes, isLoading: loadingAvaliacoes } = useAvaliacoes(id || "");
  const { data: minhaAvaliacao } = useMinhaAvaliacao(id || "");
  const { data: mediaAvaliacao } = useMediaAvaliacao(id || "");
  const salvarAvaliacao = useSalvarAvaliacao();
  const [minhaNota, setMinhaNota] = useState(0);
  const [meuComentario, setMeuComentario] = useState("");

  // Collections
  const { data: colecoes } = useColecoes();
  const { data: materiaisNasColecoes } = useMateriaisNasColecoes(id || "");
  const adicionarColecao = useAdicionarMaterialColecao();
  const removerColecao = useRemoverMaterialColecao();
  const [showColecoes, setShowColecoes] = useState(false);
  const [fullscreenPdf, setFullscreenPdf] = useState(false);
  const [animateFav, setAnimateFav] = useState(false);

  // Related materials
  const relacionados = useMemo(() => {
    if (!material || !materiais) return [];
    return materiais
      .filter((m) => m.id !== material.id && (m.categoria === material.categoria || m.faixa_etaria === material.faixa_etaria))
      .slice(0, 4);
  }, [material, materiais]);

  // Initialize rating from existing
  useEffect(() => {
    if (minhaAvaliacao) {
      setMinhaNota(minhaAvaliacao.nota);
      setMeuComentario(minhaAvaliacao.comentario || "");
    }
  }, [minhaAvaliacao]);

  const handleSalvarAvaliacao = async () => {
    if (!id || minhaNota === 0) return;
    try {
      await salvarAvaliacao.mutateAsync({ materialId: id, nota: minhaNota, comentario: meuComentario });
      toast({ title: "Avaliação salva! ⭐" });
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    }
  };

  const handleToggleColecao = async (colecaoId: string) => {
    if (!id) return;
    try {
      if (materiaisNasColecoes?.has(colecaoId)) {
        await removerColecao.mutateAsync({ colecaoId, materialId: id });
        toast({ title: "Removido da coleção" });
      } else {
        await adicionarColecao.mutateAsync({ colecaoId, materialId: id });
        toast({ title: "Adicionado à coleção! 📁" });
      }
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    }
  };

  const handleToggleFavorite = () => {
    setAnimateFav(true);
    setTimeout(() => setAnimateFav(false), 600);
    toggleFavorito.mutateAsync(material!.id);
  };

  if (loadingMaterial) {
    return (
      <PageTransition>
        <MaterialDetailSkeleton />
      </PageTransition>
    );
  }

  if (!material) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 animate-fade-in">
        <FileText className="h-12 w-12 text-muted-foreground/30" />
        <p className="text-muted-foreground">Material não encontrado</p>
        <Button variant="outline" onClick={() => navigate("/materiais")} className="rounded-xl gap-1.5">
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Button>
      </div>
    );
  }

  const isNew = isNewMaterial(material.created_at);

  return (
    <PageTransition>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Back button */}
        <Button variant="ghost" className="gap-1.5 rounded-xl text-muted-foreground hover:text-foreground -ml-2" onClick={() => navigate("/materiais")}>
          <ArrowLeft className="h-4 w-4" /> Voltar aos materiais
        </Button>

        {/* Main content: 2 columns */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-5">
          {/* Left column */}
          <div className="space-y-5">
            {/* Header card */}
            <Card className="border-0 shadow-card overflow-hidden animate-fade-in">
              <div className="flex flex-col sm:flex-row gap-6 p-6">
                {/* Cover */}
                <div className="w-full sm:w-48 shrink-0">
                  <div className="aspect-[3/4] rounded-xl overflow-hidden bg-gradient-to-br from-muted to-muted/60 relative">
                    {material.capa_url ? (
                      <img src={material.capa_url} alt={material.titulo} className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center justify-center h-full text-muted-foreground/40">
                        <FileText className="h-10 w-10" />
                      </div>
                    )}
                    {isNew && (
                      <div className="absolute top-2 left-2">
                        <Badge className="bg-success text-success-foreground border-0 text-[10px] rounded-lg px-2 py-0.5 gap-1">
                          <Sparkles className="h-3 w-3" /> Novo
                        </Badge>
                      </div>
                    )}
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0 flex flex-col">
                  <Badge variant="secondary" className="w-fit text-[10px] rounded-lg mb-2">
                    {material.categoria}
                  </Badge>
                  <h1 className="text-2xl font-bold leading-tight">{material.titulo}</h1>
                  {material.descricao && (
                    <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{material.descricao}</p>
                  )}

                  {/* Rating summary */}
                  {mediaAvaliacao && mediaAvaliacao.total > 0 && (
                    <div className="flex items-center gap-2 mt-3 animate-fade-in">
                      <StarRating value={Math.round(mediaAvaliacao.media)} readonly size="sm" />
                      <span className="text-xs text-muted-foreground">
                        {mediaAvaliacao.media.toFixed(1)} ({mediaAvaliacao.total} {mediaAvaliacao.total === 1 ? "avaliação" : "avaliações"})
                      </span>
                    </div>
                  )}

                  {/* Badges */}
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {material.faixa_etaria && <Badge variant="outline" className="text-[10px] rounded-lg">{material.faixa_etaria}</Badge>}
                    {material.tempo_liturgico && <Badge variant="outline" className="text-[10px] rounded-lg">{material.tempo_liturgico}</Badge>}
                    {material.tipo_catequese && <Badge variant="outline" className="text-[10px] rounded-lg capitalize">{material.tipo_catequese}</Badge>}
                    {material.tema && <Badge className="text-[10px] rounded-lg bg-primary/10 text-primary border-0">{material.tema}</Badge>}
                    {material.tags?.map((tag: string) => (
                      <Badge key={tag} className="text-[10px] rounded-lg bg-secondary/15 text-secondary border-0">{tag}</Badge>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2 mt-auto pt-4">
                    <Button
                      className="rounded-xl gradient-primary text-white gap-1.5"
                      onClick={() => material.arquivo_url && setFullscreenPdf(true)}
                      disabled={!material.arquivo_url}
                    >
                      <BookOpen className="h-4 w-4" /> Abrir Material Completo
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-xl gap-1.5"
                      onClick={() => material.arquivo_url && handleDownloadFile(material.arquivo_url, `${material.titulo}.pdf`)}
                      disabled={!material.arquivo_url}
                    >
                      <Download className="h-4 w-4" /> Baixar
                    </Button>
                    <Button
                      variant="outline"
                      className={`rounded-xl gap-1.5 transition-all duration-200 ${isFavorite ? "text-destructive border-destructive/30" : ""} ${animateFav ? "scale-105" : ""}`}
                      onClick={handleToggleFavorite}
                    >
                      <Heart className={`h-4 w-4 transition-transform duration-200 ${isFavorite ? "fill-current" : ""} ${animateFav ? "scale-125" : ""}`} />
                      {isFavorite ? "Favoritado" : "Favoritar"}
                    </Button>
                    <Button
                      variant="outline"
                      className="rounded-xl gap-1.5"
                      onClick={() => material.arquivo_url && handlePrintFile(material.arquivo_url)}
                      disabled={!material.arquivo_url}
                    >
                      <Printer className="h-4 w-4" /> Imprimir
                    </Button>
                    <Button variant="outline" className="rounded-xl gap-1.5" onClick={() => setShowColecoes(true)}>
                      <FolderPlus className="h-4 w-4" /> Coleção
                    </Button>
                  </div>
                </div>
              </div>
            </Card>

            {/* PDF Preview */}
            {material.arquivo_url && (
              <PdfViewerInline pdfUrl={material.arquivo_url} title={material.titulo} onOpenFullscreen={() => setFullscreenPdf(true)} />
            )}

            {/* Rating section */}
            <Card className="border-0 shadow-card animate-fade-in" style={{ animationDelay: "100ms" }}>
              <CardContent className="p-5">
                <h2 className="font-bold text-sm mb-4 flex items-center gap-2">
                  <Star className="h-4 w-4 text-secondary" /> Avaliações
                </h2>

                {/* My rating */}
                <div className="bg-muted/30 rounded-xl p-4 mb-4">
                  <p className="text-xs font-semibold text-muted-foreground mb-2">Sua avaliação</p>
                  <StarRating value={minhaNota || minhaAvaliacao?.nota || 0} onChange={setMinhaNota} />
                  <Textarea
                    placeholder="Deixe um comentário (opcional)..."
                    value={meuComentario}
                    onChange={(e) => setMeuComentario(e.target.value)}
                    className="mt-3 rounded-xl bg-card border border-border/60 min-h-[60px] text-sm"
                  />
                  <Button
                    size="sm"
                    className="mt-3 rounded-xl gradient-primary text-white gap-1.5"
                    onClick={handleSalvarAvaliacao}
                    disabled={minhaNota === 0 || salvarAvaliacao.isPending}
                  >
                    {salvarAvaliacao.isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
                    {minhaAvaliacao ? "Atualizar" : "Enviar"}
                  </Button>
                </div>

                {/* Other ratings */}
                {loadingAvaliacoes ? (
                  <div className="flex justify-center py-4">
                    <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  </div>
                ) : avaliacoes && avaliacoes.length > 0 ? (
                  <div className="space-y-3">
                    {avaliacoes.map((av, index) => (
                      <div key={av.id} className="flex gap-3 animate-fade-in" style={{ animationDelay: `${index * 50}ms` }}>
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={av.profiles?.avatar_url || ""} />
                          <AvatarFallback className="text-[10px] bg-primary/10 text-primary">
                            {(av.profiles?.nome || "?")[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold">{av.profiles?.nome || "Catequista"}</span>
                            <StarRating value={av.nota} readonly size="sm" />
                          </div>
                          {av.comentario && <p className="text-xs text-muted-foreground mt-0.5">{av.comentario}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground text-center py-3">Nenhuma avaliação ainda. Seja a primeira!</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right column - Related */}
          <div className="space-y-5">
            {relacionados.length > 0 && (
              <Card className="border-0 shadow-card animate-fade-in" style={{ animationDelay: "150ms" }}>
                <CardContent className="p-3">
                  <h3 className="font-bold text-xs mb-2.5 flex items-center gap-1.5 text-muted-foreground">
                    <BookOpen className="h-3.5 w-3.5 text-primary" /> Relacionados
                  </h3>
                  <div className="space-y-2">
                    {relacionados.map((rel, index) => (
                      <div
                        key={rel.id}
                        className="flex gap-2.5 cursor-pointer hover:bg-muted/40 rounded-lg p-1.5 -mx-1.5 transition-all duration-200 animate-fade-in"
                        style={{ animationDelay: `${200 + index * 60}ms` }}
                        onClick={() => navigate(`/materiais/${rel.id}`)}
                      >
                        <div className="h-12 w-9 rounded-md bg-gradient-to-br from-muted to-muted/60 overflow-hidden shrink-0">
                          {rel.capa_url ? (
                            <img src={rel.capa_url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="flex items-center justify-center h-full">
                              <FileText className="h-3 w-3 text-muted-foreground/30" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold line-clamp-2 leading-tight">{rel.titulo}</p>
                          <Badge variant="outline" className="text-[8px] rounded mt-0.5 px-1 py-0">{rel.categoria}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Fullscreen PDF viewer */}
        {material.arquivo_url && fullscreenPdf && (
          <PdfViewerFullscreen pdfUrl={material.arquivo_url} title={material.titulo} onClose={() => setFullscreenPdf(false)} />
        )}

        {/* Add to collection dialog */}
        <Dialog open={showColecoes} onOpenChange={setShowColecoes}>
          <DialogContent className="rounded-2xl max-w-sm">
            <DialogHeader>
              <DialogTitle className="text-sm">Adicionar à coleção</DialogTitle>
            </DialogHeader>
            <div className="space-y-2 mt-2">
              {colecoes && colecoes.length > 0 ? (
                colecoes.map((col, index) => {
                  const isIn = materiaisNasColecoes?.has(col.id);
                  return (
                    <button
                      key={col.id}
                      onClick={() => handleToggleColecao(col.id)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left animate-fade-in duration-200 ${
                        isIn ? "border-primary/40 bg-primary/5" : "border-border/50 hover:border-border hover:bg-muted/20"
                      }`}
                      style={{ animationDelay: `${index * 40}ms` }}
                    >
                      <div className="h-8 w-8 rounded-lg flex items-center justify-center shrink-0 transition-colors" style={{ backgroundColor: col.cor + "20" }}>
                        {isIn ? <Check className="h-4 w-4 text-primary" /> : <FolderPlus className="h-4 w-4" style={{ color: col.cor }} />}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold">{col.nome}</p>
                        <p className="text-[10px] text-muted-foreground">{col.itens_count} {col.itens_count === 1 ? "material" : "materiais"}</p>
                      </div>
                    </button>
                  );
                })
              ) : (
                <p className="text-xs text-muted-foreground text-center py-6">
                  Você ainda não tem coleções. Crie uma na aba de Materiais.
                </p>
              )}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </PageTransition>
  );
}
