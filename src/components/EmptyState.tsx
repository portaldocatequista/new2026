import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { motion } from "framer-motion";

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionHref?: string;
  gradient?: string;
  illustration?: "books" | "people" | "calendar" | "chat" | "search";
  children?: React.ReactNode;
}

function FloatingIllustration({ type }: { type: string }) {
  const illustrations: Record<string, React.ReactNode> = {
    books: (
      <svg viewBox="0 0 120 120" className="w-28 h-28" fill="none">
        <motion.g animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
          <rect x="20" y="50" width="22" height="50" rx="3" fill="hsl(var(--primary))" opacity="0.2" />
          <rect x="26" y="45" width="22" height="55" rx="3" fill="hsl(var(--primary))" opacity="0.35" />
          <rect x="50" y="40" width="22" height="60" rx="3" fill="hsl(var(--secondary))" opacity="0.3" />
          <rect x="74" y="48" width="22" height="52" rx="3" fill="hsl(var(--accent))" opacity="0.25" />
        </motion.g>
        <motion.circle cx="85" cy="30" r="8" fill="hsl(var(--secondary))" opacity="0.4" animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 2, repeat: Infinity }} />
        <motion.circle cx="30" cy="35" r="5" fill="hsl(var(--accent))" opacity="0.3" animate={{ scale: [1, 1.3, 1] }} transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }} />
      </svg>
    ),
    people: (
      <svg viewBox="0 0 120 120" className="w-28 h-28" fill="none">
        <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
          <circle cx="40" cy="45" r="14" fill="hsl(var(--primary))" opacity="0.2" />
          <circle cx="40" cy="45" r="10" fill="hsl(var(--primary))" opacity="0.3" />
          <rect x="28" y="62" width="24" height="28" rx="12" fill="hsl(var(--primary))" opacity="0.2" />
        </motion.g>
        <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}>
          <circle cx="75" cy="42" r="14" fill="hsl(var(--accent))" opacity="0.2" />
          <circle cx="75" cy="42" r="10" fill="hsl(var(--accent))" opacity="0.3" />
          <rect x="63" y="59" width="24" height="28" rx="12" fill="hsl(var(--accent))" opacity="0.2" />
        </motion.g>
        <motion.path d="M50 75 Q60 65 70 75" stroke="hsl(var(--secondary))" strokeWidth="2" opacity="0.4" strokeLinecap="round" animate={{ pathLength: [0, 1] }} transition={{ duration: 1.5, repeat: Infinity, repeatType: "reverse" }} />
      </svg>
    ),
    calendar: (
      <svg viewBox="0 0 120 120" className="w-28 h-28" fill="none">
        <motion.g animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
          <rect x="25" y="35" width="70" height="55" rx="8" fill="hsl(var(--primary))" opacity="0.12" stroke="hsl(var(--primary))" strokeWidth="1.5" />
          <rect x="25" y="35" width="70" height="18" rx="8" fill="hsl(var(--primary))" opacity="0.2" />
          <line x1="35" y1="30" x2="35" y2="40" stroke="hsl(var(--primary))" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
          <line x1="85" y1="30" x2="85" y2="40" stroke="hsl(var(--primary))" strokeWidth="2.5" strokeLinecap="round" opacity="0.35" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={35 + (i % 3) * 20} y={60 + Math.floor(i / 3) * 14} width="12" height="8" rx="2" fill={i === 2 ? "hsl(var(--secondary))" : "hsl(var(--primary))"} opacity={i === 2 ? 0.5 : 0.15} />
          ))}
        </motion.g>
      </svg>
    ),
    chat: (
      <svg viewBox="0 0 120 120" className="w-28 h-28" fill="none">
        <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
          <rect x="20" y="30" width="55" height="35" rx="12" fill="hsl(var(--primary))" opacity="0.2" />
          <circle cx="37" cy="47" r="3" fill="hsl(var(--primary))" opacity="0.4" />
          <circle cx="50" cy="47" r="3" fill="hsl(var(--primary))" opacity="0.35" />
          <circle cx="63" cy="47" r="3" fill="hsl(var(--primary))" opacity="0.3" />
        </motion.g>
        <motion.g animate={{ y: [0, -5, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}>
          <rect x="45" y="55" width="55" height="30" rx="10" fill="hsl(var(--accent))" opacity="0.2" />
          <rect x="55" y="65" width="30" height="4" rx="2" fill="hsl(var(--accent))" opacity="0.3" />
          <rect x="55" y="73" width="20" height="4" rx="2" fill="hsl(var(--accent))" opacity="0.2" />
        </motion.g>
      </svg>
    ),
    search: (
      <svg viewBox="0 0 120 120" className="w-28 h-28" fill="none">
        <motion.g animate={{ y: [0, -6, 0] }} transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}>
          <circle cx="52" cy="52" r="22" stroke="hsl(var(--primary))" strokeWidth="3" opacity="0.25" fill="hsl(var(--primary))" fillOpacity="0.06" />
          <line x1="68" y1="68" x2="88" y2="88" stroke="hsl(var(--primary))" strokeWidth="3.5" strokeLinecap="round" opacity="0.3" />
        </motion.g>
        <motion.circle cx="52" cy="52" r="12" fill="hsl(var(--secondary))" opacity="0.15" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 2, repeat: Infinity }} />
      </svg>
    ),
  };

  return illustrations[type] || illustrations.books;
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  gradient = "from-primary to-primary/70",
  illustration,
  children,
}: EmptyStateProps) {
  return (
    <Card className="border-0 shadow-card overflow-hidden">
      <CardContent className="p-10 sm:p-14 flex flex-col items-center text-center">
        {illustration ? (
          <div className="mb-4">
            <FloatingIllustration type={illustration} />
          </div>
        ) : (
          <motion.div
            className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center mb-5 shadow-sm`}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <Icon className="h-8 w-8 text-white" />
          </motion.div>
        )}
        <motion.h3
          className="font-bold text-lg mb-2"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          {title}
        </motion.h3>
        <motion.p
          className="text-sm text-muted-foreground max-w-md leading-relaxed"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          {description}
        </motion.p>
        {actionLabel && onAction && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <Button
              className="mt-5 gap-2 rounded-xl gradient-primary text-white shadow-sm hover:opacity-90"
              onClick={onAction}
            >
              {actionLabel}
            </Button>
          </motion.div>
        )}
        {children}
      </CardContent>
    </Card>
  );
}
