"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, UserPlus, ShieldAlert } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import AddChildForm from "@/components/children/AddChildForm";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/context/AuthContext";
import { ROUTES } from "@/constants";

export default function NewChildPage() {
  const router = useRouter();
  const { isManager, isSocialWorker, loading } = useAuthContext();

  // Role Guard — Assistant cannot access this page, Social Worker and Manager CAN
  if (!loading && !isManager && !isSocialWorker) {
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
            Only managers and social workers have permission to add new child profiles.
          </p>
          <Button
            variant="outline"
            onClick={() => router.push(ROUTES.CHILDREN)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Children
          </Button>
        </div>
      </div>
    );
  }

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

      {/* Page Header */}
      <PageHeader
        title="Register New Child"
        description="Add a new child profile to the center database"
        icon={UserPlus}
      />

      {/* Add Child Form */}
      <AddChildForm />
    </div>
  );
}
