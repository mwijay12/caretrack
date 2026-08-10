import { ShieldCheck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface AuditEmptyStateProps {
  filtered: boolean;
  onReset?: () => void;
}

export default function AuditEmptyState({
  filtered,
  onReset,
}: AuditEmptyStateProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-12 text-center flex flex-col items-center justify-center space-y-3">
      <div className="w-14 h-14 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center text-brand-600 mb-1">
        <ShieldCheck className="w-7 h-7" />
      </div>

      <h3 className="text-base font-bold text-gray-900">
        {filtered ? "No Matching Audit Logs" : "No Audit Logs Yet"}
      </h3>

      <p className="text-xs text-muted-foreground max-w-md">
        {filtered
          ? "No system actions matched your selected filters. Try broadening your date range or search query."
          : "System actions such as adding children, updating staff, creating accounts, or logging in will automatically be recorded here."}
      </p>

      {filtered && onReset && (
        <Button
          variant="outline"
          size="sm"
          onClick={onReset}
          className="mt-2 text-xs font-semibold"
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Clear Filters
        </Button>
      )}
    </div>
  );
}
