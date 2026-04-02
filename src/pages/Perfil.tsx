import { useState, useRef } from "react";
import { PageTransition, StaggerContainer, StaggerItem } from "@/components/motion";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useAuth } from "@/contexts/AuthContext";
import { useProfile, useUpdateProfile, uploadAvatar } from "@/hooks/useProfile";
import { useToast } from "@/hooks/use-toast";
import {
  User,
  Camera,
  Church,
  MapPin,
  Phone,
  Mail,
  Clock,
  Save,
  LogOut,
  KeyRound,
  Loader2,
} from "lucide-react";
import { api } from "@/lib/api";

export default function Perfil() {
  const { user, signOut } = useAuth();
  const { data: profile, isLoading } = useProfile();
  const updateProfile = useUpdateProfile();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Merge profile data with local form edits
  const getValue = (key: string) => form[key] ?? (profile as any)?.[key] ?? "";

  const handleChange = (key: string, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProfile.mutateAsync({
        nome: getValue("nome") || null,
        paroquia: getValue("paroquia") || null,
        diocese: getValue("diocese") || null,
        cidade: getValue("cidade") || null,
        estado: getValue("estado") || null,
        telefone: getValue("telefone") || null,
        bio: getValue("bio") || null,
        tempo_catequese: getValue("tempo_catequese") || null,
        genero: (getValue("genero") as "masculino" | "feminino") || null,
      });
      setForm({});
      toast({ title: "Perfil atualizado!", description: "Suas informações foram salvas." });
    } catch {
      toast({ title: "Erro ao salvar", description: "Tente novamente.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;
    setUploading(true);
    try {
      const url = await uploadAvatar(user.id, file);
      await updateProfile.mutateAsync({ avatar_url: url });
      toast({ title: "Foto atualizada!" });
    } catch {
      toast({ title: "Erro ao enviar foto", variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!user?.email) return;
    try {
      await api.post("/auth/forgot-password", { email: user.email });
      toast({ title: "E-mail enviado!", description: "Verifique sua caixa de entrada para redefinir a senha." });
    } catch (error: any) {
      toast({ title: "Erro", description: error.message, variant: "destructive" });
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const avatarUrl = profile?.avatar_url;
  const initials = (getValue("nome") || user?.email || "C")[0]?.toUpperCase();

  return (
    <PageTransition>
      <div className="space-y-6 max-w-3xl mx-auto">
        <PageHeader
          title="Meu Perfil"
          description="Gerencie suas informações pessoais e configurações"
          icon={User}
          gradient="from-primary to-primary/60"
        />

        <StaggerContainer className="space-y-5">
          {/* Avatar + Info Card */}
          <StaggerItem>
            <Card className="form-card overflow-hidden">
              <CardContent className="p-6">
                <div className="flex flex-col sm:flex-row items-center gap-5">
                  {/* Avatar */}
                  <div className="relative group">
                    <div className="h-24 w-24 rounded-2xl overflow-hidden shadow-md bg-muted flex items-center justify-center">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt="Avatar" className="h-full w-full object-cover" />
                      ) : (
                        <span className="text-3xl font-bold text-primary">{initials}</span>
                      )}
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="absolute inset-0 rounded-2xl bg-foreground/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    >
                      {uploading ? (
                        <Loader2 className="h-5 w-5 animate-spin text-white" />
                      ) : (
                        <Camera className="h-5 w-5 text-white" />
                      )}
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarUpload}
                    />
                  </div>

                  <div className="text-center sm:text-left flex-1">
                    <h2 className="text-xl font-bold">{getValue("nome") || "Catequista"}</h2>
                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                    {getValue("paroquia") && (
                      <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1.5 justify-center sm:justify-start">
                        <Church className="h-3.5 w-3.5" />
                        {getValue("paroquia")}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>

          {/* Personal Info */}
          <StaggerItem>
            <Card className="form-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <User className="h-4 w-4 text-primary" />
                  Informações Pessoais
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="nome" className="form-label">Nome completo</Label>
                    <Input
                      id="nome"
                      value={getValue("nome")}
                      onChange={(e) => handleChange("nome", e.target.value)}
                      placeholder="Seu nome"
                      className="form-input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="genero" className="form-label">Gênero</Label>
                    <div className="flex gap-2">
                      {[
                        { value: "feminino", label: "Feminino", emoji: "👩" },
                        { value: "masculino", label: "Masculino", emoji: "👨" },
                      ].map((opt) => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => handleChange("genero", opt.value)}
                          className={`flex-1 flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-sm font-medium transition-all ${
                            getValue("genero") === opt.value
                              ? "border-primary bg-primary/10 text-primary ring-1 ring-primary/20"
                              : "border-border bg-card text-muted-foreground hover:border-primary/40"
                          }`}
                        >
                          <span>{opt.emoji}</span>
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="telefone" className="form-label">Telefone</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="telefone"
                        value={getValue("telefone")}
                        onChange={(e) => handleChange("telefone", e.target.value)}
                        placeholder="(00) 00000-0000"
                        className="form-input pl-9"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="tempo_catequese" className="form-label">Tempo de catequese</Label>
                    <Input
                      id="tempo_catequese"
                      value={getValue("tempo_catequese")}
                      onChange={(e) => handleChange("tempo_catequese", e.target.value)}
                      placeholder="Ex: 5 anos"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="bio" className="form-label">Sobre mim</Label>
                  <Textarea
                    id="bio"
                    value={getValue("bio")}
                    onChange={(e) => handleChange("bio", e.target.value)}
                    placeholder="Conte um pouco sobre você e sua caminhada na catequese..."
                    rows={3}
                    className="form-textarea"
                  />
                </div>

              </CardContent>
            </Card>
          </StaggerItem>

          {/* Parish Info */}
          <StaggerItem>
            <Card className="form-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Church className="h-4 w-4 text-primary" />
                  Paróquia e Localização
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="paroquia" className="form-label">Paróquia</Label>
                    <Input
                      id="paroquia"
                      value={getValue("paroquia")}
                      onChange={(e) => handleChange("paroquia", e.target.value)}
                      placeholder="Nome da paróquia"
                      className="form-input"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="diocese" className="form-label">Diocese</Label>
                    <Input
                      id="diocese"
                      value={getValue("diocese")}
                      onChange={(e) => handleChange("diocese", e.target.value)}
                      placeholder="Nome da diocese"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="cidade" className="form-label">Cidade</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="cidade"
                        value={getValue("cidade")}
                        onChange={(e) => handleChange("cidade", e.target.value)}
                        placeholder="Sua cidade"
                        className="form-input pl-9"
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="estado" className="form-label">Estado</Label>
                    <Input
                      id="estado"
                      value={getValue("estado")}
                      onChange={(e) => handleChange("estado", e.target.value)}
                      placeholder="UF"
                      className="form-input"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>

          {/* Account Info */}
          <StaggerItem>
            <Card className="form-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary" />
                  Conta e Segurança
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="form-label">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input value={user?.email || ""} disabled className="form-input pl-9 opacity-60" />
                  </div>
                  <p className="text-xs text-muted-foreground">O e-mail não pode ser alterado.</p>
                </div>

                <Separator />

                <div className="flex flex-col sm:flex-row gap-3">
                  <Button variant="outline" onClick={handleResetPassword} className="gap-2 h-11 rounded-xl">
                    <KeyRound className="h-4 w-4" />
                    Alterar senha
                  </Button>
                  <Button variant="outline" onClick={signOut} className="gap-2 h-11 rounded-xl text-destructive hover:text-destructive">
                    <LogOut className="h-4 w-4" />
                    Sair da conta
                  </Button>
                </div>
              </CardContent>
            </Card>
          </StaggerItem>

          {/* Save Button */}
          <StaggerItem>
            <div className="flex justify-end">
              <Button
                onClick={handleSave}
                disabled={saving || Object.keys(form).length === 0}
                className="gap-2 px-8 h-12 rounded-xl gradient-primary text-white font-semibold shadow-elevated hover:opacity-90 transition-all"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                Salvar alterações
              </Button>
            </div>
          </StaggerItem>
        </StaggerContainer>
      </div>
    </PageTransition>
  );
}
