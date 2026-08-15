/* eslint-disable @next/next/no-img-element */
"use client";

import { forwardRef } from "react";
import { ProfileCardData } from "@/hooks/useProfileCard";
import { formatDate } from "@/lib/utils";

interface ChildSponsorshipCardProps {
  data: ProfileCardData;
}

const ChildSponsorshipCard = forwardRef<HTMLDivElement, ChildSponsorshipCardProps>(
  ({ data }, ref) => {
    const isMale = data.gender === "male";

    return (
      <div
        ref={ref}
        id="child-sponsorship-card"
        style={{
          width: "210mm",
          minHeight: "297mm",
          backgroundColor: "#ffffff",
          fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
          color: "#1e293b",
          padding: "16mm 18mm",
          boxSizing: "border-box",
          position: "relative",
          margin: "0 auto",
        }}
      >
        {/* Decorative Top Accent Bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "8px",
            background: "linear-gradient(90deg, #2563eb, #8b5cf6, #ec4899, #10b981)",
          }}
        />

        {/* Center Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingBottom: "14px",
            borderBottom: "1.5px solid #e2e8f0",
            marginBottom: "16px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <img
              src={data.centerLogoURL || "/logo1.png"}
              alt="Center logo"
              style={{ width: "48px", height: "48px", objectFit: "contain", borderRadius: "8px", border: "1px solid #e2e8f0", padding: "2px", backgroundColor: "#f8fafc" }}
              crossOrigin="anonymous"
              onError={(e) => {
                (e.target as HTMLElement).style.display = "none";
              }}
            />
            <div>
              <h1 style={{ fontSize: "17px", fontWeight: "800", color: "#0f172a", margin: 0, letterSpacing: "-0.3px" }}>
                {data.centerName || "Jerusalem Children's Home"}
              </h1>
              <p style={{ fontSize: "11px", color: "#64748b", margin: "2px 0 0 0" }}>
                Child Sponsorship & Progress Dossier · Powered by CareTrack
              </p>
            </div>
          </div>

          <div style={{ textAlign: "right" }}>
            <span
              style={{
                display: "inline-block",
                padding: "3px 10px",
                borderRadius: "20px",
                backgroundColor: "#eff6ff",
                color: "#1d4ed8",
                border: "1px solid #bfdbfe",
                fontSize: "11px",
                fontWeight: "700",
                textTransform: "uppercase",
              }}
            >
              Active Resident
            </span>
            <p style={{ fontSize: "10px", color: "#94a3b8", margin: "3px 0 0 0", fontFamily: "monospace" }}>
              ID: {(data.id || data.childId || "CT-RECORD").substring(0, 10).toUpperCase()}
            </p>
          </div>
        </div>

        {/* Hero Section: Photo + Key Badges + Birthplace */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "130px 1fr",
            gap: "18px",
            backgroundColor: "#f8fafc",
            borderRadius: "14px",
            border: "1px solid #e2e8f0",
            padding: "16px",
            marginBottom: "16px",
          }}
        >
          {/* Child Photo */}
          <div style={{ position: "relative" }}>
            {data.photoURL ? (
              <img
                src={data.photoURL}
                alt={data.name}
                style={{
                  width: "130px",
                  height: "145px",
                  objectFit: "cover",
                  borderRadius: "10px",
                  border: "2px solid #ffffff",
                  boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                }}
                crossOrigin="anonymous"
              />
            ) : (
              <div
                style={{
                  width: "130px",
                  height: "145px",
                  borderRadius: "10px",
                  backgroundColor: "#e2e8f0",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#94a3b8",
                  fontSize: "32px",
                  fontWeight: "bold",
                }}
              >
                {(data.fullName || data.name || "C").charAt(0)}
              </div>
            )}
          </div>

          {/* Core Info */}
          <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <h2 style={{ fontSize: "20px", fontWeight: "800", color: "#0f172a", margin: 0 }}>
                  {data.fullName || data.name || "Child Profile"}
                </h2>
                <span
                  style={{
                    backgroundColor: isMale ? "#dbeafe" : "#fce7f3",
                    color: isMale ? "#1e40af" : "#9d174d",
                    padding: "2px 8px",
                    borderRadius: "6px",
                    fontSize: "11px",
                    fontWeight: "600",
                    textTransform: "capitalize",
                  }}
                >
                  {data.gender}
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "10px 14px",
                  marginTop: "12px",
                  fontSize: "12px",
                }}
              >
                <div>
                  <span style={{ color: "#64748b", fontSize: "10px", textTransform: "uppercase", fontWeight: "600", display: "block" }}>
                    Age & Date of Birth
                  </span>
                  <strong style={{ color: "#1e293b" }}>{data.age ?? 8} Years</strong> ({formatDate(data.dob || data.dateOfBirth || "2018-01-01")})
                </div>

                <div>
                  <span style={{ color: "#64748b", fontSize: "10px", textTransform: "uppercase", fontWeight: "600", display: "block" }}>
                    Place of Birth (Alizaliwa Wapi)
                  </span>
                  <strong style={{ color: "#b45309" }}>📍 {data.birthPlace || "Dar es Salaam, Tanzania"}</strong>
                </div>

                <div>
                  <span style={{ color: "#64748b", fontSize: "10px", textTransform: "uppercase", fontWeight: "600", display: "block" }}>
                    Education Level
                  </span>
                  <strong style={{ color: "#2563eb" }}>🎓 {data.educationLevel || "Primary School"}</strong>
                </div>

                <div>
                  <span style={{ color: "#64748b", fontSize: "10px", textTransform: "uppercase", fontWeight: "600", display: "block" }}>
                    Admission Date
                  </span>
                  <strong style={{ color: "#1e293b" }}>{formatDate(data.admissionDate)}</strong>
                </div>
              </div>
            </div>

            <div
              style={{
                backgroundColor: "#ffffff",
                padding: "8px 12px",
                borderRadius: "8px",
                border: "1px solid #e2e8f0",
                fontSize: "11px",
                color: "#475569",
                marginTop: "10px",
              }}
            >
              <strong>Health Overview:</strong> {data.healthInfo || "Healthy, active, and enrolled in resident health program."}
            </div>
          </div>
        </div>

        {/* Child Life Story & Family Background */}
        <div
          style={{
            backgroundColor: "#fffbeb",
            borderRadius: "12px",
            border: "1px solid #fef3c7",
            padding: "14px 16px",
            marginBottom: "16px",
          }}
        >
          <h3
            style={{
              fontSize: "13px",
              fontWeight: "800",
              color: "#92400e",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
              margin: "0 0 6px 0",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            📖 Child Story & Life Journey (Hadithi ya Mtoto)
          </h3>
          <p
            style={{
              fontSize: "12px",
              lineHeight: "1.6",
              color: "#451a03",
              margin: 0,
              textAlign: "justify",
            }}
          >
            {data.lifeStory ||
              data.familyBackground ||
              data.notes ||
              `${data.fullName || data.name || "This child"} is a vibrant, respectful, and resilient child admitted to the center. They enjoy learning, interacting with friends, and engaging in sports and creative arts. With supportive sponsorship, ${data.fullName || data.name || "they are"} making great academic strides.`}
          </p>
        </div>

        {/* 2-Column: Individual Care Plan & Educational Goals */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px", marginBottom: "16px" }}>
          {/* Care & Academic Development Plan */}
          <div
            style={{
              backgroundColor: "#f0fdf4",
              borderRadius: "12px",
              border: "1px solid #bbf7d0",
              padding: "14px 16px",
            }}
          >
            <h4
              style={{
                fontSize: "12px",
                fontWeight: "800",
                color: "#166534",
                textTransform: "uppercase",
                margin: "0 0 8px 0",
              }}
            >
              🎯 Care Plan Goals (Mpango wa Malezi)
            </h4>
            <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "11px", color: "#14532d", lineHeight: "1.6" }}>
              <li>
                <strong>Academic Target:</strong> Complete {data.educationLevel || "Primary School"} with top grade achievements.
              </li>
              <li>
                <strong>Talent & Extracurricular:</strong> Weekly sports, creative arts, and peer mentorship.
              </li>
              <li>
                <strong>Life Skills:</strong> Social development, leadership, and emotional well-being.
              </li>
            </ul>
          </div>

          {/* Specific Support & Donation Impact */}
          <div
            style={{
              backgroundColor: "#f5f3ff",
              borderRadius: "12px",
              border: "1px solid #ddd6fe",
              padding: "14px 16px",
            }}
          >
            <h4
              style={{
                fontSize: "12px",
                fontWeight: "800",
                color: "#5b21b6",
                textTransform: "uppercase",
                margin: "0 0 8px 0",
              }}
            >
              🤝 Sponsorship Impact Areas
            </h4>
            <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "11px", color: "#4c1d95", lineHeight: "1.6" }}>
              <li>
                <strong>School Supplies & Books:</strong> Exercise books, school bag, geometry sets, and uniforms.
              </li>
              <li>
                <strong>Nutrition & Dining:</strong> Three nutritious balanced meals daily.
              </li>
              <li>
                <strong>Healthcare:</strong> Routine health checkups, vitamins, and clinical consultations.
              </li>
            </ul>
          </div>
        </div>

        {/* Sponsor Message & Center Authentication Seal */}
        <div
          style={{
            borderTop: "1.5px dashed #cbd5e1",
            paddingTop: "14px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ fontSize: "11px", color: "#64748b", maxWidth: "360px" }}>
            <p style={{ margin: 0, fontWeight: "600", color: "#334155" }}>
              Thank you for transforming {data.fullName || data.name || "this child"}&apos;s life!
            </p>
            <p style={{ margin: "2px 0 0 0" }}>
              For sponsorship inquiries and progress updates, contact: {data.centerPhone || "+255 700 000 000"} · {data.centerEmail || "info@caretrack.org"}
            </p>
          </div>

          <div style={{ textAlign: "right" }}>
            <div
              style={{
                display: "inline-block",
                border: "2px solid #2563eb",
                padding: "6px 14px",
                borderRadius: "8px",
                color: "#2563eb",
                fontWeight: "800",
                fontSize: "10px",
                textTransform: "uppercase",
                letterSpacing: "1px",
              }}
            >
              ★ Official Sponsorship Record ★
            </div>
            <p style={{ margin: "4px 0 0 0", fontSize: "9px", color: "#94a3b8" }}>
              Generated on {formatDate(new Date().toISOString())}
            </p>
          </div>
        </div>
      </div>
    );
  }
);

ChildSponsorshipCard.displayName = "ChildSponsorshipCard";
export default ChildSponsorshipCard;
