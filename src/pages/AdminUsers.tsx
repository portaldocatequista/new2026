import { useState } from "react";
import { PageTransition } from "@/components/motion";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, Search, ShieldCheck, Shield, User, Pencil, ChevronDown } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import type { AppRole } from "@/hooks/useUserRole";
import { EditUserDialog } from "@/components/EditUserDialog";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface UserWithRole {
  id: string;
  nome: string | null;
  avatar_url: string | null;
  email: string | null;
  created_at: string;
  role: string;
  plan_type: string;
  plan_expires_at: string | null;
}

function useAdminUsers() {
  return useQuery({
    queryKey: ["admin-users"],
    queryFn: async () => {
      return api.get("/users");
    },
  });
}

function useSetUserPlan() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, planType }: { userId: string; planType: string }) => {
      const now = new Date();
      let expiresAt: Date;
      
      if (planType === "mensal") {
        expiresAt = new Date(now.getTime() + 31 * 24 * 60 * 60 * 1000);
      } else if (planType === "semestral") {
        expiresAt = new Date(now);
        expiresAt.setMonth(now.getMonth() + 6);
      } else if (planType === "anual") {
        expiresAt = new Date(now);
        expiresAt.setFullYear(now.getFullYear() + 1);
      } else {
        return api.put(`/users/${userId}`, { plan_type: "none", plan_expires_at: null });
      }
      
      return api.put(`/users/${userId}`, { 
        plan_type: planType, 
        plan_expires_at: expiresAt.toISOString() 
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("Plano atualizado com sucesso");
    },
    onError: (e: any) => toast.error(e.message || "Erro ao atualizar plano"),
  });
}

function useSetUserRole() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      return api.put(`/users/${userId}`, { role });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin-users"] });
      toast.success("Role atualizada com sucesso");
    },
    onError: (e: any) => toast.error(e.message || "Erro ao atualizar role"),
  });
}

export default function AdminUsers() {
  const { data: users, isLoading } = useAdminUsers();
  const setRole = useSetUserRole();
  const [search, setSearch] = useState("");
  const [editingUser, setEditingUser] = useState<UserWithRole | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const filtered = (users || []).filter(
    (u) =>
      (u.nome || "").toLowerCase().includes(search.toLowerCase()) ||
      (u.email || "").toLowerCase().includes(search.toLowerCase()) ||
      u.id.includes(search)
  );

  const handleEdit = (user: UserWithRole) => {
    setEditingUser(user);
    setEditOpen(true);
  };

  return (
    <PageTransition>
      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <PageHeader
          title="Gestão de Usuários"
          description={`${users?.length || 0} catequistas cadastradas`}
          icon={Users}
          gradient="from-primary to-primary/70"
        />

        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por nome ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <Card className="border-0 shadow-card">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Usuária</TableHead>
                  <TableHead>Cadastro</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Plano</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading
                  ? Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        <TableCell><Skeleton className="h-8 w-40" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-36" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-28 ml-auto" /></TableCell>
                      </TableRow>
                    ))
                  : filtered.map((u) => {
                      const isExpired = u.plan_expires_at && new Date(u.plan_expires_at) < new Date();
                      return (
                        <TableRow key={u.id}>
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={u.avatar_url || undefined} />
                                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                  {(u.nome || "?")[0]}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex flex-col">
                                <span className="font-medium text-sm">{u.nome || "Sem nome"}</span>
                                <span className="text-xs text-muted-foreground">{u.email || "—"}</span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {new Date(u.created_at).toLocaleDateString("pt-BR")}
                          </TableCell>
                          <TableCell>
                            {u.role === "admin" ? (
                              <Badge className="gap-1 text-xs">
                                <ShieldCheck className="h-3 w-3" />Admin
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="text-xs text-muted-foreground gap-1">
                                <User className="h-3 w-3" />Usuário
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col gap-1">
                              <Badge 
                                variant={isExpired ? "destructive" : "secondary"} 
                                className="text-[10px] uppercase w-fit"
                              >
                                {u.plan_type || "Nenhum"}
                                {isExpired && " (EXPIRADO)"}
                              </Badge>
                              {u.plan_expires_at && (
                                <span className="text-[10px] text-muted-foreground">
                                  Até {new Date(u.plan_expires_at).toLocaleDateString("pt-BR")}
                                </span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button size="sm" variant="outline" className="h-8 text-xs gap-1">
                                    <ChevronDown className="h-3 w-3" /> Plano
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="rounded-xl w-48">
                                  <DropdownMenuItem onClick={() => useSetUserPlan().mutate({ userId: u.id, planType: "mensal" })}>
                                    Mensal (31 dias)
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => useSetUserPlan().mutate({ userId: u.id, planType: "semestral" })}>
                                    Semestral (6 meses)
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => useSetUserPlan().mutate({ userId: u.id, planType: "anual" })}>
                                    Anual (1 ano)
                                  </DropdownMenuItem>
                                  <DropdownMenuItem 
                                    className="text-destructive font-bold"
                                    onClick={() => useSetUserPlan().mutate({ userId: u.id, planType: "none" })}
                                  >
                                    Remover Acesso
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>

                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button size="sm" variant="ghost" className="h-8 text-xs gap-1">
                                    <Shield className="h-3 w-3" /> Cargo
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="rounded-xl w-40">
                                  <DropdownMenuItem onClick={() => useSetUserRole().mutate({ userId: u.id, role: "admin" })}>
                                    Tornar Admin
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => useSetUserRole().mutate({ userId: u.id, role: "user" })}>
                                    Tornar Usuário
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
              </TableBody>
            </Table>
            {!isLoading && filtered.length === 0 && (
              <p className="text-center text-muted-foreground text-sm py-8">Nenhuma usuária encontrada.</p>
            )}
          </CardContent>
        </Card>
      </div>

      <EditUserDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        user={editingUser}
      />
    </PageTransition>
  );
}
