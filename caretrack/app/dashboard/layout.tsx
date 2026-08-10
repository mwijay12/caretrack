import DashboardShell from "@/components/layout/DashboardShell";
import AuthGuard from "@/components/auth/AuthGuard";
import OnboardingGuard from "@/components/onboarding/OnboardingGuard";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <OnboardingGuard>
        <DashboardShell>{children}</DashboardShell>
      </OnboardingGuard>
    </AuthGuard>
  );
}
