"use client";

import { AlertTriangle, RefreshCw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface PageErrorProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  showBack?: boolean;
}

export default function PageError({
  title = "Something went wrong",
  message = "An unexpected error occurred. Please try again.",
  onRetry,
  showBack = true,
}: PageErrorProps) {
  const router = useRouter();

  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] text-center px-4">
      <div className="w-16 h-16 rounded-2xl bg-red-100 border-2 border-red-200 flex items-center justify-center mb-6">
        <AlertTriangle className="w-8 h-8 text-red-500" />
      </div>

      <h2 className="text-lg font-bold text-gray-800 mb-2">{title}</h2>
      <p className="text-sm text-muted-foreground max-w-sm mb-8 leading-relaxed">
        {message}
      </p>

      <div className="flex items-center gap-3 flex-wrap justify-center">
        {onRetry && (
          <Button
            onClick={onRetry}
            className="bg-brand-600 hover:bg-brand-700 text-white text-sm h-10 px-6 font-semibold"
          >
            <RefreshCw className="w-4 h-4 mr-2" />
            Try Again
          </Button>
        )}
        {showBack && (
          <Button
            variant="outline"
            onClick={() => router.push("/dashboard")}
            className="text-sm h-10 px-6 border-gray-200"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        )}
      </div>
    </div>
  );
}
