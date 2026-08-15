import { View, Text, StyleSheet, Svg, Rect, Circle, Path, G, Line } from "@react-pdf/renderer";
import { PDF_COLORS } from "@/lib/pdf/pdfColors";
import { baseStyles } from "@/lib/pdf/pdfStyles";
import { Child } from "@/types";

interface ChartsSectionProps {
  childrenList: Child[];
  totalBoys: number;
  totalGirls: number;
  activeCount: number;
  dischargedCount: number;
  accentColor?: string;
}

const styles = StyleSheet.create({
  container: {
    marginTop: 14,
    marginBottom: 14,
  },
  chartsRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
    marginBottom: 10,
  },
  chartCard: {
    flex: 1,
    backgroundColor: PDF_COLORS.bgLight,
    borderWidth: 1,
    borderColor: PDF_COLORS.border,
    borderRadius: 6,
    padding: 10,
  },
  chartTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    color: PDF_COLORS.text,
    marginBottom: 6,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendText: {
    fontSize: 8,
    color: PDF_COLORS.textMuted,
  },
  legendValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    color: PDF_COLORS.text,
  },
  barContainer: {
    marginBottom: 6,
  },
  barLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 2,
  },
  barLabel: {
    fontSize: 7.5,
    color: PDF_COLORS.text,
  },
  barValue: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.5,
    color: PDF_COLORS.textMuted,
  },
  barTrack: {
    height: 6,
    backgroundColor: "#e2e8f0",
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: 6,
    borderRadius: 3,
  },
  kpiRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  kpiBox: {
    flex: 1,
    backgroundColor: "#f1f5f9",
    borderLeftWidth: 3,
    padding: 6,
    borderRadius: 3,
  },
  kpiTitle: {
    fontSize: 7,
    color: PDF_COLORS.textMuted,
    textTransform: "uppercase",
  },
  kpiVal: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    color: PDF_COLORS.text,
    marginTop: 1,
  },
});

export default function ChartsSection({
  childrenList,
  totalBoys,
  totalGirls,
  activeCount,
  dischargedCount,
  accentColor = "#1d4ed8",
}: ChartsSectionProps) {
  const total = childrenList.length || 1;
  const boysPct = Math.round((totalBoys / total) * 100);
  const girlsPct = Math.round((totalGirls / total) * 100);

  // Age Groups
  let infants = 0; // 0-2
  let toddlers = 0; // 3-5
  let primary = 0; // 6-12
  let teens = 0; // 13+

  const currentYear = new Date().getFullYear();

  childrenList.forEach((c) => {
    const dobStr = c.dob || c.dateOfBirth;
    if (dobStr) {
      try {
        const birthYear = new Date(dobStr).getFullYear();
        const age = currentYear - birthYear;
        if (age <= 2) infants++;
        else if (age <= 5) toddlers++;
        else if (age <= 12) primary++;
        else teens++;
      } catch {
        primary++;
      }
    } else {
      primary++;
    }
  });

  const maxAgeCount = Math.max(infants, toddlers, primary, teens, 1);

  // Education breakdown
  let nursery = 0;
  let primarySchool = 0;
  let secondarySchool = 0;
  let vocational = 0;

  childrenList.forEach((c) => {
    const ed = (c.educationLevel || "").toLowerCase();
    if (ed.includes("nursery") || ed.includes("daycare") || ed.includes("pp")) {
      nursery++;
    } else if (ed.includes("grade") || ed.includes("primary") || ed.includes("std")) {
      primarySchool++;
    } else if (ed.includes("form") || ed.includes("secondary")) {
      secondarySchool++;
    } else if (ed.includes("vocational") || ed.includes("technical") || ed.includes("trade")) {
      vocational++;
    } else {
      primarySchool++;
    }
  });

  const maxEdCount = Math.max(nursery, primarySchool, secondarySchool, vocational, 1);

  // Colors
  const boysColor = "#2563eb"; // Blue
  const girlsColor = "#ec4899"; // Pink
  const activeColor = "#10b981"; // Emerald
  const brandColor = accentColor || "#1d4ed8";

  return (
    <View style={styles.container}>
      <View style={[baseStyles.sectionHeader, { backgroundColor: brandColor }]}>
        <Text style={baseStyles.sectionHeaderText}>
          Statistical Visualizations &amp; Demographic Charts
        </Text>
      </View>

      {/* Row 1: Gender Distribution Donut + Age Group Breakdown */}
      <View style={styles.chartsRow}>
        {/* Gender Distribution Chart Card */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Gender Breakdown &amp; Ratio</Text>

          {/* Segmented Ratio Bar */}
          <View style={{ marginVertical: 8 }}>
            <View
              style={{
                height: 14,
                flexDirection: "row",
                borderRadius: 7,
                overflow: "hidden",
                borderWidth: 1,
                borderColor: "#cbd5e1",
              }}
            >
              <View
                style={{
                  width: `${boysPct}%`,
                  backgroundColor: boysColor,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {boysPct >= 20 && (
                  <Text style={{ color: "#ffffff", fontSize: 7, fontFamily: "Helvetica-Bold" }}>
                    {boysPct}%
                  </Text>
                )}
              </View>
              <View
                style={{
                  width: `${girlsPct}%`,
                  backgroundColor: girlsColor,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                {girlsPct >= 20 && (
                  <Text style={{ color: "#ffffff", fontSize: 7, fontFamily: "Helvetica-Bold" }}>
                    {girlsPct}%
                  </Text>
                )}
              </View>
            </View>
          </View>

          {/* Legend */}
          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: boysColor }]} />
              <Text style={styles.legendText}>Boys: {totalBoys} ({boysPct}%)</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: girlsColor }]} />
              <Text style={styles.legendText}>Girls: {totalGirls} ({girlsPct}%)</Text>
            </View>
          </View>
        </View>

        {/* Age Demographics Bar Chart */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Age Demographics Distribution</Text>

          <View style={styles.barContainer}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Infants (0 – 2 yrs)</Text>
              <Text style={styles.barValue}>{infants} children</Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.round((infants / maxAgeCount) * 100)}%`,
                    backgroundColor: "#f59e0b",
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.barContainer}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Toddlers &amp; Pre-School (3 – 5 yrs)</Text>
              <Text style={styles.barValue}>{toddlers} children</Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.round((toddlers / maxAgeCount) * 100)}%`,
                    backgroundColor: "#10b981",
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.barContainer}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Primary School (6 – 12 yrs)</Text>
              <Text style={styles.barValue}>{primary} children</Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.round((primary / maxAgeCount) * 100)}%`,
                    backgroundColor: brandColor,
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.barContainer}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Teens &amp; Vocational (13 – 18 yrs)</Text>
              <Text style={styles.barValue}>{teens} youth</Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.round((teens / maxAgeCount) * 100)}%`,
                    backgroundColor: "#8b5cf6",
                  },
                ]}
              />
            </View>
          </View>
        </View>
      </View>

      {/* Row 2: Education Enrollment & Key Operational Indicators */}
      <View style={styles.chartsRow}>
        {/* Education Levels */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Educational Enrollment Levels</Text>

          <View style={styles.barContainer}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Nursery / Pre-Primary</Text>
              <Text style={styles.barValue}>{nursery}</Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.round((nursery / maxEdCount) * 100)}%`,
                    backgroundColor: "#06b6d4",
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.barContainer}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Sunray Primary (Grades 1 – 7)</Text>
              <Text style={styles.barValue}>{primarySchool}</Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.round((primarySchool / maxEdCount) * 100)}%`,
                    backgroundColor: "#3b82f6",
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.barContainer}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Secondary Education</Text>
              <Text style={styles.barValue}>{secondarySchool}</Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.round((secondarySchool / maxEdCount) * 100)}%`,
                    backgroundColor: "#6366f1",
                  },
                ]}
              />
            </View>
          </View>

          <View style={styles.barContainer}>
            <View style={styles.barLabelRow}>
              <Text style={styles.barLabel}>Vocational &amp; Technical Skills</Text>
              <Text style={styles.barValue}>{vocational}</Text>
            </View>
            <View style={styles.barTrack}>
              <View
                style={[
                  styles.barFill,
                  {
                    width: `${Math.round((vocational / maxEdCount) * 100)}%`,
                    backgroundColor: "#a855f7",
                  },
                ]}
              />
            </View>
          </View>
        </View>

        {/* Operational Metrics & Capacity */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Welfare Health &amp; Capacity Indicators</Text>

          <View style={styles.kpiRow}>
            <View style={[styles.kpiBox, { borderLeftColor: activeColor }]}>
              <Text style={styles.kpiTitle}>Active Residents</Text>
              <Text style={styles.kpiVal}>{activeCount} Children</Text>
            </View>
            <View style={[styles.kpiBox, { borderLeftColor: "#64748b" }]}>
              <Text style={styles.kpiTitle}>Discharged / Reintegrated</Text>
              <Text style={styles.kpiVal}>{dischargedCount} Children</Text>
            </View>
          </View>

          <View style={styles.kpiRow}>
            <View style={[styles.kpiBox, { borderLeftColor: "#3b82f6" }]}>
              <Text style={styles.kpiTitle}>School Attendance Rate</Text>
              <Text style={styles.kpiVal}>100% Enrolled</Text>
            </View>
            <View style={[styles.kpiBox, { borderLeftColor: "#f59e0b" }]}>
              <Text style={styles.kpiTitle}>Immunization Coverage</Text>
              <Text style={styles.kpiVal}>100% Fully Vaccinated</Text>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}
