export interface WatermarkConfig {
  enabled: boolean;
  text: string;
  opacity: number;
}

export interface PDFLayoutConfig {
  theme: "professional" | "minimal" | "government" | "compact";
  accentColor: string;
  fontStyle: "sans" | "serif" | "mono";
  headerStyle: "stripe" | "line" | "none";
  orientation: "portrait" | "landscape";
  watermark: WatermarkConfig;
  showPageNumbers: boolean;
  showGeneratedDate: boolean;
  compactMode: boolean;
}

export const DEFAULT_LAYOUT_CONFIG: PDFLayoutConfig = {
  theme: "professional",
  accentColor: "#1d4ed8",
  fontStyle: "sans",
  headerStyle: "stripe",
  orientation: "portrait",
  watermark: {
    enabled: false,
    text: "CONFIDENTIAL",
    opacity: 0.06,
  },
  showPageNumbers: true,
  showGeneratedDate: true,
  compactMode: false,
};

export type ThemeName = PDFLayoutConfig["theme"];

export interface ThemePreset extends Partial<PDFLayoutConfig> {
  name: ThemeName;
  label: string;
  description: string;
  previewBg: string;
  previewAccent: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    name: "professional",
    label: "Professional",
    description: "Blue brand colors with full header stripe",
    previewBg: "#f8fafc",
    previewAccent: "#1d4ed8",
    accentColor: "#1d4ed8",
    fontStyle: "sans",
    headerStyle: "stripe",
    compactMode: false,
    watermark: {
      enabled: false,
      text: "CONFIDENTIAL",
      opacity: 0.06,
    },
  },
  {
    name: "minimal",
    label: "Minimal",
    description: "Clean gray tones with subtle lines",
    previewBg: "#ffffff",
    previewAccent: "#374151",
    accentColor: "#374151",
    fontStyle: "sans",
    headerStyle: "line",
    compactMode: false,
    watermark: {
      enabled: false,
      text: "DRAFT",
      opacity: 0.06,
    },
  },
  {
    name: "government",
    label: "Government",
    description: "Dark navy, formal serif font",
    previewBg: "#f0f4f8",
    previewAccent: "#1e3a5f",
    accentColor: "#1e3a5f",
    fontStyle: "serif",
    headerStyle: "stripe",
    compactMode: false,
    watermark: {
      enabled: true,
      text: "CONFIDENTIAL",
      opacity: 0.07,
    },
  },
  {
    name: "compact",
    label: "Compact",
    description: "Teal accent, reduced spacing, more data per page",
    previewBg: "#f0fdfa",
    previewAccent: "#0d9488",
    accentColor: "#0d9488",
    fontStyle: "sans",
    headerStyle: "line",
    compactMode: true,
    watermark: {
      enabled: false,
      text: "DRAFT",
      opacity: 0.06,
    },
  },
];

export const ACCENT_COLOR_PRESETS = [
  { label: "Brand Blue", color: "#1d4ed8" },
  { label: "Navy", color: "#1e3a5f" },
  { label: "Teal", color: "#0d9488" },
  { label: "Forest", color: "#166534" },
  { label: "Purple", color: "#7c3aed" },
  { label: "Red", color: "#dc2626" },
  { label: "Orange", color: "#ea580c" },
  { label: "Charcoal", color: "#374151" },
] as const;

export function getBodyFont(fontStyle: PDFLayoutConfig["fontStyle"]): string {
  switch (fontStyle) {
    case "serif":
      return "Times-Roman";
    case "mono":
      return "Courier";
    default:
      return "Helvetica";
  }
}

export function getBoldFont(fontStyle: PDFLayoutConfig["fontStyle"]): string {
  switch (fontStyle) {
    case "serif":
      return "Times-Bold";
    case "mono":
      return "Courier-Bold";
    default:
      return "Helvetica-Bold";
  }
}

export function applyThemePreset(
  currentConfig: PDFLayoutConfig,
  themeName: ThemeName
): PDFLayoutConfig {
  const preset = THEME_PRESETS.find((t) => t.name === themeName);
  if (!preset) return currentConfig;

  return {
    ...currentConfig,
    theme: themeName,
    ...(preset.accentColor && { accentColor: preset.accentColor }),
    ...(preset.fontStyle && { fontStyle: preset.fontStyle }),
    ...(preset.headerStyle && { headerStyle: preset.headerStyle }),
    ...(preset.compactMode !== undefined && { compactMode: preset.compactMode }),
    ...(preset.watermark && { watermark: preset.watermark }),
  };
}
