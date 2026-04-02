import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Eye, EyeOff, Sparkles } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { setSession } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast({ title: "Preencha todos os campos", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const session = await api.post("/auth/login", { email, password });
      setSession(session);
      navigate("/");
    } catch (error: any) {
      toast({
        title: "Erro ao entrar",
        description: error.message || "E-mail ou senha incorretos",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left panel - decorative */}
      <div className="hidden lg:flex lg:w-1/2 gradient-hero relative overflow-hidden items-center justify-center p-12">
        {/* Decorative circles */}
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
            Sua plataforma completa para organizar encontros, gerenciar turmas e compartilhar a fé.
          </p>
          <div className="flex items-center justify-center gap-2 text-white/50 text-sm pt-4">
            <Sparkles className="h-4 w-4" />
            <span>Feito com amor para catequistas</span>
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
            <p className="text-muted-foreground mt-2">Entre na sua conta para continuar</p>
          </div>

          {/* Desktop heading */}
          <div className="hidden lg:block">
            <h2 className="text-2xl font-bold">Bem-vinda de volta! 🕊️</h2>
            <p className="text-muted-foreground mt-1">Entre na sua conta para continuar</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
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
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="form-label">Senha</Label>
                <Link to="/esqueci-senha" className="text-xs text-primary hover:text-primary/80 transition-colors">
                  Esqueci minha senha
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="form-input pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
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
              Entrar
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground">
            Ainda não tem conta?{" "}
            <Link to="/cadastro" className="text-primary font-semibold hover:text-primary/80 transition-colors">
              Criar conta
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
