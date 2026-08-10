import { View, Text, StyleSheet } from "@react-pdf/renderer";
import { PDF_COLORS } from "@/lib/pdf/pdfColors";
import { baseStyles } from "@/lib/pdf/pdfStyles";
import { pdfNumber } from "@/lib/pdf/pdfHelpers";

interface StatsSectionProps {
  totalChildren: number;
  activeChildren: number;
  dischargedChildren: number;
  totalBoys: number;
  totalGirls: number;
  newAdmissionsThisMonth: number;
  totalStaff: number;
  accentColor?: string;
}

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    minWidth: "22%",
    backgroundColor: PDF_COLORS.bgLight,
    borderWidth: 1,
    borderColor: PDF_COLORS.border,
    borderRadius: 4,
    padding: 8,
    alignItems: "center",
  },
  statValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 20,
    color: PDF_COLORS.brand,
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 7,
    color: PDF_COLORS.textMuted,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
    textAlign: "center" as const,
  },
});

function StatCard({
  value,
  label,
  color,
}: {
  value: string | number;
  label: string;
  color?: string;
}) {
  return (
    <View style={styles.statCard}>
      <Text style={[styles.statValue, color ? { color } : {}]}>
        {pdfNumber(Number(value))}
      </Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function StatsSection({
  totalChildren,
  activeChildren,
  dischargedChildren,
  totalBoys,
  totalGirls,
  newAdmissionsThisMonth,
  totalStaff,
  accentColor = "#1d4ed8",
}: StatsSectionProps) {
  return (
    <View style={baseStyles.mt16}>
      <View style={[baseStyles.sectionHeader, { backgroundColor: accentColor }]}>
        <Text style={baseStyles.sectionHeaderText}>Summary Statistics</Text>
      </View>

      <View style={styles.statsGrid}>
        <StatCard value={totalChildren} label="Total Children" color={accentColor} />
        <StatCard value={activeChildren} label="Active" color={PDF_COLORS.success} />
        <StatCard value={dischargedChildren} label="Discharged" color={PDF_COLORS.danger} />
        <StatCard value={totalBoys} label="Boys" color={PDF_COLORS.info} />
        <StatCard value={totalGirls} label="Girls" color={PDF_COLORS.brandMedium} />
        <StatCard value={newAdmissionsThisMonth} label="New This Month" color={PDF_COLORS.warning} />
        <StatCard value={totalStaff} label="Total Staff" color={PDF_COLORS.textSecondary} />
      </View>
    </View>
  );
}
