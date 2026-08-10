"use client";

import { useRouter } from "next/navigation";
import { ShieldX, ArrowLeft, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuthContext } from "@/context/AuthContext";
import { ROUTES } from "@/constants";

interface AccessDeniedProps {
  title?: string;
  description?: string;
  showHomeButton?: boolean;
  showBackButton?: boolean;
}

export default function AccessDenied({
  title = "Access Restricted",
  description = "You don't have permission to view this page. Contact your manager if you need access.",
  showHomeButton = true,
  showBackButton = true,
}: AccessDeniedProps) {
  const router = useRouter();
  const { profile, isManager } = useAuthContext();

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4">
      {/* Icon */}
      <div className="w-20 h-20 rounded-full bg-red-50 flex items-center justify-center">
        <ShieldX className="w-10 h-10 text-red-400" />
      </div>

      {/* Text */}
      <div className="text-center max-w-md">
        <h2 className="text-xl font-bold text-gray-900 mb-2">
          {title}
        </h2>
        <p className="text-sm text-muted-foreground leading-relaxed">
          {description}
        </p>

        {/* Role info */}
        {profile && (
          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full">
            <span className="text-xs text-gray-500">
              Logged in as:
            </span>
            <span className="text-xs font-semibold text-gray-700">
              {profile.name}
            </span>
            <span
              className={`text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                isManager
                  ? "bg-violet-100 text-violet-700"
                  : "bg-gray-200 text-gray-600"
              }`}
            >
              {isManager ? "Manager" : "Assistant"}
            </span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3">
        {showBackButton && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.back()}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Go Back
          </Button>
        )}
        {showHomeButton && (
          <Button
            size="sm"
            className="bg-violet-600 hover:bg-violet-700 text-white"
            onClick={() => router.push(ROUTES.DASHBOARD)}
          >
            <Home className="w-4 h-4 mr-2" />
            Dashboard
          </Button>
        )}
      </div>
    </div>
  );
}
