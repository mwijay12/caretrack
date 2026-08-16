import { View, Text, StyleSheet } from "@react-pdf/renderer";
import { PDF_COLORS } from "@/lib/pdf/pdfColors";
import { baseStyles } from "@/lib/pdf/pdfStyles";
import { pdfDate } from "@/lib/pdf/pdfHelpers";

interface SignaturesSectionProps {
  preparedBy?: string;
  preparedDate?: string;
  accentColor?: string;
  founderName?: string;
}

const styles = StyleSheet.create({
  container: {
    marginTop: 18,
    marginBottom: 12,
  },
  sigGrid: {
    flexDirection: "row",
    gap: 16,
    marginTop: 10,
  },
  sigBox: {
    flex: 1,
    backgroundColor: PDF_COLORS.bgLight,
    borderWidth: 1,
    borderColor: PDF_COLORS.border,
    borderRadius: 6,
    padding: 10,
  },
  sigRole: {
    fontSize: 7.5,
    color: PDF_COLORS.textMuted,
    textTransform: "uppercase",
    fontFamily: "Helvetica-Bold",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  sigLine: {
    borderBottomWidth: 1,
    borderBottomColor: "#94a3b8",
    height: 28,
    marginBottom: 6,
  },
  sigName: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8.5,
    color: PDF_COLORS.text,
  },
  sigMeta: {
    fontSize: 7,
    color: PDF_COLORS.textMuted,
    marginTop: 1,
  },
  sealBox: {
    width: 110,
    backgroundColor: "#eff6ff",
    borderWidth: 1,
    borderColor: "#bfdbfe",
    borderRadius: 6,
    padding: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  sealTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7,
    color: "#1e40af",
    textTransform: "uppercase",
    textAlign: "center",
    marginBottom: 3,
  },
  sealDate: {
    fontSize: 7,
    color: "#2563eb",
    textAlign: "center",
  },
});

export default function SignaturesSection({
  preparedBy = "David Mwijay (Senior Social Worker)",
  preparedDate,
  accentColor = "#1d4ed8",
  founderName = "Madam Upendo Nelson Ngoda",
}: SignaturesSectionProps) {
  const currentDate = preparedDate || pdfDate(new Date().toISOString());

  return (
    <View style={styles.container}>
      <View style={[baseStyles.sectionHeader, { backgroundColor: accentColor }]}>
        <Text style={baseStyles.sectionHeaderText}>
          Official Verification &amp; Statutory Authorization
        </Text>
      </View>

      <View style={styles.sigGrid}>
        {/* Box 1: Founder & Executive Director */}
        <View style={styles.sigBox}>
          <Text style={styles.sigRole}>Executive Approval</Text>
          <View style={styles.sigLine} />
          <Text style={styles.sigName}>{founderName}</Text>
          <Text style={styles.sigMeta}>Founder &amp; Executive Director</Text>
        </View>

        {/* Box 2: Casework / Social Worker */}
        <View style={styles.sigBox}>
          <Text style={styles.sigRole}>Casework &amp; Welfare Verification</Text>
          <View style={styles.sigLine} />
          <Text style={styles.sigName}>
            {preparedBy.includes("David") ? preparedBy : `${preparedBy} / David Mwijay`}
          </Text>
          <Text style={styles.sigMeta}>Senior Social Worker &bull; Case Lead</Text>
        </View>

        {/* Box 3: Official Seal */}
        <View style={styles.sealBox}>
          <Text style={styles.sealTitle}>Official Center Seal</Text>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              borderWidth: 1,
              borderColor: "#3b82f6",
              borderStyle: "dashed",
              alignItems: "center",
              justifyContent: "center",
              marginVertical: 4,
            }}
          >
            <Text style={{ fontSize: 6.5, color: "#1d4ed8", fontFamily: "Helvetica-Bold" }}>
              JCH-TZ
            </Text>
          </View>
          <Text style={styles.sealDate}>{currentDate}</Text>
        </View>
      </View>
    </View>
  );
}
