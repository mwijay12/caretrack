"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type TypingEffectProps = {
  text: string;
  speed?: number;
  className?: string;
  color?: string;
  loop?: boolean;
};

export default function TypingEffect({
  text,
  speed = 45,
  className,
  color,
  loop = false,
}: TypingEffectProps) {
  const [displayText, setDisplayText] = useState("");
  const [cursor, setCursor] = useState(true);
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    let i = 0;
    let deleting = false;
    const interval = setInterval(() => {
      if (loop) {
        if (!deleting && i < text.length) {
          setDisplayText(text.slice(0, i + 1));
          i++;
        } else if (!deleting && i === text.length) {
          deleting = true;
        } else if (deleting && i > 0) {
          i--;
          setDisplayText(text.slice(0, i));
          setIsDone(false);
        } else {
          deleting = false;
          i = 0;
          setDisplayText("");
          setIsDone(true);
        }
      } else {
        if (i < text.length) {
          setDisplayText(text.slice(0, i + 1));
          i++;
        } else {
          setIsDone(true);
          clearInterval(interval);
        }
      }
    }, loop ? speed * 0.5 : speed);

    const cursorInterval = setInterval(() => setCursor((c) => !c), 500);

    return () => {
      clearInterval(interval);
      clearInterval(cursorInterval);
    };
  }, [text, speed, loop]);

  return (
    <motion.span
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className={className}
      style={{ color, position: "relative", display: "inline-block" }}
    >
      {displayText}
      {!isDone || loop ? (
        <span
          className="ml-0.5"
          style={{
            animation: "blink 1s step-end infinite",
            fontWeight: "bold",
            fontSize: "1.1em",
          }}
        >
          |
        </span>
      ) : null}
      <style jsx>{`
        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </motion.span>
  );
}
