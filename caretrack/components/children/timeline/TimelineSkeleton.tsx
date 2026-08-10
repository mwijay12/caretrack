import { Skeleton } from "@/components/ui/skeleton";

export default function TimelineSkeleton() {
  return (
    <div className="space-y-0">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="flex gap-4">
          <div className="flex flex-col items-center">
            <Skeleton className="w-4 h-4 rounded-full shrink-0 mt-1" />
            {i < 3 && (
              <div className="w-0.5 flex-1 bg-gray-100 mt-1 min-h-[60px]" />
            )}
          </div>
          <div className="flex-1 pb-6">
            <div className="bg-white border border-gray-100 rounded-xl p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-3/4" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
