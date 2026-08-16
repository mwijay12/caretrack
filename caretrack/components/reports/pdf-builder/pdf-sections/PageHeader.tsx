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
  if (headerStyle === "none") {
    if (!showPageNumbers) return null;
    return (
      <View
        style={{
          position: "absolute",
          top: 12,
          right: 40,
          flexDirection: "row",
          justifyContent: "flex-end",
        }}
        fixed
      >
        <Text
          style={{
            fontFamily: "Helvetica",
            fontSize: 7.5,
            color: "#94a3b8",
          }}
          render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
        />
      </View>
    );
  }

  const isStripe = headerStyle === "stripe";
  const isLine = headerStyle === "line";

  const styles = StyleSheet.create({
    header: {
      position: "absolute" as const,
      top: 0,
      left: 0,
      right: 0,
      height: 38,
      backgroundColor: isStripe ? accentColor : "#ffffff",
      borderBottomWidth: isLine ? 2.5 : 0,
      borderBottomColor: accentColor,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: 36,
    },
    headerLeft: {
      fontFamily: "Helvetica-Bold",
      fontSize: 8,
      color: isStripe ? "#ffffff" : accentColor,
      letterSpacing: 0.5,
    },
    pageNumber: {
      fontFamily: "Helvetica-Bold",
      fontSize: 7.5,
      color: isStripe ? "rgba(255,255,255,0.9)" : "#64748b",
    },
  });

  return (
    <View style={styles.header} fixed>
      <Text style={styles.headerLeft}>
        {centerName.toUpperCase()} &bull; CARETRACK
      </Text>
      {showPageNumbers ? (
        <Text
          style={styles.pageNumber}
          render={({ pageNumber, totalPages }) =>
            `${reportTitle} &bull; Page ${pageNumber} of ${totalPages}`
          }
        />
      ) : (
        <Text style={styles.pageNumber}>{reportTitle}</Text>
      )}
    </View>
  );
}
