"use client";

import { forwardRef } from "react";
import PhysicalIDCard from "./PhysicalIDCard";
import PhysicalIDCardBack from "./PhysicalIDCardBack";
import { ProfileCardData } from "@/hooks/useProfileCard";

interface IDCardPrintSheetProps {
  data: ProfileCardData;
  showFronts?: boolean;
  copies?: number;
}

function CropMarks() {
  const markStyle: React.CSSProperties = {
    position: "absolute",
    backgroundColor: "#d1d5db",
  };
  const markLength = 6;
  const markWidth = 0.5;
  const offset = 3;

  return (
    <>
      <div style={{ ...markStyle, top: offset, left: 0, width: markLength, height: markWidth }} />
      <div style={{ ...markStyle, top: 0, left: offset, width: markWidth, height: markLength }} />
      <div style={{ ...markStyle, top: offset, right: 0, width: markLength, height: markWidth }} />
      <div style={{ ...markStyle, top: 0, right: offset, width: markWidth, height: markLength }} />
      <div style={{ ...markStyle, bottom: offset, left: 0, width: markLength, height: markWidth }} />
      <div style={{ ...markStyle, bottom: 0, left: offset, width: markWidth, height: markLength }} />
      <div style={{ ...markStyle, bottom: offset, right: 0, width: markLength, height: markWidth }} />
      <div style={{ ...markStyle, bottom: 0, right: offset, width: markWidth, height: markLength }} />
    </>
  );
}

const IDCardPrintSheet = forwardRef<HTMLDivElement, IDCardPrintSheetProps>(
  ({ data, showFronts = true, copies = 8 }, ref) => {
    const count = Math.min(copies, 8);

    return (
      <div
        ref={ref}
        id="id-card-print-sheet"
        style={{
          width: "794px",
          minHeight: "1123px",
          backgroundColor: "#ffffff",
          padding: "38px",
          fontFamily: "Arial, sans-serif",
          position: "relative",
          boxSizing: "border-box",
        }}
      >
        {/* Sheet header */}
        <div
          style={{
            marginBottom: "12px",
            borderBottom: "1px dashed #e5e7eb",
            paddingBottom: "8px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <p style={{ fontSize: "10px", color: "#9ca3af", margin: "0", fontFamily: "monospace" }}>
            CareTrack ID Card Print Sheet — {showFronts ? "FRONT SIDE" : "BACK SIDE"} — {count} cards
          </p>
          <p style={{ fontSize: "9px", color: "#d1d5db", margin: "0" }}>Cut along crop marks ✂</p>
        </div>

        {/* Card grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(2, 323px)",
            gap: "19px",
            justifyContent: "center",
          }}
        >
          {Array.from({ length: count }).map((_, i) => (
            <div key={i} style={{ position: "relative" }}>
              <CropMarks />
              <div style={{ margin: "6px" }}>
                {showFronts ? (
                  <PhysicalIDCard data={data} />
                ) : (
                  <PhysicalIDCardBack data={data} />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Print instructions */}
        <div
          style={{
            marginTop: "16px",
            padding: "10px 14px",
            backgroundColor: "#f8fafc",
            border: "1px solid #e5e7eb",
            borderRadius: "6px",
          }}
        >
          <p style={{ fontSize: "9px", color: "#6b7280", margin: "0 0 4px 0", fontWeight: "700" }}>
            📋 Print Instructions:
          </p>
          <ol style={{ margin: "0", paddingLeft: "16px" }}>
            {[
              "Print this sheet (Front Side) on card stock or thick paper",
              "Flip the paper and print the Back Side sheet",
              "Cut along the crop marks",
              "Laminate for durability (optional)",
            ].map((step, i) => (
              <li key={i} style={{ fontSize: "8px", color: "#9ca3af", marginBottom: "2px", lineHeight: "1.4" }}>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
    );
  }
);

IDCardPrintSheet.displayName = "IDCardPrintSheet";
export default IDCardPrintSheet;
