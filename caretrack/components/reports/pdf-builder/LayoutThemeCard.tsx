"use client";

import { Check } from "lucide-react";
import { ThemePreset } from "@/lib/pdf/layoutConfig";
import { cn } from "@/lib/utils";

interface LayoutThemeCardProps {
  preset: ThemePreset;
  isSelected: boolean;
  onSelect: () => void;
}

export default function LayoutThemeCard({
  preset,
  isSelected,
  onSelect,
}: LayoutThemeCardProps) {
  return (
    <button
      onClick={onSelect}
      className={cn(
        "relative w-full text-left rounded-xl border-2 overflow-hidden",
        "transition-all duration-150",
        "hover:shadow-md hover:scale-[1.02]",
        isSelected
          ? "border-brand-500 shadow-md"
          : "border-gray-200 hover:border-gray-300"
      )}
    >
      <div
        className="h-20 relative overflow-hidden"
        style={{ backgroundColor: preset.previewBg }}
      >
        <div
          className="absolute top-0 left-0 right-0 h-5"
          style={{ backgroundColor: preset.previewAccent }}
        />

        <div className="absolute top-7 left-3 right-3 space-y-1.5">
          <div
            className="h-1.5 rounded-full w-3/4"
            style={{ backgroundColor: preset.previewAccent + "40" }}
          />
          <div className="h-1 rounded-full w-full bg-gray-200" />
          <div className="h-1 rounded-full w-5/6 bg-gray-200" />
          <div className="h-1 rounded-full w-full bg-gray-200" />
        </div>

        <div
          className="absolute bottom-3 left-3 right-3 h-3 rounded"
          style={{ backgroundColor: preset.previewAccent + "30" }}
        />

        {isSelected && (
          <div
            className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full flex items-center justify-center"
            style={{ backgroundColor: preset.previewAccent }}
          >
            <Check className="w-2.5 h-2.5 text-white" />
          </div>
        )}
      </div>

      <div className="p-2.5">
        <p
          className={cn(
            "text-xs font-bold",
            isSelected ? "text-brand-700" : "text-gray-800"
          )}
        >
          {preset.label}
        </p>
        <p className="text-[10px] text-muted-foreground mt-0.5">
          {preset.description}
        </p>
      </div>
    </button>
  );
}
