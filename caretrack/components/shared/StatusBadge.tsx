import { Badge } from "@/components/ui/badge";

interface StatusBadgeProps {
  status: "active" | "discharged" | string;
  className?: string;
}

export default function StatusBadge({ status, className }: StatusBadgeProps) {
  const isActive = status === "active";

  return (
    <Badge
      variant="outline"
      className={`capitalize font-medium ${
        isActive
          ? "border-emerald-200 bg-emerald-50 text-emerald-700"
          : "border-gray-200 bg-gray-50 text-gray-600"
      } ${className || ""}`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
          isActive ? "bg-emerald-500" : "bg-gray-400"
        }`}
      />
      {status}
    </Badge>
  );
}
