import { lazy, Suspense } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AdminRoute } from "@/components/AdminRoute";
import { AppLayout } from "@/components/AppLayout";
import { SubscriptionGuard } from "@/components/SubscriptionGuard";
import { Skeleton } from "@/components/ui/skeleton";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import EsqueciSenha from "./pages/EsqueciSenha";
import ResetPassword from "./pages/ResetPassword";
import NotFound from "./pages/NotFound";

// Lazy load heavy pages
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Turmas = lazy(() => import("./pages/Turmas"));
const TurmaDetail = lazy(() => import("./pages/TurmaDetail"));
const Materiais = lazy(() => import("./pages/Materiais"));
const MaterialDetail = lazy(() => import("./pages/MaterialDetail"));
const Encontros = lazy(() => import("./pages/Encontros"));
const Organizacao = lazy(() => import("./pages/Organizacao"));
const Comunidade = lazy(() => import("./pages/Comunidade"));
const Admin = lazy(() => import("./pages/Admin"));
const AdminMateriais = lazy(() => import("./pages/AdminMateriais"));
const AdminMetricas = lazy(() => import("./pages/AdminMetricas"));
const AdminUsers = lazy(() => import("./pages/AdminUsers"));
const AdminComunidade = lazy(() => import("./pages/AdminComunidade"));
const Perfil = lazy(() => import("./pages/Perfil"));
const Conquistas = lazy(() => import("./pages/Conquistas"));
const CatequizandosPage = lazy(() => import("./pages/Catequizandos"));

function PageFallback() {
  return (
    <div className="space-y-4 p-6 max-w-5xl mx-auto">
      <Skeleton className="h-32 w-full rounded-xl" />
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
        <Skeleton className="h-24 rounded-xl" />
      </div>
      <Skeleton className="h-48 w-full rounded-xl" />
    </div>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 2, // 2 min — avoid refetching on every mount/focus
      gcTime: 1000 * 60 * 10,   // 10 min cache
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/cadastro" element={<Cadastro />} />
            <Route path="/esqueci-senha" element={<EsqueciSenha />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Protected routes */}
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <AppLayout>
                    <Suspense fallback={<PageFallback />}>
                    <Routes>
                      <Route path="/" element={<SubscriptionGuard><Dashboard /></SubscriptionGuard>} />
                      <Route path="/turmas" element={<SubscriptionGuard><Turmas /></SubscriptionGuard>} />
                      <Route path="/turmas/:id" element={<SubscriptionGuard><TurmaDetail /></SubscriptionGuard>} />
                      <Route path="/catequizandos" element={<SubscriptionGuard><CatequizandosPage /></SubscriptionGuard>} />
                      <Route path="/materiais" element={<SubscriptionGuard><Materiais /></SubscriptionGuard>} />
                      <Route path="/materiais/:id" element={<SubscriptionGuard><MaterialDetail /></SubscriptionGuard>} />
                      <Route path="/encontros" element={<SubscriptionGuard><Encontros /></SubscriptionGuard>} />
                      <Route path="/organizacao" element={<SubscriptionGuard><Organizacao /></SubscriptionGuard>} />
                      <Route path="/comunidade" element={<Comunidade />} />
                      <Route path="/conquistas" element={<Conquistas />} />
                      <Route path="/perfil" element={<Perfil />} />
                      <Route path="/admin" element={<AdminRoute><Admin /></AdminRoute>} />
                      <Route path="/admin/materiais" element={<AdminRoute><AdminMateriais /></AdminRoute>} />
                      <Route path="/admin/metricas" element={<AdminRoute><AdminMetricas /></AdminRoute>} />
                      <Route path="/admin/usuarios" element={<AdminRoute><AdminUsers /></AdminRoute>} />
                      <Route path="/admin/comunidade" element={<AdminRoute><AdminComunidade /></AdminRoute>} />
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                    </Suspense>
                  </AppLayout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
