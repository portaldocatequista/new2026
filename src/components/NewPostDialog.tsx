import { useState, useRef } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Plus, ImagePlus, X, Loader2, Sparkles, Camera, SmilePlus,
  BookOpen, Church, Flame, Gamepad2, Scissors, HandHeart, Lightbulb, MessageCircleHeart,
} from "lucide-react";
import { useCreatePost } from "@/hooks/useComunidade";
import { useToast } from "@/hooks/use-toast";

const MAX_CHARS = 1000;

const categoriaOptions = [
  { value: "catequese infantil", label: "Catequese Infantil", icon: BookOpen },
  { value: "primeira eucaristia", label: "Primeira Eucaristia", icon: Church },
  { value: "crisma", label: "Crisma", icon: Flame },
  { value: "dinâmicas", label: "Dinâmicas", icon: Gamepad2 },
  { value: "atividades", label: "Atividades", icon: Scissors },
  { value: "orações", label: "Orações", icon: HandHeart },
  { value: "dicas", label: "Dicas", icon: Lightbulb },
  { value: "relatos", label: "Relatos", icon: MessageCircleHeart },
];

const quickEmojis = ["🕊️", "✝️", "🙏", "❤️", "🌟", "📖", "🎨", "🎉", "💡", "🌿"];

interface NewPostDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewPostDialog({ open, onOpenChange }: NewPostDialogProps) {
  const [conteudo, setConteudo] = useState("");
  const [categoria, setCategoria] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [showEmojis, setShowEmojis] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const createPost = useCreatePost();
  const { toast } = useToast();

  const charCount = conteudo.length;
  const charPercent = Math.min((charCount / MAX_CHARS) * 100, 100);
  const isOverLimit = charCount > MAX_CHARS;

  const reset = () => {
    setConteudo("");
    setCategoria("");
    setFile(null);
    setPreview(null);
    setShowEmojis(false);
  };

  const handleSubmit = async () => {
    if (!conteudo.trim()) {
      toast({ title: "Escreva algo para publicar", variant: "destructive" });
      return;
    }
    if (!categoria) {
      toast({ title: "Escolha uma categoria", variant: "destructive" });
      return;
    }
    if (isOverLimit) {
      toast({ title: `Texto muito longo (${charCount}/${MAX_CHARS})`, variant: "destructive" });
      return;
    }
    try {
      await createPost.mutateAsync({ conteudo, categoria, file: file || undefined });
      toast({ title: "Publicação criada! 🕊️" });
      reset();
      onOpenChange(false);
    } catch (err: any) {
      toast({ title: "Erro", description: err.message, variant: "destructive" });
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 5 * 1024 * 1024) {
      toast({ title: "Imagem muito grande. Máximo: 5MB", variant: "destructive" });
      return;
    }
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const insertEmoji = (emoji: string) => {
    const ta = textareaRef.current;
    if (ta) {
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const newText = conteudo.slice(0, start) + emoji + conteudo.slice(end);
      setConteudo(newText);
      setTimeout(() => {
        ta.focus();
        ta.setSelectionRange(start + emoji.length, start + emoji.length);
      }, 0);
    } else {
      setConteudo(conteudo + emoji);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogTrigger asChild>
        <Button className="gap-2 rounded-xl gradient-primary text-white shadow-sm hover:opacity-90">
          <Plus className="h-4 w-4" />Nova publicação
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-2xl max-w-lg p-0 overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-3">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-lg">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              Nova publicação
            </DialogTitle>
          </DialogHeader>
        </div>

        <div className="px-6 pb-6 space-y-5">
          {/* Category chips */}
          <div>
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Categoria</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {categoriaOptions.map((cat) => {
                const Icon = cat.icon;
                const isSelected = categoria === cat.value;
                return (
                  <button
                    key={cat.value}
                    onClick={() => setCategoria(isSelected ? "" : cat.value)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all duration-200 border ${
                      isSelected
                        ? "gradient-primary text-white border-transparent shadow-sm scale-[1.02]"
                        : "bg-muted/40 text-muted-foreground border-border/40 hover:bg-muted/70 hover:border-border/60"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Content */}
          <div className="relative">
            <Label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">O que deseja compartilhar?</Label>
            <Textarea
              ref={textareaRef}
              className="mt-2 min-h-[130px] rounded-xl bg-muted/20 border border-border/50 shadow-sm focus:border-primary focus:ring-1 focus:ring-primary/20 resize-none text-sm leading-relaxed"
              placeholder="Conte uma experiência, compartilhe uma dica, peça ajuda..."
              value={conteudo}
              onChange={(e) => setConteudo(e.target.value)}
              maxLength={MAX_CHARS + 50}
            />
            {/* Bottom toolbar */}
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-1">
                {/* Emoji picker toggle */}
                <button
                  onClick={() => setShowEmojis(!showEmojis)}
                  className={`p-1.5 rounded-lg transition-colors ${showEmojis ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
                  title="Emojis"
                >
                  <SmilePlus className="h-4 w-4" />
                </button>
                {/* Image button */}
                <label
                  className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors cursor-pointer"
                  title="Adicionar imagem"
                >
                  <Camera className="h-4 w-4" />
                  <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFileSelect} />
                </label>
              </div>
              {/* Char counter */}
              <div className="flex items-center gap-2">
                <div className={`text-[11px] font-medium ${isOverLimit ? "text-destructive" : charCount > MAX_CHARS * 0.8 ? "text-amber-500" : "text-muted-foreground"}`}>
                  {charCount}/{MAX_CHARS}
                </div>
                <div className="w-12 h-1.5 rounded-full bg-muted/60 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${isOverLimit ? "bg-destructive" : charCount > MAX_CHARS * 0.8 ? "bg-amber-500" : "bg-primary/60"}`}
                    style={{ width: `${charPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Emoji quick picker */}
            {showEmojis && (
              <div className="flex items-center gap-1 mt-2 p-2 rounded-xl bg-muted/30 border border-border/40 animate-in fade-in-0 slide-in-from-top-1 duration-200">
                {quickEmojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => insertEmoji(emoji)}
                    className="h-8 w-8 rounded-lg hover:bg-muted/60 flex items-center justify-center text-base transition-transform hover:scale-110"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Image preview */}
          {preview && (
            <div className="relative rounded-xl overflow-hidden border border-border/40 shadow-sm animate-in fade-in-0 zoom-in-95 duration-200">
              <img src={preview} alt="Preview" className="w-full max-h-52 object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              <button
                onClick={() => { setFile(null); setPreview(null); }}
                className="absolute top-2 right-2 h-7 w-7 rounded-full bg-black/50 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/70 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="absolute bottom-2 left-2">
                <Badge variant="secondary" className="text-[10px] bg-black/40 backdrop-blur-sm text-white border-0">
                  <ImagePlus className="h-3 w-3 mr-1" />
                  {file?.name}
                </Badge>
              </div>
            </div>
          )}

          {/* Image drop zone (only if no preview) */}
          {!preview && (
            <label className="flex flex-col items-center gap-2 py-5 rounded-xl border-2 border-dashed border-border/40 bg-muted/10 cursor-pointer hover:bg-muted/25 hover:border-primary/30 transition-all duration-200 group">
              <div className="h-10 w-10 rounded-xl bg-muted/40 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                <ImagePlus className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <div className="text-center">
                <span className="text-sm font-medium text-muted-foreground group-hover:text-foreground transition-colors">Adicionar imagem</span>
                <p className="text-[11px] text-muted-foreground/70 mt-0.5">JPG, PNG ou WebP • Máx 5MB</p>
              </div>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleFileSelect} />
            </label>
          )}

          {/* Submit */}
          <Button
            className="w-full h-12 rounded-xl gradient-primary text-white font-semibold text-sm shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-60"
            onClick={handleSubmit}
            disabled={createPost.isPending || !conteudo.trim() || !categoria || isOverLimit}
          >
            {createPost.isPending ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Publicando...</>
            ) : (
              <><Sparkles className="h-4 w-4 mr-2" />Publicar na comunidade</>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
