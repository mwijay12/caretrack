"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CompleteStepProps {
  onFinish: () => void;
  managerName: string;
}

export default function CompleteStep({
  onFinish,
  managerName,
}: CompleteStepProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    setShowConfetti(true);
  }, []);

  return (
    <div className="flex flex-col items-center justify-center text-center py-4 space-y-6">
      {/* Animated celebration circle */}
      <div className="relative">
        <div className="w-20 h-20 rounded-full bg-emerald-100 border-4 border-emerald-200 flex items-center justify-center animate-bounce">
          <CheckCircle2 className="w-10 h-10 text-emerald-600" />
        </div>
        {showConfetti && (
          <div className="absolute -top-2 -right-2">
            <Sparkles className="w-5 h-5 text-amber-500 animate-pulse" />
          </div>
        )}
      </div>

      <div>
        <h3 className="text-xl font-black text-gray-900 mb-1">
          Congratulations, {managerName || "Manager"}!
        </h3>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
          CareTrack initial setup is complete. Your center management portal is ready for daily operations.
        </p>
      </div>

      <div className="w-full bg-gray-50 border border-gray-200 rounded-xl p-4 text-left space-y-2.5">
        <p className="text-xs font-bold text-gray-800 uppercase tracking-wider">
          Quick Start Checklist
        </p>
        <div className="space-y-1.5 text-xs text-gray-700">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Dashboard stats & real-time snapshot sync active</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>Offline write queue & IndexedDB cache initialized</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            <span>AI Progress Summaries & PDF Builder ready</span>
          </div>
        </div>
      </div>

      <Button
        onClick={onFinish}
        className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md gap-2"
      >
        Go to Dashboard Overview
        <ArrowRight className="w-4 h-4" />
      </Button>
    </div>
  );
}
