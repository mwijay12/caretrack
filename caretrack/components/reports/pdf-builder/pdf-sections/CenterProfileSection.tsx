import { View, Text, StyleSheet } from "@react-pdf/renderer";
import { PDF_COLORS } from "@/lib/pdf/pdfColors";
import { baseStyles } from "@/lib/pdf/pdfStyles";
import { CenterSettings } from "@/types";

interface CenterProfileSectionProps {
  centerSettings: CenterSettings | null;
  accentColor?: string;
}

const styles = StyleSheet.create({
  container: {
    marginTop: 14,
    marginBottom: 14,
  },
  card: {
    backgroundColor: PDF_COLORS.bgLight,
    borderWidth: 1,
    borderColor: PDF_COLORS.border,
    borderRadius: 6,
    padding: 10,
    marginTop: 6,
  },
  quoteBox: {
    borderLeftWidth: 3,
    borderLeftColor: "#2563eb",
    backgroundColor: "#eff6ff",
    padding: 8,
    borderRadius: 4,
    marginBottom: 8,
  },
  quoteTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8.5,
    color: "#1e40af",
    marginBottom: 2,
    textTransform: "uppercase",
  },
  quoteText: {
    fontSize: 8,
    color: "#1e293b",
    lineHeight: 1.35,
  },
  boldLabel: {
    fontFamily: "Helvetica-Bold",
    color: "#0f172a",
  },
  gridRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  gridCol: {
    flex: 1,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 4,
    padding: 6,
  },
  colHeader: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.5,
    color: PDF_COLORS.textMuted,
    textTransform: "uppercase",
    marginBottom: 3,
  },
  colContent: {
    fontSize: 7.5,
    color: PDF_COLORS.text,
    lineHeight: 1.3,
  },
  leadershipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 6,
  },
  leaderBadge: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 3,
    paddingVertical: 3,
    paddingHorizontal: 6,
  },
  leaderName: {
    fontFamily: "Helvetica-Bold",
    fontSize: 7.5,
    color: "#0f172a",
  },
  leaderRole: {
    fontSize: 6.5,
    color: "#64748b",
  },
});

export default function CenterProfileSection({
  centerSettings,
  accentColor = "#1d4ed8",
}: CenterProfileSectionProps) {
  const centerName =
    centerSettings?.centerName || "Jerusalem Children's Home Foundation";
  const founder =
    centerSettings?.founder || "Madam Upendo Nelson Ngoda";
  const vision =
    centerSettings?.vision ||
    "To be home where children living in difficult situations get a chance of starting the new life from early childhood.(new life ,new beggining)";
  const mission =
    centerSettings?.mission ||
    "To offer a favourable living condition, together with accessibility of welfare services to children living at Jerusalem Children centre.";
  const address =
    centerSettings?.centerAddress ||
    "Plot no 232, Block 15, Kiziza Street, Kigamboni, Kibada, Dar es Salaam, Tanzania";
  const phone = centerSettings?.centerPhone || "+255 754 711 218";
  const email = centerSettings?.centerEmail || "jjcjerusalem@gmail.com";
  const website = centerSettings?.website || "https://jerusalem.or.tz";

  return (
    <View style={styles.container}>
      <View style={[baseStyles.sectionHeader, { backgroundColor: accentColor }]}>
        <Text style={baseStyles.sectionHeaderText}>
          Center Overview &amp; Institutional Governance
        </Text>
      </View>

      <View style={styles.card}>
        {/* Mission & Vision Callout */}
        <View style={[styles.quoteBox, { borderLeftColor: accentColor }]}>
          <Text style={[styles.quoteTitle, { color: accentColor }]}>
            Vision &amp; Founding Statement &bull; Founder: {founder}
          </Text>
          <Text style={styles.quoteText}>
            &ldquo;{vision}&rdquo;
          </Text>
          <Text style={[styles.quoteText, { marginTop: 3 }]}>
            <Text style={styles.boldLabel}>Mission: </Text>&ldquo;{mission}&rdquo;
          </Text>
        </View>

        {/* 2-Column Info: Location & Core Services */}
        <View style={styles.gridRow}>
          <View style={styles.gridCol}>
            <Text style={styles.colHeader}>Physical Location &amp; Contacts</Text>
            <Text style={styles.colContent}>
              <Text style={styles.boldLabel}>Address: </Text>{address}
            </Text>
            <Text style={styles.colContent}>
              <Text style={styles.boldLabel}>Phone: </Text>{phone}
            </Text>
            <Text style={styles.colContent}>
              <Text style={styles.boldLabel}>Email: </Text>{email}
            </Text>
            <Text style={styles.colContent}>
              <Text style={styles.boldLabel}>Website: </Text>{website}
            </Text>
          </View>

          <View style={styles.gridCol}>
            <Text style={styles.colHeader}>Welfare Services &amp; Key Events</Text>
            <Text style={styles.colContent}>
              &bull; <Text style={styles.boldLabel}>Welfare Services: </Text>Child Care, Emotional Care, Psychological Care, Sunray School Education, Clinic Healthcare.
            </Text>
            <Text style={[styles.colContent, { marginTop: 2 }]}>
              &bull; <Text style={styles.boldLabel}>Annual Flagship Events: </Text>Jerusalem Marathon Season 5 (July 18, 2026), Visitors Days, Kids Distribution Days.
            </Text>
          </View>
        </View>

        {/* Key Leadership Roster */}
        <Text style={[styles.colHeader, { marginTop: 8 }]}>
          Executive Governance &amp; Case Management Desk
        </Text>
        <View style={styles.leadershipRow}>
          <View style={styles.leaderBadge}>
            <Text style={styles.leaderName}>Madam Upendo Nelson Ngoda</Text>
            <Text style={styles.leaderRole}>Founder &amp; Executive Director</Text>
          </View>
          <View style={styles.leaderBadge}>
            <Text style={styles.leaderName}>Emmanuel</Text>
            <Text style={styles.leaderRole}>Operations &amp; Center Manager</Text>
          </View>
          <View style={styles.leaderBadge}>
            <Text style={styles.leaderName}>Julieth</Text>
            <Text style={styles.leaderRole}>Programs &amp; Welfare Manager</Text>
          </View>
          <View style={styles.leaderBadge}>
            <Text style={styles.leaderName}>Anitha</Text>
            <Text style={styles.leaderRole}>Finance &amp; Admin Manager</Text>
          </View>
          <View style={styles.leaderBadge}>
            <Text style={styles.leaderName}>David Mwijay</Text>
            <Text style={styles.leaderRole}>Senior Social Worker (mwijaydavie@gmail.com)</Text>
          </View>
          <View style={styles.leaderBadge}>
            <Text style={styles.leaderName}>Dr. Grace Mrema, MD</Text>
            <Text style={styles.leaderRole}>Chief Medical Officer</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
