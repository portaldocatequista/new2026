// Reusable inline validation error component
import { cn } from "@/lib/utils";
import { AlertCircle } from "lucide-react";

interface FieldErrorProps {
  message?: string;
  className?: string;
}

export function FieldError({ message, className }: FieldErrorProps) {
  if (!message) return null;
  return (
    <p className={cn("flex items-center gap-1 text-xs text-destructive mt-1 animate-in fade-in-0 slide-in-from-top-1 duration-200", className)}>
      <AlertCircle className="h-3 w-3 shrink-0" />
      {message}
    </p>
  );
}

// Input wrapper that shows validation state
interface ValidatedInputProps {
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export function ValidatedField({ error, children, className }: ValidatedInputProps) {
  return (
    <div className={cn("space-y-0.5", className)}>
      <div className={error ? "[&_input]:border-destructive [&_textarea]:border-destructive [&_select]:border-destructive [&_.select-trigger]:border-destructive" : ""}>
        {children}
      </div>
      <FieldError message={error} />
    </div>
  );
}
