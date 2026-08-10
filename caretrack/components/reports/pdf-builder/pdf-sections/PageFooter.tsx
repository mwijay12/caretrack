import { View, Text, StyleSheet } from "@react-pdf/renderer";
import { PDF_COLORS } from "@/lib/pdf/pdfColors";

interface PageFooterProps {
  generatedAt: string;
  refNumber: string;
  accentColor?: string;
  showGeneratedDate?: boolean;
}

export default function PageFooter({
  generatedAt,
  refNumber,
  accentColor = PDF_COLORS.brand,
  showGeneratedDate = true,
}: PageFooterProps) {
  const styles = StyleSheet.create({
    footer: {
      position: "absolute" as const,
      bottom: 0,
      left: 0,
      right: 0,
      height: 40,
      borderTopWidth: 1,
      borderTopColor: accentColor + "40",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 40,
      backgroundColor: PDF_COLORS.bgLight,
    },
    footerText: {
      fontSize: 7,
      color: PDF_COLORS.textLight,
    },
    footerMono: {
      fontFamily: "Courier",
      fontSize: 7,
      color: PDF_COLORS.textMuted,
    },
    confidential: {
      fontSize: 7,
      color: PDF_COLORS.textLight,
      fontFamily: "Helvetica-Bold",
      textTransform: "uppercase" as const,
      letterSpacing: 0.5,
    },
  });

  return (
    <View style={styles.footer} fixed>
      <Text style={styles.footerText}>
        {showGeneratedDate ? `Generated: ${generatedAt}` : ""}
      </Text>
      <Text style={styles.confidential}>Confidential — Authorized Use Only</Text>
      <Text style={styles.footerMono}>{refNumber}</Text>
    </View>
  );
}
