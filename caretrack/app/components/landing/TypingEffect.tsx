"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type TypingEffectProps = {
  text: string;
  speed?: number;
  className?: string;
  color?: string;
};

export default function TypingEffect({ text, speed = 50, className, color }: TypingEffectProps) {
  const [displayText, setDisplayText] = useState("");
  const [cursor, setCursor] = useState(true);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayText(text.slice(0, i + 1));
        i++;
      } else {
        setIsDone(true);
        clearInterval(interval);
      }
    }, speed);

    // Cursor blink
    const cursorInterval = setInterval(() => setCursor((c) => !c), 500);

    return () => {
      clearInterval(interval);
      clearInterval(cursorInterval);
    };
  }, [text, speed]);

  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={className}
      style={{ color, position: "relative", display: "inline-block" }}
    >
      {displayText}
      {!isDone && (
        <span
          className="ml-1"
          style={{
            animation: cursor ? "blink 1s step-end infinite" : "blink 1s step-end infinite",
            fontWeight: "bold",
          }}
        >
          |
        </span>
      )}
      <style jsx>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </motion.span>
  );
}
