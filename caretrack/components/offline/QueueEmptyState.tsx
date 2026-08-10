import { CheckCircle2, Wifi, Cloud } from "lucide-react";

interface QueueEmptyStateProps {
  isOnline: boolean;
}

export default function QueueEmptyState({ isOnline }: QueueEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="relative mb-5">
        <div className="w-16 h-16 rounded-2xl bg-emerald-100 border-2 border-emerald-200 flex items-center justify-center">
          {isOnline ? (
            <Cloud className="w-8 h-8 text-emerald-600" />
          ) : (
            <CheckCircle2 className="w-8 h-8 text-emerald-600" />
          )}
        </div>
        {isOnline && (
          <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center">
            <Wifi className="w-2.5 h-2.5 text-white" />
          </div>
        )}
      </div>

      <h3 className="text-base font-bold text-gray-900 mb-1">
        Offline Queue is Clear
      </h3>
      <p className="text-sm text-muted-foreground max-w-sm leading-relaxed mb-4">
        {isOnline
          ? "All pending operations have been successfully synced to Firestore."
          : "No pending offline actions. Any new writes performed offline will appear here."}
      </p>

      <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-medium">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
        <span>CareTrack is {isOnline ? "fully up to date" : "ready for offline work"}</span>
      </div>
    </div>
  );
}
