"use client";

/**
 * RBAC Audit — Child Profile Page
 * ✅ View profile:         Both roles
 * ✅ Edit profile button:  Manager only (in ChildProfile component)
 * ✅ Delete button:        Manager only (in ChildProfile component)
 * ✅ Upload docs:          Manager only (in LegalDocuments component)
 * ✅ Delete docs:          Manager only (in LegalDocuments component)
 * ✅ Download docs:        Both roles (read access only)
 */

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, UserX, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import ChildProfile from "@/components/children/ChildProfile";
import ChildProfileSkeleton from "@/components/children/ChildProfileSkeleton";
import { getChildById } from "@/lib/firebase/children";
import { Child } from "@/types";
import { ROUTES } from "@/constants";
import { useAuthContext } from "@/context/AuthContext";

export default function ChildDetailPage() {
  const params = useParams();
  const router = useRouter();
  const childId = params.id as string;
  const { isDemo } = useAuthContext();

  const [child, setChild] = useState<Child | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchChild = useCallback(async () => {
    if (!childId) return;

    try {
      setLoading(true);
      setError(null);
      // Guest preview: resolve from static sample data, never Firestore.
      if (isDemo) {
        const { DEMO_MOCK_CHILDREN } = await import("@/lib/demo/mockData");
        const found = DEMO_MOCK_CHILDREN.find((c) => c.id === childId) || DEMO_MOCK_CHILDREN[0];
        setChild(found);
        return;
      }
      const data = await getChildById(childId);
      setChild(data);
    } catch (err) {
      const errorObj = err as Error;
      console.error("Error fetching child:", err);
      setError(errorObj.message || "Failed to load child profile.");
    } finally {
      setLoading(false);
    }
  }, [childId, isDemo]);

  useEffect(() => {
    fetchChild();
  }, [fetchChild]);

  // ── Loading state ─────────────────────────────────────────────
  if (loading) {
    return <ChildProfileSkeleton />;
  }

  // ── Error / Not Found state ───────────────────────────────────
  if (error || !child) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4">
        <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center">
          <UserX className="w-8 h-8 text-gray-400" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            Child Profile Not Found
          </h2>
          <p className="text-sm text-muted-foreground max-w-sm mb-4">
            {error || "The child record you are looking for does not exist or has been removed."}
          </p>
          <div className="flex items-center justify-center gap-3">
            <Button
              variant="outline"
              onClick={() => router.push(ROUTES.CHILDREN)}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Children
            </Button>
            {error && (
              <Button onClick={() => fetchChild()} className="bg-brand-600 hover:bg-brand-700 text-white">
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ── Render Profile ────────────────────────────────────────────
  return (
    <div className="space-y-6">
      {/* Back link */}
      <div>
        <Link
          href={ROUTES.CHILDREN}
          className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-brand-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4 mr-1" />
          Back to Children
        </Link>
      </div>

      {/* Main Profile */}
      <ChildProfile
        child={child}
        onChildUpdated={(updatedChild) => setChild(updatedChild)}
      />
    </div>
  );
}
