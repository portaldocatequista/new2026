import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookOpen,
  CalendarDays,
  MoreHorizontal,
  MessageCircle,
  ClipboardList,
  X,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useLocation } from "react-router-dom";

const mainItems = [
  { title: "Início", url: "/", icon: LayoutDashboard },
  { title: "Turmas", url: "/turmas", icon: Users },
  { title: "Materiais", url: "/materiais", icon: BookOpen },
  { title: "Agenda", url: "/organizacao", icon: CalendarDays },
];

const moreItems = [
  { title: "Catequizandos", url: "/catequizandos", icon: UserCheck },
  { title: "Encontros", url: "/encontros", icon: CalendarDays },
  { title: "Organização", url: "/organizacao", icon: ClipboardList },
  { title: "Comunidade", url: "/comunidade", icon: MessageCircle },
];

export function BottomNav() {
  const [showMore, setShowMore] = useState(false);
  const location = useLocation();
  const isMoreActive = moreItems.some((item) => location.pathname === item.url);

  return (
    <>
      {showMore && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setShowMore(false)}>
          <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" />
          <div className="absolute bottom-20 left-4 right-4 glass rounded-2xl shadow-elevated p-5 animate-in slide-in-from-bottom-4 duration-200 border border-border/50">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm font-bold">Mais opções</span>
              <button onClick={() => setShowMore(false)} className="p-1.5 rounded-xl hover:bg-muted transition-colors">
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {moreItems.map((item) => (
                <NavLink
                  key={item.title}
                  to={item.url}
                  className="flex flex-col items-center gap-2 p-3.5 rounded-2xl text-muted-foreground text-xs font-medium transition-all duration-200 hover:bg-muted"
                  activeClassName="text-primary font-semibold bg-primary/10"
                >
                  <item.icon className="h-5 w-5" />
                  <span>{item.title}</span>
                </NavLink>
              ))}
            </div>
          </div>
        </div>
      )}

      <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-xl border-t border-border/50 md:hidden safe-area-bottom shadow-[0_-2px_10px_hsl(0_0%_0%/0.05)]">
        <div className="flex items-center justify-around h-[60px] px-1">
          {mainItems.map((item) => {
            const isActive = item.url === "/" 
              ? location.pathname === "/" 
              : location.pathname.startsWith(item.url);
            return (
              <NavLink
                key={item.title}
                to={item.url}
                end={item.url === "/"}
                className="flex flex-col items-center gap-1 text-muted-foreground text-[11px] font-medium transition-all duration-200 px-3 py-2 rounded-2xl min-w-[60px] relative"
                activeClassName="text-primary font-bold"
              >
                <div className="relative">
                  <item.icon className="h-5 w-5" />
                  {isActive && (
                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-primary" />
                  )}
                </div>
                <span>{item.title}</span>
              </NavLink>
            );
          })}
          <button
            onClick={() => setShowMore(!showMore)}
            className={`flex flex-col items-center gap-1 text-[11px] font-medium transition-all duration-200 px-3 py-2 rounded-2xl min-w-[60px] relative ${
              isMoreActive ? "text-primary font-bold" : "text-muted-foreground"
            }`}
          >
            <div className="relative">
              <MoreHorizontal className="h-5 w-5" />
              {isMoreActive && (
                <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-primary" />
              )}
            </div>
            <span>Mais</span>
          </button>
        </div>
      </nav>
    </>
  );
}
