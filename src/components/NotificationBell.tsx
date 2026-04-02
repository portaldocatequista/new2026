import { useState } from "react";
import {
  Bell, Check, CheckCheck, Heart, MessageSquare, CalendarDays, Users,
  Loader2, AlertTriangle, Gift, Megaphone, BookOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotificacoes, useUnreadCount, useMarkAsRead, useMarkAllAsRead, Notificacao } from "@/hooks/useNotificacoes";
import { useNavigate } from "react-router-dom";

const TIPO_CONFIG: Record<string, { icon: any; color: string; label: string; priority: "high" | "medium" | "low" }> = {
  presenca_baixa: { icon: AlertTriangle, color: "bg-destructive/15 text-destructive", label: "Presença", priority: "high" },
  aniversario: { icon: Gift, color: "bg-secondary/15 text-secondary", label: "Aniversário", priority: "medium" },
  evento: { icon: CalendarDays, color: "bg-primary/15 text-primary", label: "Evento", priority: "medium" },
  aviso: { icon: Megaphone, color: "bg-accent/15 text-accent-foreground", label: "Aviso", priority: "medium" },
  curtida: { icon: Heart, color: "bg-destructive/10 text-destructive", label: "Curtida", priority: "low" },
  comentario: { icon: MessageSquare, color: "bg-primary/10 text-primary", label: "Comentário", priority: "low" },
  turma: { icon: Users, color: "bg-primary/15 text-primary", label: "Turma", priority: "medium" },
  material: { icon: BookOpen, color: "bg-secondary/10 text-secondary", label: "Material", priority: "low" },
  geral: { icon: Bell, color: "bg-muted text-muted-foreground", label: "Geral", priority: "low" },
};

function timeAgo(dateStr: string): string {
  const now = new Date();
  const date = new Date(dateStr);
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "agora";
  if (diffMin < 60) return `${diffMin}min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `${diffH}h`;
  const diffD = Math.floor(diffH / 24);
  if (diffD < 7) return `${diffD}d`;
  return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" });
}

function getPriorityOrder(tipo: string): number {
  const config = TIPO_CONFIG[tipo] || TIPO_CONFIG.geral;
  return config.priority === "high" ? 0 : config.priority === "medium" ? 1 : 2;
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const { data: notificacoes, isLoading } = useNotificacoes();
  const { data: unreadCount } = useUnreadCount();
  const markAsRead = useMarkAsRead();
  const markAllAsRead = useMarkAllAsRead();
  const navigate = useNavigate();

  // Sort by priority then by date
  const sortedNotifications = [...(notificacoes || [])].sort((a, b) => {
    if (!a.lida && b.lida) return -1;
    if (a.lida && !b.lida) return 1;
    const priorityDiff = getPriorityOrder(a.tipo) - getPriorityOrder(b.tipo);
    if (priorityDiff !== 0) return priorityDiff;
    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  });

  const handleClick = (notif: Notificacao) => {
    if (!notif.lida) {
      markAsRead.mutate(notif.id);
    }
    if (notif.link) {
      navigate(notif.link);
      setOpen(false);
    }
  };

  const hasHighPriority = sortedNotifications.some(
    (n) => !n.lida && (TIPO_CONFIG[n.tipo]?.priority === "high")
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="h-10 w-10 rounded-xl flex items-center justify-center hover:bg-muted transition-colors duration-200 relative">
          <Bell className="h-[18px] w-[18px] text-muted-foreground" />
          {(unreadCount ?? 0) > 0 && (
            <span className={`absolute top-1 right-1 h-4 min-w-4 px-1 rounded-full text-white text-[10px] font-bold flex items-center justify-center animate-in zoom-in-50 duration-200 ${
              hasHighPriority ? "bg-destructive" : "bg-primary"
            }`}>
              {unreadCount! > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 sm:w-96 p-0 rounded-xl shadow-elevated">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border/50">
          <h3 className="text-sm font-bold">Notificações</h3>
          {(unreadCount ?? 0) > 0 && (
            <Button
              size="sm"
              variant="ghost"
              className="text-xs h-7 rounded-lg"
              onClick={() => markAllAsRead.mutate()}
              disabled={markAllAsRead.isPending}
            >
              <CheckCheck className="h-3.5 w-3.5 mr-1" />
              Marcar todas
            </Button>
          )}
        </div>
        <ScrollArea className="max-h-80">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-5 w-5 animate-spin text-primary" />
            </div>
          ) : sortedNotifications.length > 0 ? (
            <div className="py-1">
              {sortedNotifications.map((notif) => {
                const config = TIPO_CONFIG[notif.tipo] || TIPO_CONFIG.geral;
                const Icon = config.icon;
                const isHigh = config.priority === "high" && !notif.lida;

                return (
                  <button
                    key={notif.id}
                    onClick={() => handleClick(notif)}
                    className={`w-full flex items-start gap-3 px-4 py-3 text-left hover:bg-muted/40 transition-colors ${
                      isHigh ? "bg-destructive/5 border-l-2 border-l-destructive" :
                      !notif.lida ? "bg-primary/5" : ""
                    }`}
                  >
                    <div className={`h-8 w-8 rounded-xl flex items-center justify-center shrink-0 ${
                      !notif.lida ? config.color : "bg-muted"
                    }`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <Badge
                          variant="secondary"
                          className={`text-[8px] rounded-md px-1.5 py-0 h-4 ${
                            isHigh ? "bg-destructive/15 text-destructive" : ""
                          }`}
                        >
                          {config.label}
                        </Badge>
                        <span className="text-[10px] text-muted-foreground/70">{timeAgo(notif.created_at)}</span>
                      </div>
                      <p className={`text-xs leading-snug ${!notif.lida ? "font-semibold" : "text-muted-foreground"}`}>
                        {notif.titulo}
                      </p>
                      {notif.mensagem && (
                        <p className="text-[11px] text-muted-foreground truncate mt-0.5">{notif.mensagem}</p>
                      )}
                    </div>
                    {!notif.lida && (
                      <div className={`h-2 w-2 rounded-full shrink-0 mt-2 ${
                        isHigh ? "bg-destructive" : "bg-primary"
                      }`} />
                    )}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="h-12 w-12 rounded-2xl bg-muted/50 flex items-center justify-center mb-3">
                <Bell className="h-6 w-6 text-muted-foreground/40" />
              </div>
              <p className="text-xs text-muted-foreground font-medium">Nenhuma notificação</p>
              <p className="text-[10px] text-muted-foreground/60 mt-0.5">
                Você será avisada sobre eventos, presença e novidades
              </p>
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
