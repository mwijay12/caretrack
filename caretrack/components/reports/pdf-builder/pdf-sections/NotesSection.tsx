import { View, Text } from "@react-pdf/renderer";
import { baseStyles } from "@/lib/pdf/pdfStyles";
import { PDF_COLORS } from "@/lib/pdf/pdfColors";

interface NotesSectionProps {
  notes?: string;
  accentColor?: string;
}

export default function NotesSection({
  notes,
  accentColor = "#1d4ed8",
}: NotesSectionProps) {
  if (!notes || !notes.trim()) return null;

  return (
    <View style={baseStyles.mt16}>
      <View style={[baseStyles.sectionHeader, { backgroundColor: accentColor }]}>
        <Text style={baseStyles.sectionHeaderText}>Key Observations &amp; Executive Notes</Text>
      </View>

      <View
        style={{
          backgroundColor: PDF_COLORS.bgLight,
          borderWidth: 1,
          borderColor: PDF_COLORS.border,
          borderRadius: 4,
          padding: 10,
          marginBottom: 10,
        }}
      >
        <Text
          style={{
            fontSize: 8.5,
            color: PDF_COLORS.text,
            lineHeight: 1.5,
          }}
        >
          {notes}
        </Text>
      </View>
    </View>
  );
}
