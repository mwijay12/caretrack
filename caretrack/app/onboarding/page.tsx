"use client";

import OnboardingWizard from "@/components/onboarding/OnboardingWizard";
import ManagerGuard from "@/components/auth/ManagerGuard";
import { CONTACT_EMAIL } from "@/lib/auth/roles";

export default function OnboardingRoute() {
  return (
    <ManagerGuard
      title="Manager Access Required"
      description={`Only managers can set up a new CareTrack center. If you need CareTrack for your institution, contact Altraware Technologies at ${CONTACT_EMAIL}.`}
    >
      <OnboardingWizard />
    </ManagerGuard>
  );
}
