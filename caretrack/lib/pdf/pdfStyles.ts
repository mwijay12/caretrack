import { StyleSheet } from "@react-pdf/renderer";
import { PDF_COLORS } from "./pdfColors";

export const baseStyles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    fontSize: 10,
    color: PDF_COLORS.text,
    backgroundColor: PDF_COLORS.white,
    paddingTop: 60,
    paddingBottom: 60,
    paddingHorizontal: 40,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  col: {
    flexDirection: "column",
  },
  flex1: { flex: 1 },

  mt4: { marginTop: 4 },
  mt8: { marginTop: 8 },
  mt12: { marginTop: 12 },
  mt16: { marginTop: 16 },
  mt24: { marginTop: 24 },
  mb4: { marginBottom: 4 },
  mb8: { marginBottom: 8 },
  mb12: { marginBottom: 12 },
  mb16: { marginBottom: 16 },
  mb24: { marginBottom: 24 },

  h1: {
    fontFamily: "Helvetica-Bold",
    fontSize: 22,
    color: PDF_COLORS.brand,
  },
  h2: {
    fontFamily: "Helvetica-Bold",
    fontSize: 16,
    color: PDF_COLORS.brand,
  },
  h3: {
    fontFamily: "Helvetica-Bold",
    fontSize: 12,
    color: PDF_COLORS.text,
  },
  body: {
    fontSize: 10,
    color: PDF_COLORS.textSecondary,
    lineHeight: 1.5,
  },
  small: {
    fontSize: 8,
    color: PDF_COLORS.textMuted,
  },
  tiny: {
    fontSize: 7,
    color: PDF_COLORS.textLight,
  },
  bold: {
    fontFamily: "Helvetica-Bold",
  },
  mono: {
    fontFamily: "Courier",
    fontSize: 9,
  },

  divider: {
    borderBottomWidth: 1,
    borderBottomColor: PDF_COLORS.border,
    marginVertical: 12,
  },
  dividerBrand: {
    borderBottomWidth: 2,
    borderBottomColor: PDF_COLORS.brand,
    marginVertical: 12,
  },

  sectionHeader: {
    backgroundColor: PDF_COLORS.brand,
    padding: 6,
    marginBottom: 8,
    borderRadius: 2,
  },
  sectionHeaderText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 9,
    color: PDF_COLORS.textWhite,
    textTransform: "uppercase" as const,
    letterSpacing: 1,
  },

  card: {
    backgroundColor: PDF_COLORS.bgLight,
    borderWidth: 1,
    borderColor: PDF_COLORS.border,
    borderRadius: 4,
    padding: 10,
    marginBottom: 8,
  },
});

export const tableStyles = StyleSheet.create({
  table: {
    width: "100%",
    borderWidth: 1,
    borderColor: PDF_COLORS.tableBorder,
    borderRadius: 2,
  },
  headerRow: {
    flexDirection: "row",
    backgroundColor: PDF_COLORS.tableHeader,
    paddingHorizontal: 6,
    paddingVertical: 5,
  },
  headerCell: {
    fontFamily: "Helvetica-Bold",
    fontSize: 8,
    color: PDF_COLORS.tableHeaderText,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: "row",
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: PDF_COLORS.borderLight,
  },
  rowEven: {
    backgroundColor: PDF_COLORS.tableRowEven,
  },
  rowOdd: {
    backgroundColor: PDF_COLORS.tableRowOdd,
  },
  cell: {
    fontSize: 8,
    color: PDF_COLORS.textSecondary,
  },
});

export const coverStyles = StyleSheet.create({
  coverPage: {
    fontFamily: "Helvetica",
    backgroundColor: PDF_COLORS.white,
    paddingHorizontal: 0,
    paddingVertical: 0,
  },
  topStripe: {
    backgroundColor: PDF_COLORS.brand,
    height: 180,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  bottomStripe: {
    backgroundColor: PDF_COLORS.brandDark,
    height: 60,
    justifyContent: "center",
    alignItems: "center",
    marginTop: "auto",
  },
  centerLogo: {
    width: 70,
    height: 70,
    borderRadius: 12,
    marginBottom: 10,
    backgroundColor: PDF_COLORS.white,
  },
  coverTitle: {
    fontFamily: "Helvetica-Bold",
    fontSize: 26,
    color: PDF_COLORS.textWhite,
    textAlign: "center" as const,
    marginBottom: 6,
  },
  coverSubtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.8)",
    textAlign: "center" as const,
  },
  coverBody: {
    padding: 40,
    flex: 1,
  },
  confidentialStamp: {
    borderWidth: 2,
    borderColor: PDF_COLORS.danger,
    borderRadius: 4,
    padding: 4,
    marginTop: 16,
    alignSelf: "center" as const,
  },
  confidentialText: {
    fontFamily: "Helvetica-Bold",
    fontSize: 11,
    color: PDF_COLORS.danger,
    textTransform: "uppercase" as const,
    letterSpacing: 3,
  },
});
