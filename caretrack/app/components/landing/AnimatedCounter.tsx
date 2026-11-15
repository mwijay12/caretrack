"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Tween, Easing } from "@tweenjs/tween.js";

type AnimatedCounterProps = {
  target: number;
  label: string;
  className?: string;
  duration?: number;
  prefix?: string;
  suffix?: string;
  icon?: React.ReactNode;
};

export default function AnimatedCounter({
  target,
  label,
  className,
  duration = 2000,
  prefix = "",
  suffix = "",
  icon,
}: AnimatedCounterProps) {
  const [value, setValue] = useState(0);
  const [isVisible, setIsVisible] = useState(false);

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
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2, duration: 0.6 }}
      className={className}
      whileHover={{ y: -5 }}
    >
      {icon && <div className="mb-3">{icon}</div>}
      <div className="text-4xl md:text-5xl font-bold text-white font-mono tracking-tight">
        {prefix}{value}{suffix}
      </div>
      <div className="text-sm text-white/70 mt-1 tracking-wide uppercase text-xs md:text-sm">{label}</div>
      <style jsx>{`
        @keyframes tween-update {
          0% { transform: scale(1); }
          50% { transform: scale(1.05); }
          100% { transform: scale(1); }
        }
      `}</style>
    </motion.div>
  );
}
