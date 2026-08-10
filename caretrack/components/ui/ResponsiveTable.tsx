import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface ResponsiveTableProps {
  children: ReactNode;
  className?: string;
}

export default function ResponsiveTable({
  children,
  className,
}: ResponsiveTableProps) {
  return (
    <div
      className={cn(
        "w-full overflow-x-auto relative",
        className
      )}
    >
      <div className="min-w-[640px]">{children}</div>
    </div>
  );
}
