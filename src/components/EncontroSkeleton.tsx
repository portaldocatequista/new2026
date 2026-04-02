import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export function EncontroCardSkeleton() {
  return (
    <Card className="border-0 shadow-card overflow-hidden animate-fade-in">
      <CardContent className="p-5">
        <div className="flex items-start gap-3">
          <Skeleton className="h-10 w-10 rounded-2xl shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-3 w-2/5" />
            <div className="flex gap-2 pt-1">
              <Skeleton className="h-5 w-16 rounded-lg" />
              <Skeleton className="h-5 w-14 rounded-lg" />
              <Skeleton className="h-5 w-12 rounded-lg" />
            </div>
            <div className="flex gap-1.5 pt-1">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-5 w-5 rounded-md" />
              ))}
            </div>
          </div>
          <div className="flex gap-1">
            <Skeleton className="h-9 w-9 rounded-xl" />
            <Skeleton className="h-9 w-9 rounded-xl" />
            <Skeleton className="h-9 w-9 rounded-xl" />
          </div>
        </div>
        <div className="mt-3 pt-3 border-t border-border/20">
          <Skeleton className="h-1.5 w-full rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}

export function RealizadoSkeleton() {
  return (
    <div className="flex gap-4">
      <div className="flex flex-col items-center">
        <Skeleton className="h-10 w-10 rounded-2xl" />
        <Skeleton className="w-0.5 flex-1 mt-2" />
      </div>
      <Card className="border-0 shadow-card flex-1 mb-3 animate-fade-in">
        <CardContent className="p-4 space-y-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-3 w-1/2" />
        </CardContent>
      </Card>
    </div>
  );
}

export function StatCardSkeleton() {
  return (
    <Card className="border-0 shadow-card animate-fade-in">
      <CardContent className="p-4 flex items-center gap-3">
        <Skeleton className="h-10 w-10 rounded-2xl shrink-0" />
        <div className="space-y-1.5 flex-1">
          <Skeleton className="h-6 w-10" />
          <Skeleton className="h-3 w-20" />
        </div>
      </CardContent>
    </Card>
  );
}
