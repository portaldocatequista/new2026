import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Eye, EyeOff, Sparkles, UserPlus } from "lucide-react";

export default function Cadastro() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome || !email || !password) {
      toast({ title: "Preencha todos os campos", variant: "destructive" });
      return;
    }
    if (password.length < 6) {
      toast({ title: "A senha deve ter pelo menos 6 caracteres", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/register", { email, password, nome });
      toast({
        title: "Conta criada com sucesso! 🎉",
        description: "Você já pode fazer login.",
      });
      navigate("/login");
    } catch (error: any) {
      toast({ title: "Erro ao criar conta", description: error.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel - decorative */}
      <div className="hidden lg:flex lg:w-1/2 gradient-hero relative overflow-hidden items-center justify-center p-12">
        <div className="absolute top-20 -left-16 w-64 h-64 rounded-full bg-white/5 blur-sm" />
        <div className="absolute bottom-32 right-10 w-48 h-48 rounded-full bg-white/5 blur-sm" />
        <div className="absolute top-1/2 left-1/3 w-32 h-32 rounded-full bg-white/3" />

        <div className="relative z-10 max-w-md text-center space-y-6">
          <div className="h-20 w-20 rounded-3xl gradient-primary flex items-center justify-center mx-auto shadow-elevated">
            <span className="text-white font-bold text-4xl">✝</span>
          </div>
          <h1 className="font-display text-4xl font-bold text-white leading-tight">
            Portal do<br />Catequista
          </h1>
          <p className="text-white/70 text-lg leading-relaxed">
            Junte-se a milhares de catequistas que já organizam seus encontros e turmas com mais facilidade.
          </p>
          <div className="flex items-center justify-center gap-2 text-white/50 text-sm pt-4">
            <Sparkles className="h-4 w-4" />
            <span>Crie sua conta gratuita</span>
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex-1 flex items-center justify-center bg-background px-6 py-12">
        <div className="w-full max-w-sm space-y-8">
          {/* Mobile logo */}
          <div className="text-center lg:hidden">
            <div className="h-16 w-16 rounded-2xl gradient-primary flex items-center justify-center mx-auto mb-4 shadow-elevated">
              <span className="text-white font-bold text-3xl">✝</span>
            </div>
            <h1 className="font-display text-3xl font-bold">Portal do Catequista</h1>
            <p className="text-muted-foreground mt-2">Crie sua conta para começar</p>
          </div>

          {/* Desktop heading */}
          <div className="hidden lg:block">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <UserPlus className="h-6 w-6 text-primary" />
              Criar sua conta
            </h2>
            <p className="text-muted-foreground mt-1">Junte-se ao Portal do Catequista</p>
          </div>

          <form onSubmit={handleSignUp} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="nome" className="form-label">Seu nome</Label>
              <Input
                id="nome"
                placeholder="Como quer ser chamada"
                className="form-input"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                autoComplete="name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email" className="form-label">E-mail</Label>
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                className="form-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="form-label">Senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Mínimo 6 caracteres"
                  className="form-input pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              className="w-full h-12 rounded-xl gradient-primary text-white font-semibold text-base shadow-elevated hover:opacity-90 transition-all"
              disabled={loading}
            >
              {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Criar conta
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Já tem uma conta?{" "}
            <Link to="/login" className="text-primary font-semibold hover:text-primary/80 transition-colors">
              Entrar
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
