"use client";

import { useMemo } from "react";

type MarqueeProps = {
  items: string[];
  className?: string;
  speed?: number;
};

export default function Marquee({ items, className, speed = 20 }: MarqueeProps) {
  const doubled = useMemo(() => [...items, ...items], [items]);

  return (
    <section
      className={`relative overflow-hidden border-y border-slate-200 bg-white py-8 ${className}`}
    >
      <div
        className="flex items-center gap-20 whitespace-nowrap animate-marquee"
        style={{ animationDuration: `${speed}s` }}
      >
        {doubled.map((item, i) => (
          <span key={i} className="text-sm font-bold text-slate-400 uppercase tracking-widest select-none">
            {item}
          </span>
        ))}
      </div>
    </section>
  );
}
