import { CheckCircle2, FileEdit } from "lucide-react";
import { cn } from "@/lib/utils";

interface FillProgressProps {
  percentage: number;
}

export default function FillProgress({ percentage }: FillProgressProps) {
  const isComplete = percentage === 100;

  return (
    <div className="flex items-center gap-3 bg-white p-3 border rounded-xl shadow-sm">
      {/* Progress Ring / Bar */}
      <div className="flex-1 space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-gray-700 flex items-center gap-1.5">
            {isComplete ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
            ) : (
              <FileEdit className="w-3.5 h-3.5 text-violet-500" />
            )}
            Form Progress
          </span>
          <span className="font-mono font-semibold text-gray-900">
            {percentage}%
          </span>
        </div>

        {/* Bar */}
        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={cn(
              "h-full rounded-full transition-all duration-300",
              isComplete ? "bg-emerald-500" : "bg-violet-600"
            )}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}
