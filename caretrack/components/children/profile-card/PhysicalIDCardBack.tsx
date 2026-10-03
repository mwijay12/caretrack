"use client";

import { forwardRef } from "react";
import { ProfileCardData } from "@/hooks/useProfileCard";

interface PhysicalIDCardBackProps {
  data: ProfileCardData;
}

const CARD_W = 323;
const CARD_H = 204;

function BarcodeDeco() {
  const bars = [3, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2];
  let x = 0;

  return (
    <svg width="100" height="20" viewBox="0 0 100 20" style={{ display: "block" }}>
      {bars.map((width, i) => {
        const isBar = i % 2 === 0;
        const rect = (
          <rect key={i} x={x} y={0} width={width} height={20} fill={isBar ? "#111827" : "#ffffff"} />
        );
        x += width;
        return rect;
      })}
    </svg>
  );
}

const PhysicalIDCardBack = forwardRef<HTMLDivElement, PhysicalIDCardBackProps>(
  ({ data }, ref) => {
    return (
      <div
        ref={ref}
        id="physical-id-card-back"
        style={{
          width: `${CARD_W}px`,
          height: `${CARD_H}px`,
          backgroundColor: "#ffffff",
          borderRadius: "8px",
          overflow: "hidden",
          fontFamily: "Arial, Helvetica, sans-serif",
          position: "relative",
          boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
          border: "1px solid #e5e7eb",
          flexShrink: 0,
        }}
      >
        {/* Magnetic stripe simulation */}
        <div style={{ height: "28px", backgroundColor: "#1e293b" }} />

        {/* Card body */}
        <div
          style={{
            padding: "10px 12px 8px 12px",
            display: "flex",
            flexDirection: "column",
            height: `${CARD_H - 28 - 28}px`,
            justifyContent: "space-between",
          }}
        >
          {/* Center info */}
          <div style={{ textAlign: "center" }}>
            {data.centerLogoURL ? (
              <img
                src={data.centerLogoURL}
                alt="Center logo"
                style={{
                  width: "28px",
                  height: "28px",
                  objectFit: "contain",
                  margin: "0 auto 4px",
                  display: "block",
                }}
                crossOrigin="anonymous"
              />
            ) : (
              <div
                style={{
                  width: "28px",
                  height: "28px",
                  borderRadius: "6px",
                  backgroundColor: "#1d4ed8",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 4px",
                }}
              >
                <span style={{ color: "white", fontSize: "14px", fontWeight: "800" }}>
                  {data.centerName.charAt(0)}
                </span>
              </div>
            )}

            <p
              style={{
                fontSize: "9px",
                fontWeight: "800",
                color: "#111827",
                margin: "0 0 2px 0",
                letterSpacing: "0.3px",
              }}
            >
              {data.centerName}
            </p>

            {data.centerAddress && (
              <p style={{ fontSize: "7px", color: "#6b7280", margin: "0 0 1px 0", lineHeight: "1.3" }}>
                {data.centerAddress}
              </p>
            )}

            {data.centerPhone && (
              <p style={{ fontSize: "7px", color: "#6b7280", margin: "0" }}>
                Tel: {data.centerPhone}
              </p>
            )}
          </div>

          {/* Divider */}
          <div style={{ borderTop: "1px dashed #e5e7eb", margin: "4px 0" }} />

          {/* Emergency + property notice */}
          <div style={{ textAlign: "center" }}>
            <p
              style={{
                fontSize: "7px",
                fontWeight: "700",
                color: "#1d4ed8",
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                margin: "0 0 2px 0",
              }}
            >
              In Case of Emergency
            </p>
            {data.centerPhone && (
              <p style={{ fontSize: "8px", fontWeight: "700", color: "#111827", margin: "0 0 4px 0" }}>
                {data.centerPhone}
              </p>
            )}
            <p style={{ fontSize: "6.5px", color: "#9ca3af", margin: "0 0 1px 0", fontStyle: "italic" }}>
              This card is property of {data.centerName}
            </p>
            <p style={{ fontSize: "6.5px", color: "#9ca3af", margin: "0", fontStyle: "italic" }}>
              If found, please return to the center
            </p>
          </div>
        </div>

        {/* Bottom strip with barcode deco + ref */}
        <div
          style={{
            height: "28px",
            backgroundColor: "#f8fafc",
            borderTop: "1px solid #f3f4f6",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingLeft: "10px",
            paddingRight: "10px",
          }}
        >
          <BarcodeDeco />
          <span
            style={{
              fontSize: "7px",
              color: "#6b7280",
              fontFamily: "monospace",
              letterSpacing: "0.5px",
            }}
          >
            {data.referenceNumber}
          </span>
        </div>
      </div>
    );
  }
);

PhysicalIDCardBack.displayName = "PhysicalIDCardBack";
export default PhysicalIDCardBack;
