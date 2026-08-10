import { Clock, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TimelineEmptyStateProps {
  isManager: boolean;
  onAdd: () => void;
}

export default function TimelineEmptyState({
  isManager,
  onAdd,
}: TimelineEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div className="w-14 h-14 rounded-2xl bg-gray-100 border-2 border-gray-200 flex items-center justify-center mb-4">
        <Clock className="w-7 h-7 text-gray-400" />
      </div>
      <h3 className="text-sm font-bold text-gray-700 mb-1">
        No timeline events yet
      </h3>
      <p className="text-xs text-muted-foreground max-w-xs leading-relaxed mb-5">
        Timeline events track important milestones for this child — admissions, medical visits, education changes, and status updates.
      </p>
      {isManager && (
        <Button
          size="sm"
          onClick={onAdd}
          className="bg-brand-600 hover:bg-brand-700 text-white text-xs h-9 px-5 font-semibold"
        >
          <Plus className="w-3.5 h-3.5 mr-1.5" />
          Add First Event
        </Button>
      )}
    </div>
  );
}
