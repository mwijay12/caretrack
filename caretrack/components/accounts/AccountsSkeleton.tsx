import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";

export default function AccountsSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 5 }).map((_, i) => (
        <Card key={i} className="border shadow-sm">
          <CardContent className="p-5">
            <div className="flex items-center gap-4">
              {/* Avatar */}
              <Skeleton className="w-10 h-10 rounded-full shrink-0" />

              {/* Info */}
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-5 w-16 rounded-full" />
                </div>
                <Skeleton className="h-3.5 w-48" />
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3 shrink-0">
                <Skeleton className="h-5 w-10 rounded-full" />
                <Skeleton className="h-8 w-24 rounded-lg" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
