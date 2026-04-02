import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export function MaterialCardSkeleton() {
  return (
    <Card className="border-0 shadow-card overflow-hidden animate-fade-in">
      <Skeleton className="aspect-[3/4] w-full rounded-none" />
      <CardContent className="p-3.5 space-y-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-full" />
        <div className="flex gap-1.5 pt-1">
          <Skeleton className="h-5 w-14 rounded-lg" />
          <Skeleton className="h-5 w-16 rounded-lg" />
        </div>
        <div className="flex gap-2 pt-2">
          <Skeleton className="h-8 flex-1 rounded-lg" />
          <Skeleton className="h-8 flex-1 rounded-lg" />
        </div>
      </CardContent>
    </Card>
  );
}

export function MaterialDetailSkeleton() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <Skeleton className="h-9 w-44 rounded-xl" />
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-6">
        <div className="space-y-5">
          <Card className="border-0 shadow-card overflow-hidden">
            <div className="flex flex-col sm:flex-row gap-5 p-5">
              <Skeleton className="w-full sm:w-40 aspect-[3/4] rounded-xl shrink-0" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-5 w-20 rounded-lg" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <div className="flex gap-1.5 pt-2">
                  <Skeleton className="h-5 w-16 rounded-lg" />
                  <Skeleton className="h-5 w-20 rounded-lg" />
                  <Skeleton className="h-5 w-14 rounded-lg" />
                </div>
                <div className="flex gap-2 pt-4">
                  <Skeleton className="h-10 w-44 rounded-xl" />
                  <Skeleton className="h-10 w-24 rounded-xl" />
                  <Skeleton className="h-10 w-28 rounded-xl" />
                </div>
              </div>
            </div>
          </Card>
          <Card className="border-0 shadow-card overflow-hidden">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-[400px] w-full" />
          </Card>
        </div>
        <div className="space-y-5">
          <Card className="border-0 shadow-card">
            <CardContent className="p-4 space-y-3">
              <Skeleton className="h-5 w-40" />
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="h-16 w-12 rounded-lg shrink-0" />
                  <div className="space-y-1.5 flex-1">
                    <Skeleton className="h-3.5 w-3/4" />
                    <Skeleton className="h-5 w-16 rounded-lg" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
