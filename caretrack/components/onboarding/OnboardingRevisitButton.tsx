"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { resetOnboarding } from "@/lib/firebase/onboarding";
import { toast } from "sonner";

export default function OnboardingRevisitButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleRevisit = async () => {
    try {
      setLoading(true);
      await resetOnboarding();
      toast.info("Re-opening setup wizard...");
      router.push("/onboarding");
    } catch {
      toast.error("Failed to re-open setup wizard.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleRevisit}
      disabled={loading}
      className="text-xs h-9 gap-1.5 border-brand-200 text-brand-700 bg-brand-50 hover:bg-brand-100"
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <Sparkles className="w-3.5 h-3.5 text-brand-600" />
      )}
      Revisit Setup Wizard
    </Button>
  );
}
