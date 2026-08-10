import { View, Text, StyleSheet } from "@react-pdf/renderer";

interface PageHeaderProps {
  centerName: string;
  reportTitle: string;
  accentColor?: string;
  headerStyle?: "stripe" | "line" | "none";
  showPageNumbers?: boolean;
}

export default function PageHeader({
  centerName,
  reportTitle,
  accentColor = "#1d4ed8",
  headerStyle = "stripe",
  showPageNumbers = true,
}: PageHeaderProps) {
  const isStripe = headerStyle === "stripe";
  const isLine = headerStyle === "line";

  const styles = StyleSheet.create({
    header: {
      position: "absolute" as const,
      top: 0,
      left: 0,
      right: 0,
      height: 40,
      backgroundColor: isStripe ? accentColor : "#ffffff",
      borderBottomWidth: isLine ? 2 : 0,
      borderBottomColor: accentColor,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 40,
    },
    headerLeft: {
      fontFamily: "Helvetica-Bold",
      fontSize: 8,
      color: isStripe ? "rgba(255,255,255,0.9)" : accentColor,
      letterSpacing: 0.5,
    },
    pageNumber: {
      fontFamily: "Helvetica-Bold",
      fontSize: 8,
      color: isStripe ? "#ffffff" : "#6b7280",
    },
  });

  return (
    <View style={styles.header} fixed>
      <Text style={styles.headerLeft}>
        {centerName.toUpperCase()} · CARETRACK
      </Text>
      {showPageNumbers ? (
        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) =>
            `${reportTitle} · Page ${pageNumber} of ${totalPages}`
          }
        />
      ) : (
        <Text style={styles.pageNumber}>{reportTitle}</Text>
      )}
    </View>
  );
}
