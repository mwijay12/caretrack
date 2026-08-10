"use client";

import { useRouter } from "next/navigation";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import DataExportPage from "@/components/export/DataExportPage";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/context/AuthContext";
import { ROUTES } from "@/constants";

export default function ExportRoute() {
  const router = useRouter();
  const { isManager, loading } = useAuthContext();

  // Role Guard — Assistant cannot access Data Export
  if (!loading && !isManager) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center px-4">
        <div className="w-16 h-16 rounded-full bg-amber-50 flex items-center justify-center">
          <ShieldAlert className="w-8 h-8 text-amber-600" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            Access Restricted
          </h2>
          <p className="text-sm text-muted-foreground max-w-sm mb-4">
            Only managers have permission to export center data and backups.
          </p>
          <Button
            variant="outline"
            onClick={() => router.push(ROUTES.DASHBOARD)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return <DataExportPage />;
}
