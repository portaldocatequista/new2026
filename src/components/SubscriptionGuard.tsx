import React from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Lock } from "lucide-react";
import { Link } from "react-router-dom";

interface SubscriptionGuardProps {
  children: React.ReactNode;
  isPublic?: boolean;
}

export function SubscriptionGuard({ children, isPublic = false }: SubscriptionGuardProps) {
  const { data: user, isLoading } = useQuery({
    queryKey: ["auth-me"],
    queryFn: () => api.get("/auth/me").then(res => res.user),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  if (isLoading) return null; // Or a skeleton

  // Admins always have access
  if (user?.role === "admin") return <>{children}</>;

  const isExpired = user?.plan_expires_at && new Date(user.plan_expires_at) < new Date();
  const hasNoPlan = !user?.plan_type || user.plan_type === "none";

  if (!isPublic && (isExpired || hasNoPlan)) {
    return (
      <div className="flex items-center justify-center min-vh-100 p-4">
        <Card className="max-w-md w-full border-2 border-primary/20 shadow-xl overflow-hidden glass">
          <CardHeader className="bg-primary/5 text-center pb-2">
            <div className="mx-auto bg-primary/10 p-3 rounded-full w-fit mb-2">
              <Lock className="h-8 w-8 text-primary animate-pulse" />
            </div>
            <CardTitle className="text-xl font-bold">Acesso Restrito</CardTitle>
          </CardHeader>
          <CardContent className="p-6 text-center space-y-4">
            <div className="flex items-center justify-center gap-2 text-primary bg-primary/5 p-3 rounded-lg">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-semibold">Sua assinatura expirou</span>
            </div>
            
            <p className="text-muted-foreground">
              Para continuar utilizando todas as funcionalidades do Portal Catequista, 
              você precisa renovar seu plano.
            </p>

            <div className="grid gap-2 pt-4">
              <Button asChild className="w-full font-bold shadow-lg shadow-primary/20">
                <a href="https://wa.me/55..." target="_blank" rel="noopener noreferrer">
                  Renovar Assinatura agora
                </a>
              </Button>
              <Button asChild variant="ghost" className="w-full">
                <Link to="/perfil">Ver meu perfil</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
