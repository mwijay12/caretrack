"use client";

import { useState } from "react";
import {
  Palette,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Save,
  Loader2,
  Type,
  Layout,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import LayoutThemeCard from "./LayoutThemeCard";
import ColorPicker from "./ColorPicker";
import { UseLayoutConfigReturn } from "@/hooks/useLayoutConfig";
import {
  THEME_PRESETS,
} from "@/lib/pdf/layoutConfig";
import { cn } from "@/lib/utils";

function DesignerSection({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(true);

  return (
    <div className="space-y-3">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between text-xs font-semibold text-gray-700 hover:text-gray-900"
      >
        <div className="flex items-center gap-1.5">
          <Icon className="w-3.5 h-3.5 text-brand-500" />
          {title}
        </div>
        {open ? (
          <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
        )}
      </button>
      {open && children}
    </div>
  );
}

export default function LayoutDesignerPanel({
  config,
  saving,
  updateConfig,
  applyTheme,
  saveConfig,
  resetToDefault,
}: UseLayoutConfigReturn) {
  const [panelOpen, setPanelOpen] = useState(false);

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-3">
        <button
          onClick={() => setPanelOpen((o) => !o)}
          className="w-full flex items-center justify-between group"
        >
          <CardTitle className="text-sm font-bold text-gray-800 flex items-center gap-2">
            <Palette className="w-4 h-4 text-brand-500" />
            Layout Designer
            <Badge
              variant="outline"
              className="text-[10px] bg-gray-100 text-gray-500 border-gray-200 capitalize"
            >
              {config.theme}
            </Badge>
          </CardTitle>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {panelOpen ? "Collapse" : "Expand"}
            </span>
            {panelOpen ? (
              <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
            )}
          </div>
        </button>
      </CardHeader>

      {panelOpen && (
        <CardContent className="space-y-5">
          {/* Theme Presets */}
          <DesignerSection title="Layout Theme" icon={Layout}>
            <div className="grid grid-cols-2 gap-2">
              {THEME_PRESETS.map((preset) => (
                <LayoutThemeCard
                  key={preset.name}
                  preset={preset}
                  isSelected={config.theme === preset.name}
                  onSelect={() => applyTheme(preset.name)}
                />
              ))}
            </div>
          </DesignerSection>

          <Separator />

          {/* Accent Color */}
          <DesignerSection title="Accent Color" icon={Palette}>
            <ColorPicker
              value={config.accentColor}
              onChange={(color) => updateConfig({ accentColor: color })}
            />

            <div
              className="h-2 rounded-full mt-2 transition-colors duration-200"
              style={{ backgroundColor: config.accentColor }}
            />
          </DesignerSection>

          <Separator />

          {/* Font Style */}
          <DesignerSection title="Font Style" icon={Type}>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "sans", label: "Sans", preview: "Aa", sub: "Helvetica" },
                { value: "serif", label: "Serif", preview: "Aa", sub: "Times" },
                { value: "mono", label: "Mono", preview: "Aa", sub: "Courier" },
              ].map((font) => (
                <button
                  key={font.value}
                  onClick={() =>
                    updateConfig({
                      fontStyle: font.value as "sans" | "serif" | "mono",
                    })
                  }
                  className={cn(
                    "flex flex-col items-center gap-1 py-2.5 px-3 rounded-lg border-2 transition-all",
                    config.fontStyle === font.value
                      ? "border-brand-400 bg-brand-50"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                >
                  <span
                    className={cn(
                      "text-lg font-bold",
                      font.value === "serif"
                        ? "font-serif"
                        : font.value === "mono"
                        ? "font-mono"
                        : "font-sans",
                      config.fontStyle === font.value
                        ? "text-brand-700"
                        : "text-gray-700"
                    )}
                  >
                    {font.preview}
                  </span>
                  <span className="text-[10px] font-semibold text-gray-600">
                    {font.label}
                  </span>
                  <span className="text-[9px] text-muted-foreground">
                    {font.sub}
                  </span>
                </button>
              ))}
            </div>
          </DesignerSection>

          <Separator />

          {/* Header Style */}
          <DesignerSection title="Header Style" icon={Layout}>
            <div className="grid grid-cols-3 gap-2">
              {[
                { value: "stripe", label: "Full Stripe", preview: "full" },
                { value: "line", label: "Line Only", preview: "line" },
                { value: "none", label: "None", preview: "none" },
              ].map((style) => (
                <button
                  key={style.value}
                  onClick={() =>
                    updateConfig({
                      headerStyle: style.value as "stripe" | "line" | "none",
                    })
                  }
                  className={cn(
                    "flex flex-col items-center gap-2 py-2 px-2 rounded-lg border-2 transition-all",
                    config.headerStyle === style.value
                      ? "border-brand-400 bg-brand-50"
                      : "border-gray-200 hover:border-gray-300"
                  )}
                >
                  <div className="w-full h-6 bg-gray-100 rounded overflow-hidden relative">
                    {style.preview === "full" && (
                      <div
                        className="absolute top-0 left-0 right-0 h-3"
                        style={{ backgroundColor: config.accentColor }}
                      />
                    )}
                    {style.preview === "line" && (
                      <div
                        className="absolute bottom-0 left-0 right-0 h-0.5"
                        style={{ backgroundColor: config.accentColor }}
                      />
                    )}
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-semibold",
                      config.headerStyle === style.value
                        ? "text-brand-700"
                        : "text-gray-600"
                    )}
                  >
                    {style.label}
                  </span>
                </button>
              ))}
            </div>
          </DesignerSection>

          <Separator />

          {/* Watermark */}
          <DesignerSection title="Watermark" icon={EyeOff}>
            <label className="flex items-center gap-3 cursor-pointer">
              <Checkbox
                checked={config.watermark.enabled}
                onCheckedChange={(checked) =>
                  updateConfig({
                    watermark: {
                      ...config.watermark,
                      enabled: checked as boolean,
                    },
                  })
                }
                className="data-[state=checked]:bg-brand-600 data-[state=checked]:border-brand-600"
              />
              <div>
                <p className="text-xs font-medium text-gray-800">
                  Enable Watermark
                </p>
                <p className="text-[10px] text-muted-foreground">
                  Diagonal text overlay on all pages
                </p>
              </div>
            </label>

            {config.watermark.enabled && (
              <div className="pl-7 space-y-3 mt-2">
                <div className="flex gap-2 flex-wrap">
                  {["CONFIDENTIAL", "DRAFT", "INTERNAL"].map((text) => (
                    <button
                      key={text}
                      onClick={() =>
                        updateConfig({
                          watermark: {
                            ...config.watermark,
                            text,
                          },
                        })
                      }
                      className={cn(
                        "text-[10px] px-2 py-1 rounded border font-semibold transition-colors",
                        config.watermark.text === text
                          ? "bg-gray-800 text-white border-gray-800"
                          : "bg-gray-50 text-gray-600 border-gray-200 hover:bg-gray-100"
                      )}
                    >
                      {text}
                    </button>
                  ))}
                </div>

                <div className="space-y-1">
                  <Label className="text-[10px] text-muted-foreground">
                    Custom text
                  </Label>
                  <Input
                    value={config.watermark.text}
                    onChange={(e) =>
                      updateConfig({
                        watermark: {
                          ...config.watermark,
                          text: e.target.value.toUpperCase(),
                        },
                      })
                    }
                    placeholder="CONFIDENTIAL"
                    className="h-8 text-xs border-gray-200 uppercase"
                    maxLength={20}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-[10px] text-muted-foreground">
                      Opacity
                    </Label>
                    <span className="text-[10px] font-mono text-gray-600">
                      {Math.round(config.watermark.opacity * 100)}%
                    </span>
                  </div>
                  <Slider
                    value={[config.watermark.opacity * 100]}
                    onValueChange={([v]) =>
                      updateConfig({
                        watermark: {
                          ...config.watermark,
                          opacity: v / 100,
                        },
                      })
                    }
                    min={3}
                    max={20}
                    step={1}
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </DesignerSection>

          <Separator />

          {/* Other Options */}
          <DesignerSection title="Options" icon={Eye}>
            <div className="space-y-2.5">
              {[
                {
                  key: "showPageNumbers" as const,
                  label: "Show page numbers",
                  sub: "Page X of Y in header",
                },
                {
                  key: "showGeneratedDate" as const,
                  label: "Show generated date",
                  sub: "Timestamp in footer",
                },
                {
                  key: "compactMode" as const,
                  label: "Compact mode",
                  sub: "Reduced spacing — more content per page",
                },
              ].map((opt) => (
                <label
                  key={opt.key}
                  className="flex items-start gap-3 cursor-pointer"
                >
                  <Checkbox
                    checked={config[opt.key]}
                    onCheckedChange={(checked) =>
                      updateConfig({ [opt.key]: checked as boolean })
                    }
                    className="mt-0.5 data-[state=checked]:bg-brand-600 data-[state=checked]:border-brand-600"
                  />
                  <div>
                    <p className="text-xs font-medium text-gray-800">
                      {opt.label}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {opt.sub}
                    </p>
                  </div>
                </label>
              ))}
            </div>
          </DesignerSection>

          <Separator />

          {/* Action buttons */}
          <div className="flex items-center justify-between gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={resetToDefault}
              className="text-xs h-8 text-muted-foreground hover:text-gray-700"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1" />
              Reset Default
            </Button>

            <Button
              size="sm"
              onClick={saveConfig}
              disabled={saving}
              className="text-xs h-8 bg-brand-600 hover:bg-brand-700 text-white font-semibold gap-1.5"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              {saving ? "Saving..." : "Save Layout"}
            </Button>
          </div>
        </CardContent>
      )}
    </Card>
  );
}
