import { Badge } from "@/components/ui/badge";
import { Shield, Crown } from "lucide-react";
import { UserRole } from "@/types";
import { cn } from "@/lib/utils";

interface RoleBadgeProps {
  role: UserRole;
  size?: "sm" | "md";
  className?: string;
}

export default function RoleBadge({
  role,
  size = "md",
  className,
}: RoleBadgeProps) {
  const isManager = role === "manager";

  const sizeClasses = {
    sm: "text-[10px] px-1.5 py-0",
    md: "text-xs px-2 py-0.5",
  };

  const iconSize = size === "sm" ? "w-2.5 h-2.5" : "w-3 h-3";

  return (
    <Badge
      variant="outline"
      className={cn(
        "font-medium",
        sizeClasses[size],
        isManager
          ? "bg-violet-50 text-violet-700 border-violet-200"
          : "bg-gray-50 text-gray-600 border-gray-200",
        className
      )}
    >
      {isManager ? (
        <Crown className={cn("mr-1 inline", iconSize)} />
      ) : (
        <Shield className={cn("mr-1 inline", iconSize)} />
      )}
      {isManager ? "Manager" : "Assistant"}
    </Badge>
  );
}
