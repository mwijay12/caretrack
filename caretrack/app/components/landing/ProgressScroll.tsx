"use client";

import { useState, useEffect } from "react";

export default function ProgressScroll() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
      const height =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;
      const scrolled = (winScroll / height) * 100;
      setProgress(scrolled);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className="fixed top-0 left-0 h-[4px] z-[99] bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-700 shadow-[0_0_10px_rgba(59,130,246,0.6)]">
      <div
        className="h-full bg-gradient-to-r from-blue-400 to-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.8)]"
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}
