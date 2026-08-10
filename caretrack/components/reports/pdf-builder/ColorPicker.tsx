"use client";

import { useState } from "react";
import { Check, Pipette } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ACCENT_COLOR_PRESETS } from "@/lib/pdf/layoutConfig";
import { cn } from "@/lib/utils";

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

function isValidHex(hex: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(hex);
}

export default function ColorPicker({ value, onChange }: ColorPickerProps) {
  const [customHex, setCustomHex] = useState(value);
  const [hexError, setHexError] = useState(false);

  const handleCustomHexChange = (input: string) => {
    const hex = input.startsWith("#") ? input : `#${input}`;
    setCustomHex(hex);

    if (isValidHex(hex)) {
      setHexError(false);
      onChange(hex);
    } else {
      setHexError(true);
    }
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-8 gap-1.5">
        {ACCENT_COLOR_PRESETS.map((preset) => {
          const isSelected = value.toLowerCase() === preset.color.toLowerCase();
          return (
            <button
              key={preset.color}
              title={preset.label}
              onClick={() => {
                onChange(preset.color);
                setCustomHex(preset.color);
                setHexError(false);
              }}
              className={cn(
                "w-7 h-7 rounded-lg border-2 transition-all duration-150",
                "hover:scale-110 hover:shadow-md flex items-center justify-center",
                isSelected
                  ? "border-gray-800 scale-110 shadow-md"
                  : "border-transparent"
              )}
              style={{ backgroundColor: preset.color }}
            >
              {isSelected && (
                <Check className="w-3.5 h-3.5 text-white drop-shadow-sm" />
              )}
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2">
        <Pipette className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
        <div className="relative flex-1">
          <Input
            value={customHex}
            onChange={(e) => handleCustomHexChange(e.target.value)}
            placeholder="#1d4ed8"
            className={cn(
              "h-8 text-xs font-mono pl-3 pr-10 border-gray-200",
              hexError && "border-red-300 bg-red-50"
            )}
            maxLength={7}
          />
          <div
            className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded border border-gray-200"
            style={{
              backgroundColor: isValidHex(customHex) ? customHex : "#e5e7eb",
            }}
          />
        </div>
      </div>

      {hexError && (
        <p className="text-[10px] text-red-500">
          Enter a valid hex color (e.g. #1d4ed8)
        </p>
      )}
    </div>
  );
}
