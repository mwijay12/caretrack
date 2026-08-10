import { View, Text } from "@react-pdf/renderer";
import { baseStyles, tableStyles } from "@/lib/pdf/pdfStyles";
import { pdfTruncate, pdfSafe } from "@/lib/pdf/pdfHelpers";
import { StaffProfile } from "@/types";

interface StaffSectionProps {
  staff: StaffProfile[];
  accentColor?: string;
}

export default function StaffSection({
  staff,
  accentColor = "#1d4ed8",
}: StaffSectionProps) {
  return (
    <View style={baseStyles.mt16}>
      <View style={[baseStyles.sectionHeader, { backgroundColor: accentColor }]}>
        <Text style={baseStyles.sectionHeaderText}>
          Staff Directory ({staff.length})
        </Text>
      </View>

      <View style={tableStyles.table}>
        <View style={[tableStyles.headerRow, { backgroundColor: accentColor }]}>
          <Text style={[tableStyles.headerCell, { width: "35%" }]}>
            Full Name
          </Text>
          <Text style={[tableStyles.headerCell, { width: "35%" }]}>
            Role / Position
          </Text>
          <Text style={[tableStyles.headerCell, { width: "30%" }]}>
            Contact
          </Text>
        </View>

        {staff.map((member, i) => (
          <View
            key={member.id}
            style={[
              tableStyles.row,
              i % 2 === 0 ? tableStyles.rowEven : tableStyles.rowOdd,
            ]}
          >
            <Text
              style={[
                tableStyles.cell,
                {
                  width: "35%",
                  fontFamily: "Helvetica-Bold",
                  fontSize: 8,
                },
              ]}
            >
              {pdfTruncate(member.fullName || member.name, 30)}
            </Text>
            <Text style={[tableStyles.cell, { width: "35%" }]}>
              {pdfSafe(member.role || member.position)}
            </Text>
            <Text style={[tableStyles.cell, { width: "30%" }]}>
              {pdfSafe(member.phone) || "—"}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}
