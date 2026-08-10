import { View, Text } from "@react-pdf/renderer";
import { baseStyles, tableStyles } from "@/lib/pdf/pdfStyles";
import { PDF_COLORS } from "@/lib/pdf/pdfColors";
import {
  pdfDate,
  pdfAge,
  pdfTruncate,
  pdfStatusLabel,
  pdfStatusColor,
} from "@/lib/pdf/pdfHelpers";
import { Child } from "@/types";

interface ChildrenTableProps {
  childrenList: Child[];
  statusFilter?: "all" | "active" | "discharged";
  accentColor?: string;
}

const COL_WIDTHS = {
  name: "25%",
  age: "8%",
  gender: "10%",
  education: "20%",
  status: "13%",
  admission: "24%",
};

export default function ChildrenTable({
  childrenList,
  statusFilter = "all",
  accentColor = "#1d4ed8",
}: ChildrenTableProps) {
  const filtered = childrenList.filter((c) => {
    if (statusFilter === "active") {
      return !c.status || c.status === "active";
    }
    if (statusFilter === "discharged") {
      return c.status === "discharged";
    }
    return true;
  });

  return (
    <View style={baseStyles.mt16}>
      <View style={[baseStyles.sectionHeader, { backgroundColor: accentColor }]}>
        <Text style={baseStyles.sectionHeaderText}>
          Children Profiles ({filtered.length})
        </Text>
      </View>

      <View style={tableStyles.table}>
        <View style={[tableStyles.headerRow, { backgroundColor: accentColor }]}>
          <Text style={[tableStyles.headerCell, { width: COL_WIDTHS.name }]}>
            Full Name
          </Text>
          <Text style={[tableStyles.headerCell, { width: COL_WIDTHS.age }]}>
            Age
          </Text>
          <Text style={[tableStyles.headerCell, { width: COL_WIDTHS.gender }]}>
            Gender
          </Text>
          <Text style={[tableStyles.headerCell, { width: COL_WIDTHS.education }]}>
            Education
          </Text>
          <Text style={[tableStyles.headerCell, { width: COL_WIDTHS.status }]}>
            Status
          </Text>
          <Text style={[tableStyles.headerCell, { width: COL_WIDTHS.admission }]}>
            Admission Date
          </Text>
        </View>

        {filtered.length === 0 ? (
          <View style={[tableStyles.row]}>
            <Text style={[tableStyles.cell, { color: PDF_COLORS.textMuted }]}>
              No children match the selected filter.
            </Text>
          </View>
        ) : (
          filtered.map((child, i) => (
            <View
              key={child.id}
              style={[
                tableStyles.row,
                i % 2 === 0 ? tableStyles.rowEven : tableStyles.rowOdd,
              ]}
            >
              <Text
                style={[
                  tableStyles.cell,
                  {
                    width: COL_WIDTHS.name,
                    fontFamily: "Helvetica-Bold",
                    fontSize: 8,
                  },
                ]}
              >
                {pdfTruncate(child.fullName || child.name, 25)}
              </Text>
              <Text style={[tableStyles.cell, { width: COL_WIDTHS.age }]}>
                {pdfAge(child.dateOfBirth || child.dob)}
              </Text>
              <Text style={[tableStyles.cell, { width: COL_WIDTHS.gender }]}>
                {child.gender || "—"}
              </Text>
              <Text style={[tableStyles.cell, { width: COL_WIDTHS.education }]}>
                {pdfTruncate(child.educationLevel, 20)}
              </Text>
              <Text
                style={[
                  tableStyles.cell,
                  {
                    width: COL_WIDTHS.status,
                    color: pdfStatusColor(child.status),
                    fontFamily: "Helvetica-Bold",
                    fontSize: 7,
                  },
                ]}
              >
                {pdfStatusLabel(child.status)}
              </Text>
              <Text style={[tableStyles.cell, { width: COL_WIDTHS.admission }]}>
                {pdfDate(child.admissionDate)}
              </Text>
            </View>
          ))
        )}
      </View>
    </View>
  );
}
