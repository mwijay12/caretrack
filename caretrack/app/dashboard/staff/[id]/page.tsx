"use client";

/**
 * RBAC Audit — Staff Profile Page
 * ✅ View profile:         Both roles
 * ✅ Edit button:          Manager only (in StaffProfile component)
 * ✅ Delete button:        Manager only (in StaffProfile component)
 */

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, UserCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import StaffProfileComponent from "@/components/staff/StaffProfile";
import StaffProfileSkeleton from "@/components/staff/StaffProfileSkeleton";
import { getStaffById } from "@/lib/firebase/staff";
import { StaffProfile } from "@/types";
import { ROUTES } from "@/constants";
import { useAuthContext } from "@/context/AuthContext";

export default function StaffProfilePage() {
  const params = useParams();
  const router = useRouter();
  const staffId = params.id as string;
  const { isDemo } = useAuthContext();

  const [staff, setStaff] = useState<StaffProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStaff() {
      if (!staffId) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        // Guest preview: static sample staff, never Firestore.
        if (isDemo) {
          const { DEMO_MOCK_STAFF } = await import("@/lib/demo/mockData");
          const found = DEMO_MOCK_STAFF.find((s) => s.id === staffId) || DEMO_MOCK_STAFF[0];
          setStaff(found);
          return;
        }
        const data = await getStaffById(staffId);

        if (!data) {
          setNotFound(true);
        } else {
          setStaff(data);
        }
      } catch (err) {
        const errorObj = err as Error;
        setError(
          errorObj.message || "Failed to load staff profile."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchStaff();
  }, [staffId, isDemo]);

  // ── Loading state ──────────────────────────────────────────
  if (loading) {
    return <StaffProfileSkeleton />;
  }

  // ── Not found state ────────────────────────────────────────
  if (notFound) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
          <UserCircle className="w-8 h-8 text-gray-400" />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold text-gray-900 mb-1">
            Staff Member Not Found
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            The staff profile you&apos;re looking for doesn&apos;t exist or
            has been removed.
          </p>
          <Button
            onClick={() => router.push(ROUTES.STAFF)}
            className="bg-violet-600 hover:bg-violet-700 text-white"
            size="sm"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Staff
          </Button>
        </div>
      </div>
    );
  }

  // ── Error state ────────────────────────────────────────────
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-red-400" />
        </div>
        <div className="text-center">
          <h2 className="text-lg font-bold text-gray-900 mb-1">
            Something Went Wrong
          </h2>
          <p className="text-sm text-muted-foreground mb-4">
            {error}
          </p>
          <Button
            onClick={() => router.push(ROUTES.STAFF)}
            variant="outline"
            size="sm"
          >
            Back to Staff
          </Button>
        </div>
      </div>
    );
  }

  // ── Profile page ───────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Back navigation */}
      <div>
        <Link
          href={ROUTES.STAFF}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-violet-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Staff
        </Link>
      </div>

      {/* Profile content */}
      {staff && (
        <StaffProfileComponent
          staff={staff}
          onStaffUpdated={(updatedStaff) => setStaff(updatedStaff)}
        />
      )}
    </div>
  );
}
