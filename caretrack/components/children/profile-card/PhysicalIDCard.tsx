"use client";

import { forwardRef } from "react";
import QRCodeDisplay from "./QRCodeDisplay";
import { ProfileCardData } from "@/hooks/useProfileCard";

interface PhysicalIDCardProps {
  data: ProfileCardData;
}

// CR80 card: 85.6 × 54mm — screen render at ~323 × 204px
const CARD_W = 323;
const CARD_H = 204;

const PhysicalIDCard = forwardRef<HTMLDivElement, PhysicalIDCardProps>(
  ({ data }, ref) => {
    const isActive = data.status === "active";
    const statusColor = isActive ? "#10b981" : "#ef4444";
    const statusLabel = isActive ? "ACTIVE" : "DISCHARGED";

    return (
      <div
        ref={ref}
        id="physical-id-card-front"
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
        {/* Top blue stripe with center name */}
        <div
          style={{
            height: "32px",
            backgroundColor: "#1d4ed8",
            display: "flex",
            alignItems: "center",
            paddingLeft: "10px",
            paddingRight: "8px",
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              color: "#ffffff",
              fontSize: "10px",
              fontWeight: "800",
              letterSpacing: "0.3px",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: "200px",
            }}
          >
            {data.centerName}
          </span>
          <span
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: "7px",
              fontWeight: "600",
              letterSpacing: "1px",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
              marginLeft: "6px",
            }}
          >
            CareTrack
          </span>
        </div>

        {/* Card body */}
        <div
          style={{
            display: "flex",
            height: `${CARD_H - 32 - 22}px`,
            padding: "8px 8px 6px 8px",
            gap: "8px",
          }}
        >
          {/* Left — Photo */}
          <div style={{ flexShrink: 0 }}>
            {data.photoURL ? (
              <img
                src={data.photoURL}
                alt={data.fullName}
                style={{
                  width: "56px",
                  height: "72px",
                  objectFit: "cover",
                  borderRadius: "4px",
                  border: "1.5px solid #e5e7eb",
                }}
                crossOrigin="anonymous"
              />
            ) : (
              <div
                style={{
                  width: "56px",
                  height: "72px",
                  borderRadius: "4px",
                  backgroundColor: "#dbeafe",
                  border: "1.5px solid #bfdbfe",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <span
                  style={{
                    fontSize: "24px",
                    fontWeight: "800",
                    color: "#1d4ed8",
                  }}
                >
                  {data.fullName.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
          </div>

          {/* Center — Name + info */}
          <div
            style={{
              flex: 1,
              minWidth: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <div>
              <p
                style={{
                  fontSize: "11px",
                  fontWeight: "800",
                  color: "#111827",
                  margin: "0 0 3px 0",
                  lineHeight: "1.2",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {data.fullName}
              </p>

              {/* Status */}
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "1.5px 6px",
                  borderRadius: "6px",
                  backgroundColor: isActive ? "#d1fae5" : "#fee2e2",
                  marginBottom: "5px",
                }}
              >
                <div
                  style={{
                    width: "5px",
                    height: "5px",
                    borderRadius: "50%",
                    backgroundColor: isActive ? "#059669" : "#dc2626",
                  }}
                />
                <span
                  style={{
                    fontSize: "7px",
                    fontWeight: "800",
                    color: isActive ? "#065f46" : "#991b1b",
                    letterSpacing: "0.2px",
                  }}
                >
                  {statusLabel}
                </span>
              </div>

              {/* Info rows */}
              {[
                { label: "DOB", value: data.dateOfBirth },
                { label: "ADM", value: data.admissionDate },
                { label: "AGE", value: data.age !== null ? `${data.age} yrs` : "" },
              ].map((item) =>
                item.value ? (
                  <div
                    key={item.label}
                    style={{
                      display: "flex",
                      gap: "4px",
                      alignItems: "center",
                      marginBottom: "2px",
                    }}
                  >
                    <span
                      style={{
                        fontSize: "7px",
                        fontWeight: "700",
                        color: "#9ca3af",
                        textTransform: "uppercase",
                        letterSpacing: "0.3px",
                        minWidth: "22px",
                      }}
                    >
                      {item.label}
                    </span>
                    <span
                      style={{
                        fontSize: "8px",
                        color: "#374151",
                        fontWeight: "500",
                      }}
                    >
                      {item.value}
                    </span>
                  </div>
                ) : null
              )}
            </div>

            {/* Reference number */}
            <p
              style={{
                fontSize: "9px",
                fontWeight: "700",
                color: "#1d4ed8",
                fontFamily: "monospace",
                letterSpacing: "0.5px",
                margin: "0",
              }}
            >
              {data.referenceNumber}
            </p>
          </div>

          {/* Right — QR Code */}
          <div
            style={{
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: "2px",
            }}
          >
            <QRCodeDisplay value={data.referenceNumber} size={64} />
            <span
              style={{
                fontSize: "6px",
                color: "#9ca3af",
                fontFamily: "monospace",
                letterSpacing: "0.3px",
              }}
            >
              {data.referenceNumber}
            </span>
          </div>
        </div>

        {/* Bottom strip */}
        <div
          style={{
            height: "22px",
            backgroundColor: "#f8fafc",
            borderTop: "1px solid #f3f4f6",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingLeft: "10px",
            paddingRight: "10px",
          }}
        >
          <span style={{ fontSize: "7px", color: "#9ca3af", fontFamily: "monospace" }}>
            CHILD ID CARD
          </span>
          <span style={{ fontSize: "7px", color: "#9ca3af", fontFamily: "monospace" }}>
            CONFIDENTIAL
          </span>
        </div>
      </div>
    );
  }
);

PhysicalIDCard.displayName = "PhysicalIDCard";
export default PhysicalIDCard;
