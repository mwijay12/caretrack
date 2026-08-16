import { StyleSheet } from "@react-pdf/renderer";
import { PDFLayoutConfig, getBodyFont, getBoldFont } from "./layoutConfig";

export function buildDynamicStyles(config: PDFLayoutConfig) {
  const accent = config.accentColor || "#1d4ed8";
  const bodyFont = getBodyFont(config.fontStyle);
  const boldFont = getBoldFont(config.fontStyle);
  const spacing = config.compactMode ? 0.7 : 1;

  const styles = StyleSheet.create({
    page: {
      fontFamily: bodyFont,
      fontSize: 10,
      color: "#111827",
      backgroundColor: "#ffffff",
      paddingTop: config.compactMode ? 48 : 60,
      paddingBottom: config.compactMode ? 48 : 60,
      paddingHorizontal: config.compactMode ? 30 : 40,
    },
    sectionHeader: {
      backgroundColor:
        config.headerStyle === "stripe" ? accent : "transparent",
      borderBottomWidth: config.headerStyle === "line" ? 2 : 0,
      borderBottomColor: accent,
      padding:
        config.headerStyle === "stripe"
          ? 6
          : config.compactMode
          ? 3
          : 5,
      marginBottom: config.compactMode ? 6 : 8,
      borderRadius: config.headerStyle === "stripe" ? 2 : 0,
    },
    sectionHeaderText: {
      fontFamily: boldFont,
      fontSize: 9,
      color: config.headerStyle === "stripe" ? "#ffffff" : accent,
      textTransform: "uppercase" as const,
      letterSpacing: 0.8,
    },
    h1: {
      fontFamily: boldFont,
      fontSize: 22,
      color: accent,
    },
    h2: {
      fontFamily: boldFont,
      fontSize: 16,
      color: accent,
    },
    h3: {
      fontFamily: boldFont,
      fontSize: 12,
      color: "#111827",
    },
    body: {
      fontFamily: bodyFont,
      fontSize: 10,
      color: "#374151",
      lineHeight: 1.5,
    },
    small: {
      fontFamily: bodyFont,
      fontSize: 8,
      color: "#6b7280",
    },
    bold: {
      fontFamily: boldFont,
    },
    mt8: { marginTop: Math.round(8 * spacing) },
    mt12: { marginTop: Math.round(12 * spacing) },
    mt16: { marginTop: Math.round(16 * spacing) },
    mt24: { marginTop: Math.round(24 * spacing) },
    mb8: { marginBottom: Math.round(8 * spacing) },
    mb12: { marginBottom: Math.round(12 * spacing) },
    mb16: { marginBottom: Math.round(16 * spacing) },

    divider: {
      borderBottomWidth: 1,
      borderBottomColor: "#e5e7eb",
      marginVertical: Math.round(12 * spacing),
    },
    dividerAccent: {
      borderBottomWidth: 2,
      borderBottomColor: accent,
      marginVertical: Math.round(12 * spacing),
    },
    tableHeaderRow: {
      flexDirection: "row" as const,
      backgroundColor: accent,
      paddingHorizontal: 6,
      paddingVertical: config.compactMode ? 4 : 5,
    },
    tableHeaderCell: {
      fontFamily: boldFont,
      fontSize: 8,
      color: "#ffffff",
      textTransform: "uppercase" as const,
      letterSpacing: 0.5,
    },
    tableRow: {
      flexDirection: "row" as const,
      paddingHorizontal: 6,
      paddingVertical: config.compactMode ? 3 : 4,
      borderBottomWidth: 1,
      borderBottomColor: "#f3f4f6",
    },
    tableCell: {
      fontFamily: bodyFont,
      fontSize: 8,
      color: "#374151",
    },
    statCard: {
      flex: 1,
      minWidth: "22%",
      backgroundColor: "#f9fafb",
      borderWidth: 1,
      borderColor: "#e5e7eb",
      borderLeftWidth: 3,
      borderLeftColor: accent,
      borderRadius: 4,
      padding: config.compactMode ? 8 : 10,
      alignItems: "center" as const,
    },
    statValue: {
      fontFamily: boldFont,
      fontSize: config.compactMode ? 18 : 22,
      color: accent,
      marginBottom: 3,
    },
    statLabel: {
      fontFamily: bodyFont,
      fontSize: 7,
      color: "#6b7280",
      textTransform: "uppercase" as const,
      letterSpacing: 0.5,
      textAlign: "center" as const,
    },
    card: {
      backgroundColor: "#f9fafb",
      borderWidth: 1,
      borderColor: "#e5e7eb",
      borderRadius: 4,
      padding: config.compactMode ? 8 : 12,
      marginBottom: config.compactMode ? 6 : 8,
    },
    pageHeader: {
      position: "absolute" as const,
      top: 0,
      left: 0,
      right: 0,
      height: config.compactMode ? 32 : 40,
      backgroundColor:
        config.headerStyle !== "none" ? accent : "#f9fafb",
      borderBottomWidth: config.headerStyle === "none" ? 1 : 0,
      borderBottomColor: "#e5e7eb",
      flexDirection: "row" as const,
      alignItems: "center" as const,
      justifyContent: "space-between" as const,
      paddingHorizontal: 40,
    },
    pageHeaderText: {
      fontFamily: boldFont,
      fontSize: 8,
      color: config.headerStyle !== "none" ? "#ffffff" : "#6b7280",
      letterSpacing: 0.5,
    },
    pageFooter: {
      position: "absolute" as const,
      bottom: 0,
      left: 0,
      right: 0,
      height: config.compactMode ? 32 : 40,
      borderTopWidth: 1,
      borderTopColor: accent + "40",
      flexDirection: "row" as const,
      alignItems: "center" as const,
      justifyContent: "space-between" as const,
      paddingHorizontal: 40,
      backgroundColor: "#f9fafb",
    },
  });

  return styles;
}

export function buildWatermarkStyle(config: PDFLayoutConfig) {
  const opacity = config.watermark.opacity > 0.02 ? config.watermark.opacity : 0.12;
  const accent = config.accentColor || "#1e293b";

  return StyleSheet.create({
    watermark: {
      position: "absolute" as const,
      top: 260,
      left: -20,
      width: 580,
      textAlign: "center" as const,
      fontFamily: getBoldFont(config.fontStyle),
      fontSize: 54,
      color: accent,
      opacity: opacity,
      transform: "rotate(-35deg)",
      letterSpacing: 8,
    },
  });
}
