import { View, Text } from "@react-pdf/renderer";
import { baseStyles } from "@/lib/pdf/pdfStyles";
import { PDF_COLORS } from "@/lib/pdf/pdfColors";

interface NotesSectionProps {
  notes: string;
  preparedBy: string;
  preparedDate: string;
  accentColor?: string;
}

export default function NotesSection({
  notes,
  preparedBy,
  preparedDate,
  accentColor = "#1d4ed8",
}: NotesSectionProps) {
  if (!notes || !notes.trim()) return null;

  return (
    <View style={baseStyles.mt16}>
      <View style={[baseStyles.sectionHeader, { backgroundColor: accentColor }]}>
        <Text style={baseStyles.sectionHeaderText}>Notes & Observations</Text>
      </View>

      <View
        style={{
          backgroundColor: PDF_COLORS.bgLight,
          borderWidth: 1,
          borderColor: PDF_COLORS.border,
          borderRadius: 4,
          padding: 12,
          marginBottom: 16,
        }}
      >
        <Text
          style={{
            fontSize: 9,
            color: PDF_COLORS.textSecondary,
            lineHeight: 1.6,
          }}
        >
          {notes}
        </Text>
      </View>

      <View style={{ marginTop: 24, flexDirection: "row", gap: 40 }}>
        <View style={{ flex: 1 }}>
          <View
            style={{
              borderBottomWidth: 1,
              borderBottomColor: PDF_COLORS.border,
              marginBottom: 4,
              height: 24,
            }}
          />
          <Text style={{ fontSize: 8, color: PDF_COLORS.textMuted }}>
            Prepared By: {preparedBy}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <View
            style={{
              borderBottomWidth: 1,
              borderBottomColor: PDF_COLORS.border,
              marginBottom: 4,
              height: 24,
            }}
          />
          <Text style={{ fontSize: 8, color: PDF_COLORS.textMuted }}>
            Date: {preparedDate}
          </Text>
        </View>
        <View style={{ flex: 1 }}>
          <View
            style={{
              borderBottomWidth: 1,
              borderBottomColor: PDF_COLORS.border,
              marginBottom: 4,
              height: 24,
            }}
          />
          <Text style={{ fontSize: 8, color: PDF_COLORS.textMuted }}>
            Signature:
          </Text>
        </View>
      </View>
    </View>
  );
}
