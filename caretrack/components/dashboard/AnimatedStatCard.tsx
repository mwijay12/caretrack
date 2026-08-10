"use client";

import { useEffect, useState, useRef } from "react";
import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface AnimatedStatCardProps {
  label: string;
  value: number | string;
  sub?: string;
  icon: LucideIcon;
  color: string;
  bg: string;
  index?: number;
}

function useCountUp(target: number, duration: number = 1000): number {
  const [count, setCount] = useState(0);
  const startTime = useRef<number | null>(null);
  const frameRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (typeof target !== "number") return;
    startTime.current = null;

    const animate = (timestamp: number) => {
      if (!startTime.current) {
        startTime.current = timestamp;
      }
      const elapsed = timestamp - startTime.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      }
    };

    frameRef.current = requestAnimationFrame(animate);
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [target, duration]);

  return count;
}

export default function AnimatedStatCard({
  label,
  value,
  sub,
  icon: Icon,
  color,
  bg,
  index = 0,
}: AnimatedStatCardProps) {
  const numericValue = typeof value === "number" ? value : 0;
  const displayValue = useCountUp(numericValue);
  const isNumeric = typeof value === "number";

  return (
    <Card
      className={cn(
        "border shadow-sm stat-card overflow-hidden relative bg-white",
        "animate-fade-in-up"
      )}
      style={{
        animationDelay: `${index * 80}ms`,
        animationFillMode: "both",
      }}
    >
      <div
        className="absolute top-0 left-0 right-0 h-1 opacity-70"
        style={{
          background: `linear-gradient(90deg, transparent, currentColor, transparent)`,
        }}
      />

      <CardContent className="p-4">
        <div className="flex items-center gap-2.5 mb-2.5">
          <div
            className={cn(
              "w-8 h-8 rounded-xl flex items-center justify-center shrink-0",
              bg
            )}
          >
            <Icon className={cn("w-4 h-4", color)} />
          </div>
          <span className="text-xs font-semibold text-muted-foreground truncate">
            {label}
          </span>
        </div>

        <p className="text-2xl font-black text-gray-900 tracking-tight">
          {isNumeric ? displayValue.toLocaleString() : value}
        </p>

        {sub && (
          <p className="text-[10px] text-muted-foreground mt-1 truncate">
            {sub}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
