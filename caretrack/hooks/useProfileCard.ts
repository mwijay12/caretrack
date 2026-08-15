"use client";

import { useState, useEffect, useCallback } from "react";
import { differenceInYears, parseISO, format } from "date-fns";
import { Child } from "@/types";
import { getCenterSettings } from "@/lib/firebase/settings";
import { getChildTimeline } from "@/lib/firebase/childTimeline";

// ─── Card data shape ──────────────────────────────────────────────────────────

export interface ProfileCardData {
  // Child info
  id?: string;
  childId: string;
  name?: string;
  fullName: string;
  dob?: string;
  dateOfBirth: string;
  age: number | null;
  gender: string;
  nationality: string;
  admissionDate: string;
  status: string;
  photoURL: string;
  educationLevel: string;
  birthPlace?: string;
  familyBackground?: string;
  lifeStory?: string;
  notes?: string;
  healthInfo?: string;
  healthNotes: string;
  legalDocCount: number;
  timelineEventCount: number;
  referenceNumber: string;

  // Center info
  centerName: string;
  centerAddress: string;
  centerPhone: string;
  centerEmail: string;
  centerLogoURL: string;

  // Meta
  generatedAt: string;        // formatted date
  generatedAtISO: string;     // ISO string
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseProfileCardReturn {
  cardData: ProfileCardData | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useProfileCard(child: Child | null): UseProfileCardReturn {
  const [cardData, setCardData] = useState<ProfileCardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const refresh = useCallback(() => {
    setRefreshTrigger((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!child) return;

    async function buildCardData() {
      setLoading(true);
      setError(null);

      try {
        // Fetch center settings + timeline count in parallel
        const [centerSettings, timelineEvents] = await Promise.all([
          getCenterSettings().catch(() => ({
            centerName: "Children's Home Center",
            centerAddress: "",
            centerPhone: "",
            centerEmail: "",
            logoURL: "",
          })),
          getChildTimeline(child!.id).catch(() => []),
        ]);

        // Calculate age
        let age: number | null = null;
        const dobStr = child!.dob || child!.dateOfBirth;
        if (dobStr) {
          try {
            age = differenceInYears(new Date(), parseISO(dobStr));
          } catch {
            age = null;
          }
        }

        // Format dates
        const formatDate = (dateStr?: string) => {
          if (!dateStr) return "Not recorded";
          try {
            return format(parseISO(dateStr), "dd MMMM yyyy");
          } catch {
            return dateStr;
          }
        };

        // Reference number
        const refNumber = `CT-${child!.id.slice(0, 8).toUpperCase()}`;

        // Legal doc count
        const legalDocs = child!.legalDocuments || (child as unknown as { legalDocs?: unknown[] }).legalDocs;
        const legalDocCount = Array.isArray(legalDocs) ? legalDocs.length : 0;

        // Health info
        const healthSummary = child!.healthInfo || child!.healthNotes || "";

        // Build card data
        const data: ProfileCardData = {
          id: child!.id,
          childId: child!.id,
          name: child!.fullName || child!.name || "Unknown",
          fullName: child!.fullName || child!.name || "Unknown",
          dob: dobStr || "",
          dateOfBirth: formatDate(dobStr),
          age,
          gender: child!.gender || "Not recorded",
          nationality: (child as unknown as { nationality?: string }).nationality || "",
          admissionDate: formatDate(child!.admissionDate),
          status: child!.status || "active",
          photoURL: child!.photoURL || "",
          educationLevel: child!.educationLevel || "Not recorded",
          birthPlace: child!.birthPlace || "Tanzania",
          familyBackground: child!.familyBackground || "",
          lifeStory: child!.lifeStory || "",
          notes: child!.notes || "",
          healthInfo: healthSummary,
          healthNotes: healthSummary
            ? healthSummary.slice(0, 200) + (healthSummary.length > 200 ? "..." : "")
            : "",
          legalDocCount,
          timelineEventCount: timelineEvents.length,
          referenceNumber: refNumber,

          // Center
          centerName: centerSettings.centerName || "Jerusalem Children's Home",
          centerAddress: centerSettings.centerAddress || "Plot 45, Mikocheni B, P.O. Box 9876, Dar es Salaam, Tanzania",
          centerPhone: centerSettings.centerPhone || "+255 754 123 456",
          centerEmail: centerSettings.centerEmail || "info@jerusalem-home.or.tz",
          centerLogoURL: centerSettings.logoURL || "/logo1.png",

          // Meta
          generatedAt: format(new Date(), "dd MMMM yyyy 'at' HH:mm"),
          generatedAtISO: new Date().toISOString(),
        };

        setCardData(data);
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message || "Failed to generate profile card.");
      } finally {
        setLoading(false);
      }
    }

    buildCardData();
  }, [child, refreshTrigger]);

  return { cardData, loading, error, refresh };
}
