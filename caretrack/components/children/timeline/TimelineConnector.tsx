import { cn } from "@/lib/utils";
import { EventType } from "@/types";
import { EVENT_TYPE_CONFIG } from "@/constants";

interface TimelineConnectorProps {
  type: EventType;
  isLast: boolean;
  isFirst: boolean;
}

export default function TimelineConnector({
  type,
  isLast,
  isFirst,
}: TimelineConnectorProps) {
  const config = EVENT_TYPE_CONFIG[type];

  return (
    <div className="flex flex-col items-center shrink-0 w-8">
      <div
        className={cn(
          "w-0.5 flex-none",
          isFirst ? "h-2 opacity-0" : "h-2 bg-gray-200"
        )}
      />
      <div
        className={cn(
          "w-4 h-4 rounded-full border-2 border-white shrink-0 shadow-sm ring-2 ring-offset-0 ring-white",
          config.dotColor
        )}
      />
      <div
        className={cn(
          "w-0.5 flex-1 min-h-[40px]",
          isLast ? "opacity-0" : "bg-gray-200"
        )}
      />
    </div>
  );
}
