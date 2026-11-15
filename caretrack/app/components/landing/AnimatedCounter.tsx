"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { Tween, Easing } from "@tweenjs/tween.js";

type AnimatedCounterProps = {
  target: number;
  label: string;
  className?: string;
  duration?: number;
  prefix?: string;
  suffix?: string;
};

export default function AnimatedCounter({
  target,
  label,
  className,
  duration = 2400,
  prefix = "",
  suffix = "",
}: AnimatedCounterProps) {
  const [value, setValue] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // Start counting when the counter scrolls into view
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !isVisible) setIsVisible(true);
        });
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [isVisible]);

  // Tween the number once visible
  useEffect(() => {
    if (!isVisible) return undefined;
    let tween: Tween | null = null;
    tween = new Tween({ value: 0 })
      .to({ value: target }, duration)
      .easing(Easing.Quartic.Out)
      .onUpdate((obj: any) => {
        setValue(Math.floor(obj.value));
      })
      .start();

    return () => {
      if (tween) tween.stop();
    };
  }, [isVisible, target, duration]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7 }}
      whileHover={{ y: -6 }}
      className={className}
    >
      <div className="text-5xl md:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 font-mono tracking-tight">
        {prefix}{value}{suffix}
      </div>
      <div className="text-sm text-gray-500 mt-2 tracking-widest uppercase font-semibold">{label}</div>
      <div className="w-[40px] h-[3px] mt-4 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full" />
    </motion.div>
  );
}
