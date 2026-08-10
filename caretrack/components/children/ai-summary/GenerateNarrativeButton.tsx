"use client";

import { Sparkles, Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface GenerateNarrativeButtonProps {
  onGenerate: () => void;
  generating: boolean;
  hasGenerated: boolean;
  disabled?: boolean;
}

export default function GenerateNarrativeButton({
  onGenerate,
  generating,
  hasGenerated,
  disabled,
}: GenerateNarrativeButtonProps) {
  return (
    <Button
      onClick={onGenerate}
      disabled={generating || disabled}
      size="sm"
      className={cn(
        "gap-2 font-semibold h-9 px-4 text-xs shadow-sm transition-all duration-200",
        "bg-brand-600 hover:bg-brand-700 text-white",
        "disabled:opacity-60"
      )}
    >
      {generating ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Analyzing & Generating...
        </>
      ) : hasGenerated ? (
        <>
          <RefreshCw className="w-3.5 h-3.5" />
          Regenerate Summary
        </>
      ) : (
        <>
          <Sparkles className="w-3.5 h-3.5" />
          Generate AI Progress Note
        </>
      )}
    </Button>
  );
}
