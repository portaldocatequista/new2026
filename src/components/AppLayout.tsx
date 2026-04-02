import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { BottomNav } from "@/components/BottomNav";
import { GlobalSearch } from "@/components/GlobalSearch";
import { NotificationBell } from "@/components/NotificationBell";
import { GuidedTour } from "@/components/GuidedTour";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { useAuth } from "@/contexts/AuthContext";
import { LogOut, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface AppLayoutProps {
  children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const displayName = user?.user_metadata?.nome
    || user?.user_metadata?.full_name
    || user?.email?.split("@")[0]
    || "Catequista";

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full">
        <div className="hidden md:block">
          <AppSidebar />
        </div>

        <div className="flex-1 flex flex-col min-h-screen">
          <header className="h-14 md:h-16 flex items-center justify-between border-b border-border/60 bg-card/80 backdrop-blur-md px-3 md:px-6 sticky top-0 z-40">
            <div className="flex items-center gap-2 md:gap-3 shrink-0">
              <SidebarTrigger className="hidden md:flex" />
              <div className="flex items-center gap-2 md:hidden">
                <div className="h-7 w-7 rounded-lg gradient-primary flex items-center justify-center shadow-sm">
                  <span className="text-white font-bold text-xs">✝</span>
                </div>
                <span className="font-bold text-xs">Portal</span>
              </div>
            </div>
            <div className="flex-1 flex justify-center px-2 md:px-4 min-w-0">
              <GlobalSearch />
            </div>
            <div className="flex items-center gap-1.5 md:gap-2 shrink-0">
              <NotificationBell />

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="h-8 w-8 md:h-10 md:w-10 rounded-lg md:rounded-xl gradient-primary flex items-center justify-center shadow-sm hover:opacity-90 transition-opacity">
                    <span className="text-xs md:text-sm font-bold text-white">
                      {displayName[0]?.toUpperCase()}
                    </span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 rounded-xl shadow-elevated">
                  <div className="px-3 py-2">
                    <p className="text-sm font-semibold">{displayName}</p>
                    <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate("/perfil")} className="cursor-pointer">
                    <User className="h-4 w-4 mr-2" />
                    Meu Perfil
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={signOut} className="text-destructive focus:text-destructive cursor-pointer">
                    <LogOut className="h-4 w-4 mr-2" />
                    Sair
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </header>

          <main className="flex-1 p-3 md:p-8 pb-24 md:pb-8">
            <div className="hidden md:block">
              <Breadcrumbs />
            </div>
            {children}
          </main>
        </div>

        <BottomNav />
        <GuidedTour />
      </div>
    </SidebarProvider>
  );
}
