import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookOpen,
  CalendarDays,
  MessageCircle,
  ClipboardList,
  Settings,
  UserCircle,
  Trophy,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useUserRole } from "@/hooks/useUserRole";
import { TourTriggerButton } from "@/components/GuidedTour";

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";

const menuItems = [
  { title: "Início", url: "/", icon: LayoutDashboard },
  { title: "Turmas", url: "/turmas", icon: Users },
  { title: "Catequizandos", url: "/catequizandos", icon: UserCheck },
  { title: "Materiais", url: "/materiais", icon: BookOpen },
  { title: "Encontros", url: "/encontros", icon: CalendarDays },
  { title: "Organização", url: "/organizacao", icon: ClipboardList },
  { title: "Comunidade", url: "/comunidade", icon: MessageCircle },
  { title: "Conquistas", url: "/conquistas", icon: Trophy },
  { title: "Meu Perfil", url: "/perfil", icon: UserCircle },
];

const adminItems = [
  { title: "Admin", url: "/admin", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const { isAdmin } = useUserRole();

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="p-4 pb-6">
        {!collapsed ? (
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl gradient-primary flex items-center justify-center shrink-0 shadow-sm">
              <span className="text-white font-bold text-lg">✝</span>
            </div>
            <div>
              <p className="text-sm font-bold leading-tight text-sidebar-foreground">Portal do</p>
              <p className="text-sm font-bold leading-tight text-sidebar-primary">Catequista</p>
            </div>
          </div>
        ) : (
          <div className="h-10 w-10 rounded-2xl gradient-primary flex items-center justify-center mx-auto shadow-sm">
            <span className="text-white font-bold text-lg">✝</span>
          </div>
        )}
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-sidebar-foreground/40 uppercase text-[10px] tracking-widest font-semibold">
            Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink
                      to={item.url}
                      end={item.url === "/"}
                      className="hover:bg-sidebar-accent transition-all duration-200 rounded-xl text-sidebar-foreground/70 hover:text-sidebar-foreground"
                      activeClassName="bg-sidebar-accent text-sidebar-primary font-semibold"
                    >
                      <item.icon className="h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {isAdmin && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-sidebar-foreground/40 uppercase text-[10px] tracking-widest font-semibold">
              Sistema
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {adminItems.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild>
                      <NavLink
                        to={item.url}
                        className="hover:bg-sidebar-accent transition-all duration-200 rounded-xl text-sidebar-foreground/70 hover:text-sidebar-foreground"
                        activeClassName="bg-sidebar-accent text-sidebar-primary font-semibold"
                      >
                        <item.icon className="h-4 w-4" />
                        {!collapsed && <span>{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-4 space-y-2">
        {!collapsed && <TourTriggerButton />}
        {!collapsed && (
          <p className="text-[10px] text-sidebar-foreground/30 text-center tracking-wide">
            © 2026 Portal do Catequista
          </p>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
