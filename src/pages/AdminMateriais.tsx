import { useState, useRef } from "react";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  BookOpen, Plus, Search, Trash2, Pencil, Loader2, Upload,
  FileText, Image, X, ArrowLeft, Eye, Tag,
} from "lucide-react";
import { useMateriais } from "@/hooks/useMateriais";
import {
  useCreateMaterial, useUpdateMaterial, useDeleteMaterial,
  uploadMaterialFile, type MaterialFormData,
} from "@/hooks/useAdminMateriais";
import { PageHeader } from "@/components/PageHeader";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

const categorias = [
  "Encontros", "Atividades", "Dinâmicas", "Jogos", "Orações",
  "Catequese Infantil", "Primeira Eucaristia", "Crisma", "Sacramentos", "Tempos Litúrgicos",
];

const faixasEtarias = ["5-7", "8-10", "11-14", "15+", "adultos"];
const tiposCatequese = ["infantil", "jovens", "adultos", "familiar"];
const temposLiturgicos = ["advento", "natal", "quaresma", "pascoa", "pentecostes", "comum"];

const emptyForm: MaterialFormData = {
  titulo: "", descricao: "", categoria: "", subcategoria: "", tema: "",
  faixa_etaria: "", tipo_catequese: "", tempo_liturgico: "",
  capa_url: "", arquivo_url: "", tags: [],
};

export default function AdminMateriais() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategoria, setFilterCategoria] = useState("Todos");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<MaterialFormData>({ ...emptyForm });
  const [newTag, setNewTag] = useState("");
  const [uploadingCapa, setUploadingCapa] = useState(false);
  const [uploadingArquivo, setUploadingArquivo] = useState(false);
  const capaInputRef = useRef<HTMLInputElement>(null);
  const arquivoInputRef = useRef<HTMLInputElement>(null);

  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: materiais, isLoading } = useMateriais({
    categoria: filterCategoria !== "Todos" ? filterCategoria : undefined,
    search: searchTerm || undefined,
  });
  const createMaterial = useCreateMaterial();
  const updateMaterial = useUpdateMaterial();
  const deleteMaterial = useDeleteMaterial();

  const openNew = () => {
    setForm({ ...emptyForm });
    setEditingId(null);
    setDialogOpen(true);
  };

  const openEdit = (material: any) => {
    setForm({
      titulo: material.titulo,
      descricao: material.descricao || "",
      categoria: material.categoria,
      subcategoria: material.subcategoria || "",
      tema: material.tema || "",
      faixa_etaria: material.faixa_etaria || "",
      tipo_catequese: material.tipo_catequese || "",
      tempo_liturgico: material.tempo_liturgico || "",
      capa_url: material.capa_url || "",
      arquivo_url: material.arquivo_url || "",
      tags: material.tags || [],
    });
    setEditingId(material.id);
    setDialogOpen(true);
  };

  const handleUploadCapa = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCapa(true);
    try {
      const url = await uploadMaterialFile(file, "capas");
      setForm((f) => ({ ...f, capa_url: url }));
      toast({ title: "Capa enviada! 🖼️" });
    } catch (err: any) {
      toast({ title: "Erro ao enviar capa", description: err.message, variant: "destructive" });
    } finally {
      setUploadingCapa(false);
    }
  };

  const handleUploadArquivo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingArquivo(true);
    try {
      const url = await uploadMaterialFile(file, "arquivos");
      setForm((f) => ({ ...f, arquivo_url: url }));
      toast({ title: "Arquivo enviado! 📄" });
    } catch (err: any) {
      toast({ title: "Erro ao enviar arquivo", description: err.message, variant: "destructive" });
    } finally {
      setUploadingArquivo(false);
    }
  };

  const addTag = () => {
    if (!newTag.trim()) return;
    setForm((f) => ({ ...f, tags: [...(f.tags || []), newTag.trim()] }));
    setNewTag("");
  };

  const removeTag = (index: number) => {
    setForm((f) => ({ ...f, tags: (f.tags || []).filter((_, i) => i !== index) }));
  };

  const handleSave = async () => {
    if (!form.titulo.trim() || !form.categoria) {
      toast({ title: "Preencha título e categoria", variant: "destructive" });
      return;
    }
    try {
      const payload = {
        ...form,
        faixa_etaria: form.faixa_etaria || null,
        tipo_catequese: form.tipo_catequese || null,
        tempo_liturgico: form.tempo_liturgico || null,
        subcategoria: form.subcategoria || null,
        tema: form.tema || null,
        descricao: form.descricao || null,
        capa_url: form.capa_url || null,
        arquivo_url: form.arquivo_url || null,
      };

      if (editingId) {
        await updateMaterial.mutateAsync({ id: editingId, ...payload });
        toast({ title: "Material atualizado! ✏️" });
      } else {
        await createMaterial.mutateAsync(payload);
        toast({ title: "Material cadastrado! 📚" });
      }
      setDialogOpen(false);
      setForm({ ...emptyForm });
      setEditingId(null);
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteMaterial.mutateAsync(id);
      toast({ title: "Material excluído! 🗑️" });
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    }
  };

  return (
    <PageTransition>
      <div className="space-y-6 max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-xl" onClick={() => navigate("/admin")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <PageHeader
              title="Gerenciar Materiais"
              description="Cadastre, edite e organize os materiais da biblioteca"
              icon={BookOpen}
              gradient="from-secondary to-secondary/70"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Total", value: materiais?.length || 0, color: "from-primary to-primary/70" },
            { label: "Com PDF", value: materiais?.filter((m) => m.arquivo_url).length || 0, color: "from-secondary to-secondary/70" },
            { label: "Com capa", value: materiais?.filter((m) => m.capa_url).length || 0, color: "from-accent to-accent/70" },
            { label: "Categorias", value: new Set(materiais?.map((m) => m.categoria)).size || 0, color: "from-success to-success/70" },
          ].map((stat) => (
            <Card key={stat.label} className="border-0 shadow-card">
              <CardContent className="p-4 flex items-center gap-3">
                <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center shadow-sm`}>
                  <span className="text-white font-bold text-sm">{stat.value}</span>
                </div>
                <span className="text-xs font-semibold text-muted-foreground">{stat.label}</span>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Search + actions */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por título, tema..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20"
            />
          </div>
          <Select value={filterCategoria} onValueChange={setFilterCategoria}>
            <SelectTrigger className="w-[180px] h-11 rounded-xl">
              <SelectValue placeholder="Categoria" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todas categorias</SelectItem>
              {categorias.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button className="h-11 rounded-xl gradient-primary text-white gap-1.5 px-5" onClick={openNew}>
            <Plus className="h-4 w-4" /> Novo material
          </Button>
        </div>

        {/* Materials list */}
        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : materiais && materiais.length > 0 ? (
          <StaggerContainer className="space-y-3">
            {materiais.map((material) => (
              <StaggerItem key={material.id}>
                <Card className="border-0 shadow-card hover:shadow-card-hover transition-all duration-300 group">
                  <CardContent className="p-4 flex gap-4">
                    {/* Thumbnail */}
                    <div className="h-20 w-16 bg-gradient-to-br from-muted to-muted/60 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
                      {material.capa_url ? (
                        <img src={material.capa_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <FileText className="h-6 w-6 text-muted-foreground/40" />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-sm line-clamp-1">{material.titulo}</h3>
                        <div className="flex items-center gap-1 shrink-0">
                          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-primary" onClick={() => openEdit(material)}>
                            <Pencil className="h-3.5 w-3.5" />
                          </Button>
                          <Button size="icon" variant="ghost" className="h-8 w-8 rounded-lg text-muted-foreground hover:text-destructive" onClick={() => handleDelete(material.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                      {material.descricao && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{material.descricao}</p>
                      )}
                      <div className="flex flex-wrap gap-1 mt-2">
                        <Badge variant="secondary" className="text-[10px] rounded-lg">{material.categoria}</Badge>
                        {material.faixa_etaria && <Badge variant="outline" className="text-[10px] rounded-lg">{material.faixa_etaria}</Badge>}
                        {material.tempo_liturgico && <Badge variant="outline" className="text-[10px] rounded-lg">{material.tempo_liturgico}</Badge>}
                        {material.arquivo_url && <Badge className="text-[10px] rounded-lg bg-success/15 text-success border-0">📄 PDF</Badge>}
                        {material.capa_url && <Badge className="text-[10px] rounded-lg bg-primary/10 text-primary border-0">🖼️ Capa</Badge>}
                        {material.tags?.map((tag: string) => (
                          <Badge key={tag} className="text-[10px] rounded-lg bg-secondary/15 text-secondary border-0">{tag}</Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <Card className="border-0 shadow-card">
            <CardContent className="p-12 text-center">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-secondary to-secondary/70 flex items-center justify-center mx-auto mb-4 shadow-sm">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-lg mb-1">Nenhum material cadastrado</h3>
              <p className="text-sm text-muted-foreground mb-5">Comece adicionando o primeiro material à biblioteca.</p>
              <Button className="rounded-xl gradient-primary text-white gap-1.5" onClick={openNew}>
                <Plus className="h-4 w-4" /> Cadastrar material
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Create/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={(o) => { if (!o) { setEditingId(null); setForm({ ...emptyForm }); } setDialogOpen(o); }}>
          <DialogContent className="rounded-2xl max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Editar material" : "Novo material"}</DialogTitle>
            </DialogHeader>

            <div className="space-y-5 mt-2">
              {/* Title + Description */}
              <div className="space-y-3">
                <div>
                  <Label className="text-xs font-semibold">Título *</Label>
                  <Input
                    className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20"
                    placeholder="Ex: Dinâmica do Bom Samaritano"
                    value={form.titulo}
                    onChange={(e) => setForm({ ...form, titulo: e.target.value })}
                  />
                </div>
                <div>
                  <Label className="text-xs font-semibold">Descrição</Label>
                  <Textarea
                    className="mt-1.5 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20 min-h-[80px]"
                    placeholder="Descreva brevemente o material..."
                    value={form.descricao}
                    onChange={(e) => setForm({ ...form, descricao: e.target.value })}
                  />
                </div>
              </div>

              {/* Category + Subcategory */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs font-semibold">Categoria *</Label>
                  <Select value={form.categoria} onValueChange={(v) => setForm({ ...form, categoria: v })}>
                    <SelectTrigger className="mt-1.5 h-11 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      {categorias.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-semibold">Tema</Label>
                  <Input
                    className="mt-1.5 h-11 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20"
                    placeholder="Ex: Parábolas"
                    value={form.tema}
                    onChange={(e) => setForm({ ...form, tema: e.target.value })}
                  />
                </div>
              </div>

              {/* Filters: faixa etária, tipo, tempo litúrgico */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs font-semibold">Faixa etária</Label>
                  <Select value={form.faixa_etaria || ""} onValueChange={(v) => setForm({ ...form, faixa_etaria: v })}>
                    <SelectTrigger className="mt-1.5 h-10 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Nenhuma</SelectItem>
                      {faixasEtarias.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-semibold">Tipo catequese</Label>
                  <Select value={form.tipo_catequese || ""} onValueChange={(v) => setForm({ ...form, tipo_catequese: v })}>
                    <SelectTrigger className="mt-1.5 h-10 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Nenhum</SelectItem>
                      {tiposCatequese.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs font-semibold">Tempo litúrgico</Label>
                  <Select value={form.tempo_liturgico || ""} onValueChange={(v) => setForm({ ...form, tempo_liturgico: v })}>
                    <SelectTrigger className="mt-1.5 h-10 rounded-xl"><SelectValue placeholder="Selecione" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Nenhum</SelectItem>
                      {temposLiturgicos.map((t) => <SelectItem key={t} value={t} className="capitalize">{t}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* File uploads */}
              <div className="grid grid-cols-2 gap-4">
                {/* Cover image */}
                <div>
                  <Label className="text-xs font-semibold flex items-center gap-1.5 mb-1">
                    <Image className="h-3.5 w-3.5" /> Imagem de capa
                  </Label>
                  <p className="text-[10px] text-muted-foreground mb-2">Recomendado: 800 × 1120 px (proporção 5:7)</p>
                  {form.capa_url ? (
                    <div className="relative rounded-xl overflow-hidden border border-border/50 group/img">
                      <img src={form.capa_url} alt="Capa" className="w-full h-32 object-cover" />
                      <button
                        onClick={() => setForm({ ...form, capa_url: "" })}
                        className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover/img:opacity-100 transition-opacity"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => capaInputRef.current?.click()}
                      disabled={uploadingCapa}
                      className="w-full h-32 rounded-xl border-2 border-dashed border-border/60 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary/50 hover:text-primary transition-all"
                    >
                      {uploadingCapa ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : (
                        <>
                          <Upload className="h-6 w-6" />
                          <span className="text-xs font-medium">Enviar imagem</span>
                        </>
                      )}
                    </button>
                  )}
                  <input ref={capaInputRef} type="file" accept="image/*" className="hidden" onChange={handleUploadCapa} />
                </div>

                {/* PDF file */}
                <div>
                  <Label className="text-xs font-semibold flex items-center gap-1.5 mb-1">
                    <FileText className="h-3.5 w-3.5" /> Arquivo PDF
                  </Label>
                  <p className="text-[10px] text-muted-foreground mb-2">Tamanho máximo: 10 MB</p>
                  {form.arquivo_url ? (
                    <div className="h-32 rounded-xl border border-border/50 flex flex-col items-center justify-center gap-2 bg-success/5 relative group/pdf">
                      <FileText className="h-8 w-8 text-success" />
                      <span className="text-xs font-medium text-success">PDF enviado ✓</span>
                      <a href={form.arquivo_url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-muted-foreground underline">
                        Visualizar
                      </a>
                      <button
                        onClick={() => setForm({ ...form, arquivo_url: "" })}
                        className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/50 text-white flex items-center justify-center opacity-0 group-hover/pdf:opacity-100 transition-opacity"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => arquivoInputRef.current?.click()}
                      disabled={uploadingArquivo}
                      className="w-full h-32 rounded-xl border-2 border-dashed border-border/60 flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary/50 hover:text-primary transition-all"
                    >
                      {uploadingArquivo ? (
                        <Loader2 className="h-6 w-6 animate-spin" />
                      ) : (
                        <>
                          <Upload className="h-6 w-6" />
                          <span className="text-xs font-medium">Enviar PDF</span>
                        </>
                      )}
                    </button>
                  )}
                  <input ref={arquivoInputRef} type="file" accept=".pdf" className="hidden" onChange={handleUploadArquivo} />
                </div>
              </div>

              {/* Tags */}
              <div>
                <Label className="text-xs font-semibold flex items-center gap-1.5">
                  <Tag className="h-3.5 w-3.5" /> Tags
                </Label>
                <div className="flex gap-2 mt-1.5">
                  <Input
                    className="h-10 rounded-xl bg-card border border-border/60 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20 flex-1"
                    placeholder="Ex: quaresma, dinâmica..."
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                  />
                  <Button type="button" variant="outline" className="h-10 rounded-xl" onClick={addTag}>
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                {form.tags && form.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {form.tags.map((tag, i) => (
                      <Badge key={i} variant="secondary" className="text-xs rounded-lg gap-1 pr-1">
                        {tag}
                        <button onClick={() => removeTag(i)} className="hover:text-destructive transition-colors">
                          <X className="h-3 w-3" />
                        </button>
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              {/* Save */}
              <Button
                className="w-full h-11 rounded-xl gradient-primary text-white"
                onClick={handleSave}
                disabled={createMaterial.isPending || updateMaterial.isPending}
              >
                {(createMaterial.isPending || updateMaterial.isPending) && (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                )}
                {editingId ? "Salvar alterações" : "Cadastrar material"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </PageTransition>
  );
}
