/* eslint-disable @next/next/no-img-element */
"use client";

import { forwardRef } from "react";
import { ProfileCardData } from "@/hooks/useProfileCard";

interface CompactProfileCardProps {
  data: ProfileCardData;
}

// ─── ID card format — 85.6 × 54mm ────────────────────────────────────────────

const CompactProfileCard = forwardRef<HTMLDivElement, CompactProfileCardProps>(
  ({ data }, ref) => {
    const isActive = data.status === "active";

    return (
      <div
        ref={ref}
        id="compact-profile-card"
        style={{
          width: "323px", // 85.6mm at 96dpi
          height: "204px", // 54mm at 96dpi
          backgroundColor: "#ffffff",
          borderRadius: "8px",
          border: "1px solid #e5e7eb",
          fontFamily: "Arial, sans-serif",
          overflow: "hidden",
          position: "relative",
          boxShadow: "0 1px 3px rgba(0,0,0,0.1)",
        }}
      >
        {/* Blue left stripe */}
        <div
          style={{
            position: "absolute",
            left: 0,
            top: 0,
            bottom: 0,
            width: "6px",
            backgroundColor: "#1d4ed8",
          }}
        />

        {/* Header bar */}
        <div
          style={{
            backgroundColor: "#1d4ed8",
            height: "36px",
            display: "flex",
            alignItems: "center",
            paddingLeft: "14px",
            paddingRight: "10px",
            marginLeft: "6px",
          }}
        >
          <p
            style={{
              fontSize: "11px",
              fontWeight: "800",
              color: "white",
              margin: "0",
              letterSpacing: "0.5px",
              flex: 1,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
            }}
          >
            {data.centerName}
          </p>
          <p
            style={{
              fontSize: "8px",
              color: "rgba(255,255,255,0.7)",
              margin: "0",
              fontFamily: "monospace",
              whiteSpace: "nowrap",
            }}
          >
            {data.referenceNumber}
          </p>
        </div>

        {/* Body */}
        <div
          style={{
            display: "flex",
            gap: "10px",
            padding: "10px 10px 10px 14px",
            marginLeft: "6px",
          }}
        >
          {/* Photo */}
          <div style={{ flexShrink: 0 }}>
            {data.photoURL ? (
              <img
                src={data.photoURL}
                alt={data.fullName}
                style={{
                  width: "52px",
                  height: "68px",
                  objectFit: "cover",
                  borderRadius: "4px",
                  border: "1px solid #e5e7eb",
                }}
                crossOrigin="anonymous"
              />
            ) : (
              <div
                style={{
                  width: "52px",
                  height: "68px",
                  borderRadius: "4px",
                  backgroundColor: "#dbeafe",
                  border: "1px solid #bfdbfe",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontSize: "22px",
                    fontWeight: "800",
                    color: "#1d4ed8",
                  }}
                >
                  {data.fullName.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Name */}
            <p
              style={{
                fontSize: "13px",
                fontWeight: "700",
                color: "#111827",
                margin: "0 0 4px 0",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {data.fullName}
            </p>

            {/* Status badge */}
            <div
              style={{
                display: "inline-block",
                padding: "1px 6px",
                borderRadius: "8px",
                backgroundColor: isActive ? "#d1fae5" : "#fee2e2",
                marginBottom: "6px",
              }}
            >
              <span
                style={{
                  fontSize: "8px",
                  fontWeight: "700",
                  color: isActive ? "#065f46" : "#991b1b",
                  letterSpacing: "0.5px",
                  textTransform: "uppercase",
                }}
              >
                {isActive ? "● Active" : "● Discharged"}
              </span>
            </div>

            {/* Fields */}
            <div style={{ display: "grid", gap: "2px" }}>
              {[
                { label: "DOB", value: data.dateOfBirth },
                {
                  label: "Admitted",
                  value: data.admissionDate,
                },
                { label: "Gender", value: data.gender },
              ].map((item) => (
                <div
                  key={item.label}
                  style={{
                    display: "flex",
                    gap: "4px",
                    alignItems: "baseline",
                  }}
                >
                  <span
                    style={{
                      fontSize: "8px",
                      fontWeight: "700",
                      color: "#9ca3af",
                      textTransform: "uppercase",
                      letterSpacing: "0.3px",
                      minWidth: "40px",
                      flexShrink: 0,
                    }}
                  >
                    {item.label}
                  </span>
                  <span
                    style={{
                      fontSize: "9px",
                      color: "#374151",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: "6px",
            right: 0,
            backgroundColor: "#f9fafb",
            borderTop: "1px solid #f3f4f6",
            padding: "3px 10px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <p
            style={{
              fontSize: "7px",
              color: "#9ca3af",
              margin: "0",
            }}
          >
            CareTrack Management System
          </p>
          <p
            style={{
              fontSize: "7px",
              color: "#9ca3af",
              margin: "0",
              fontFamily: "monospace",
            }}
          >
            CONFIDENTIAL
          </p>
        </div>
      </div>
    );
  }
);

CompactProfileCard.displayName = "CompactProfileCard";

export default CompactProfileCard;
