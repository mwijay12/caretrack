/* eslint-disable jsx-a11y/alt-text */
import { View, Text, Image, Page } from "@react-pdf/renderer";
import { PDF_COLORS } from "@/lib/pdf/pdfColors";
import { coverStyles } from "@/lib/pdf/pdfStyles";
import { pdfDate } from "@/lib/pdf/pdfHelpers";

interface CoverPageProps {
  centerName: string;
  centerAddress?: string;
  centerPhone?: string;
  centerEmail?: string;
  website?: string;
  founder?: string;
  mission?: string;
  vision?: string;
  reportTitle: string;
  dateFrom: string;
  dateTo: string;
  preparedBy: string;
  logoURL?: string;
  refNumber: string;
  accentColor?: string;
}

export default function CoverPage({
  centerName,
  centerAddress = "Plot no 232, Block 15, Kiziza Street, Kigamboni, Kibada, Dar es Salaam",
  centerPhone = "+255 754 711 218",
  centerEmail = "jjcjerusalem@gmail.com",
  website = "https://jerusalem.or.tz",
  founder = "Madam Upendo Nelson Ngoda",
  reportTitle,
  dateFrom,
  dateTo,
  preparedBy,
  logoURL,
  refNumber,
  accentColor = "#1d4ed8",
}: CoverPageProps) {
  return (
    <Page size="A4" style={coverStyles.coverPage}>
      <View style={[coverStyles.topStripe, { backgroundColor: accentColor }]}>
        {logoURL ? (
          <Image src={logoURL} style={coverStyles.centerLogo} />
        ) : (
          <View
            style={[
              coverStyles.centerLogo,
              { justifyContent: "center", alignItems: "center" },
            ]}
          >
            <Text
              style={{
                fontFamily: "Helvetica-Bold",
                fontSize: 28,
                color: accentColor,
              }}
            >
              JCH
            </Text>
          </View>
        )}

        <Text style={coverStyles.coverTitle}>{centerName}</Text>
        <Text style={coverStyles.coverSubtitle}>
          Children&apos;s Center &bull; Kigamboni, Kibada &bull; Dar es Salaam, Tanzania
        </Text>
      </View>

      <View style={coverStyles.coverBody}>
        <View
          style={{
            borderLeftWidth: 4,
            borderLeftColor: accentColor,
            paddingLeft: 16,
            marginBottom: 20,
            marginTop: 12,
          }}
        >
          <Text
            style={{
              fontFamily: "Helvetica-Bold",
              fontSize: 18,
              color: PDF_COLORS.text,
              marginBottom: 4,
            }}
          >
            {reportTitle}
          </Text>
          <Text style={{ fontSize: 11, color: PDF_COLORS.textMuted }}>
            {dateFrom && dateTo
              ? `${pdfDate(dateFrom)} — ${pdfDate(dateTo)}`
              : pdfDate(new Date().toISOString())}
          </Text>
        </View>

        {/* Center Details & Metadata */}
        <View
          style={{
            backgroundColor: PDF_COLORS.bgLight,
            borderWidth: 1,
            borderColor: PDF_COLORS.border,
            borderRadius: 6,
            padding: 14,
            marginBottom: 16,
          }}
        >
          {[
            { label: "Organization", value: centerName },
            { label: "Founder", value: founder },
            { label: "Prepared By", value: preparedBy || "Management Desk" },
            { label: "Physical Address", value: centerAddress },
            { label: "Phone & Email", value: `${centerPhone} · ${centerEmail}` },
            { label: "Official Website", value: website },
            { label: "Reference Code", value: refNumber },
          ].map((item) => (
            <View key={item.label} style={{ flexDirection: "row", marginBottom: 6 }}>
              <Text
                style={{
                  fontFamily: "Helvetica-Bold",
                  fontSize: 8.5,
                  color: PDF_COLORS.textMuted,
                  width: 105,
                }}
              >
                {item.label}:
              </Text>
              <Text style={{ fontSize: 8.5, color: PDF_COLORS.text, flex: 1 }}>
                {item.value}
              </Text>
            </View>
          ))}
        </View>

        {/* Motto Callout */}
        <View
          style={{
            backgroundColor: "#eff6ff",
            borderWidth: 1,
            borderColor: "#bfdbfe",
            borderRadius: 6,
            padding: 10,
            marginBottom: 16,
          }}
        >
          <Text style={{ fontSize: 8, color: "#1e40af", fontStyle: "italic", textAlign: "center" }}>
            &ldquo;Bringing hope and new beginnings to every child in need. You&apos;re the hope of others.&rdquo;
          </Text>
        </View>

        <View style={coverStyles.confidentialStamp}>
          <Text style={coverStyles.confidentialText}>Official Center Document</Text>
        </View>
      </View>

      <View style={[coverStyles.bottomStripe, { backgroundColor: accentColor }]}>
        <Text
          style={{
            fontSize: 7.5,
            color: "rgba(255,255,255,0.9)",
            letterSpacing: 0.5,
          }}
        >
          Jerusalem Children&apos;s Home Foundation &bull; Generated by CareTrack Management System &bull; {pdfDate(new Date().toISOString())}
        </Text>
      </View>
    </Page>
  );
}
