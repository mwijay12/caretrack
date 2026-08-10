/* eslint-disable @next/next/no-img-element */
"use client";

import { forwardRef } from "react";
import { ProfileCardData } from "@/hooks/useProfileCard";

interface PrintProfileCardProps {
  data: ProfileCardData;
}

// ─── Full A4 profile card — forwardRef for html2canvas capture ────────────────

const PrintProfileCard = forwardRef<HTMLDivElement, PrintProfileCardProps>(
  ({ data }, ref) => {
    const isActive = data.status === "active";

    return (
      <div
        ref={ref}
        id="print-profile-card"
        style={{
          width: "210mm",
          minHeight: "297mm",
          backgroundColor: "#ffffff",
          fontFamily: "Georgia, 'Times New Roman', serif",
          color: "#1a1a1a",
          padding: "20mm",
          boxSizing: "border-box",
          position: "relative",
          margin: "0 auto",
        }}
      >
        {/* ── Confidential watermark ────────────────────────────────────────── */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%) rotate(-45deg)",
            fontSize: "72px",
            fontWeight: "800",
            color: "rgba(0,0,0,0.03)",
            pointerEvents: "none",
            userSelect: "none",
            whiteSpace: "nowrap",
            fontFamily: "Arial, sans-serif",
            letterSpacing: "8px",
            zIndex: 0,
          }}
        >
          CONFIDENTIAL
        </div>

        {/* ── Content (above watermark) ─────────────────────────────────────── */}
        <div style={{ position: "relative", zIndex: 1 }}>
          {/* ── Center header ───────────────────────────────────────────────── */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "6mm",
              paddingBottom: "4mm",
              borderBottom: "2px solid #1d4ed8",
            }}
          >
            {/* Logo + center name */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              {/* Logo */}
              {data.centerLogoURL ? (
                <img
                  src={data.centerLogoURL}
                  alt="Center logo"
                  style={{
                    width: "48px",
                    height: "48px",
                    objectFit: "contain",
                    borderRadius: "6px",
                  }}
                  crossOrigin="anonymous"
                />
              ) : (
                <div
                  style={{
                    width: "48px",
                    height: "48px",
                    borderRadius: "10px",
                    backgroundColor: "#1d4ed8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <span
                    style={{
                      color: "white",
                      fontSize: "22px",
                      fontWeight: "800",
                      fontFamily: "Arial, sans-serif",
                    }}
                  >
                    C
                  </span>
                </div>
              )}

              {/* Center info */}
              <div>
                <p
                  style={{
                    fontSize: "16px",
                    fontWeight: "700",
                    color: "#1d4ed8",
                    margin: "0 0 2px 0",
                    fontFamily: "Arial, sans-serif",
                  }}
                >
                  {data.centerName}
                </p>
                {data.centerAddress && (
                  <p
                    style={{
                      fontSize: "10px",
                      color: "#6b7280",
                      margin: "0",
                      fontFamily: "Arial, sans-serif",
                    }}
                  >
                    {data.centerAddress}
                  </p>
                )}
                {(data.centerPhone || data.centerEmail) && (
                  <p
                    style={{
                      fontSize: "10px",
                      color: "#6b7280",
                      margin: "2px 0 0 0",
                      fontFamily: "Arial, sans-serif",
                    }}
                  >
                    {[data.centerPhone, data.centerEmail]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>
            </div>

            {/* CareTrack badge + reference */}
            <div style={{ textAlign: "right" }}>
              <div
                style={{
                  display: "inline-block",
                  padding: "4px 10px",
                  background: "#eff6ff",
                  border: "1px solid #bfdbfe",
                  borderRadius: "6px",
                  marginBottom: "6px",
                }}
              >
                <p
                  style={{
                    fontSize: "9px",
                    fontWeight: "700",
                    color: "#1d4ed8",
                    margin: "0",
                    letterSpacing: "1px",
                    textTransform: "uppercase",
                    fontFamily: "Arial, sans-serif",
                  }}
                >
                  Child Profile Card
                </p>
              </div>
              <p
                style={{
                  fontSize: "10px",
                  color: "#9ca3af",
                  margin: "0",
                  fontFamily: "monospace",
                }}
              >
                Ref: {data.referenceNumber}
              </p>
            </div>
          </div>

          {/* ── Child photo + primary info ───────────────────────────────────── */}
          <div
            style={{
              display: "flex",
              gap: "16px",
              marginBottom: "6mm",
            }}
          >
            {/* Photo */}
            <div style={{ flexShrink: 0 }}>
              {data.photoURL ? (
                <img
                  src={data.photoURL}
                  alt={data.fullName}
                  style={{
                    width: "80px",
                    height: "100px",
                    objectFit: "cover",
                    borderRadius: "8px",
                    border: "2px solid #e5e7eb",
                  }}
                  crossOrigin="anonymous"
                />
              ) : (
                <div
                  style={{
                    width: "80px",
                    height: "100px",
                    borderRadius: "8px",
                    backgroundColor: "#dbeafe",
                    border: "2px solid #bfdbfe",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <span
                    style={{
                      fontSize: "32px",
                      fontWeight: "800",
                      color: "#1d4ed8",
                      fontFamily: "Arial, sans-serif",
                    }}
                  >
                    {data.fullName.charAt(0).toUpperCase()}
                  </span>
                </div>
              )}
            </div>

            {/* Primary info grid */}
            <div style={{ flex: 1 }}>
              {/* Name */}
              <h1
                style={{
                  fontSize: "22px",
                  fontWeight: "700",
                  color: "#111827",
                  margin: "0 0 8px 0",
                  borderBottom: "1px solid #f3f4f6",
                  paddingBottom: "6px",
                }}
              >
                {data.fullName}
              </h1>

              {/* Status badge inline */}
              <div
                style={{
                  display: "inline-block",
                  padding: "2px 10px",
                  borderRadius: "12px",
                  backgroundColor: isActive ? "#d1fae5" : "#fee2e2",
                  border: `1px solid ${isActive ? "#6ee7b7" : "#fca5a5"}`,
                  marginBottom: "8px",
                }}
              >
                <span
                  style={{
                    fontSize: "10px",
                    fontWeight: "700",
                    color: isActive ? "#065f46" : "#991b1b",
                    fontFamily: "Arial, sans-serif",
                    letterSpacing: "0.5px",
                    textTransform: "uppercase",
                  }}
                >
                  ● {isActive ? "Active" : "Discharged"}
                </span>
              </div>

              {/* Info grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "4px 16px",
                }}
              >
                {[
                  {
                    label: "Date of Birth",
                    value: data.dateOfBirth,
                  },
                  {
                    label: "Age",
                    value:
                      data.age !== null
                        ? `${data.age} years old`
                        : "Not recorded",
                  },
                  {
                    label: "Gender",
                    value: data.gender,
                  },
                  {
                    label: "Admission Date",
                    value: data.admissionDate,
                  },
                  ...(data.nationality
                    ? [
                        {
                          label: "Nationality",
                          value: data.nationality,
                        },
                      ]
                    : []),
                ].map((item) => (
                  <div key={item.label}>
                    <p
                      style={{
                        fontSize: "9px",
                        fontWeight: "700",
                        color: "#9ca3af",
                        textTransform: "uppercase",
                        letterSpacing: "0.5px",
                        margin: "0 0 1px 0",
                        fontFamily: "Arial, sans-serif",
                      }}
                    >
                      {item.label}
                    </p>
                    <p
                      style={{
                        fontSize: "12px",
                        color: "#111827",
                        margin: "0",
                      }}
                    >
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Education */}
          <SectionBlock title="Education">
            <InfoRow label="Level" value={data.educationLevel} />
          </SectionBlock>

          {/* Health */}
          {data.healthNotes && (
            <SectionBlock title="Health Summary">
              <p
                style={{
                  fontSize: "12px",
                  color: "#374151",
                  margin: "0",
                  lineHeight: "1.6",
                }}
              >
                {data.healthNotes}
              </p>
            </SectionBlock>
          )}

          {/* Documents & Records */}
          <SectionBlock title="Documents & Records">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "4px 16px",
              }}
            >
              <InfoRow
                label="Legal Documents"
                value={
                  data.legalDocCount > 0
                    ? `${data.legalDocCount} document${
                        data.legalDocCount === 1 ? "" : "s"
                      } on file`
                    : "No documents on file"
                }
              />
              <InfoRow
                label="Timeline Events"
                value={`${data.timelineEventCount} recorded event${
                  data.timelineEventCount === 1 ? "" : "s"
                }`}
              />
            </div>
          </SectionBlock>

          {/* ── Footer ──────────────────────────────────────────────────────── */}
          <div
            style={{
              position: "absolute",
              bottom: "20mm",
              left: "20mm",
              right: "20mm",
              borderTop: "1px solid #e5e7eb",
              paddingTop: "8px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <p
              style={{
                fontSize: "9px",
                color: "#9ca3af",
                margin: "0",
                fontFamily: "Arial, sans-serif",
              }}
            >
              Generated by CareTrack · {data.generatedAt}
            </p>
            <p
              style={{
                fontSize: "9px",
                color: "#9ca3af",
                margin: "0",
                fontFamily: "Arial, sans-serif",
              }}
            >
              CONFIDENTIAL — FOR AUTHORIZED USE ONLY
            </p>
          </div>
        </div>
      </div>
    );
  }
);

PrintProfileCard.displayName = "PrintProfileCard";

function SectionBlock({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div style={{ marginBottom: "5mm" }}>
      <h3
        style={{
          fontSize: "10px",
          fontWeight: "700",
          color: "#1d4ed8",
          textTransform: "uppercase",
          letterSpacing: "0.8px",
          margin: "0 0 6px 0",
          fontFamily: "Arial, sans-serif",
          borderBottom: "1px solid #dbeafe",
          paddingBottom: "3px",
        }}
      >
        {title}
      </h3>
      {children}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div style={{ marginBottom: "4px" }}>
      <p
        style={{
          fontSize: "9px",
          fontWeight: "700",
          color: "#9ca3af",
          textTransform: "uppercase",
          letterSpacing: "0.5px",
          margin: "0 0 1px 0",
          fontFamily: "Arial, sans-serif",
        }}
      >
        {label}
      </p>
      <p
        style={{
          fontSize: "12px",
          color: "#111827",
          margin: "0",
          fontFamily: "Georgia, serif",
        }}
      >
        {value}
      </p>
    </div>
  );
}

export default PrintProfileCard;
