import { CheckCircle2 } from "lucide-react";

interface AlertEmptyStateProps {
  inDropdown?: boolean;
}

export default function AlertEmptyState({
  inDropdown = false,
}: AlertEmptyStateProps) {
  if (inDropdown) {
    return (
      <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
        <div className="w-12 h-12 rounded-full bg-emerald-50 border-2 border-emerald-100 flex items-center justify-center mb-3">
          <CheckCircle2 className="w-6 h-6 text-emerald-500" />
        </div>
        <p className="text-sm font-semibold text-gray-700">
          All caught up!
        </p>
        <p className="text-xs text-muted-foreground mt-1">
          No active alerts right now.
        </p>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
      <div>
        <p className="text-sm font-semibold text-emerald-800">
          No active alerts
        </p>
        <p className="text-xs text-emerald-700 mt-0.5">
          All children profiles are up to date. No upcoming birthdays or missing documents.
        </p>
      </div>
    </div>
  );
}
