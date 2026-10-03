"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthContext } from "@/context/AuthContext";
import { useOnboarding, ONBOARDING_STEPS } from "@/hooks/useOnboarding";
import OnboardingProgressBar from "./OnboardingProgressBar";
import OnboardingStepIndicator from "./OnboardingStepIndicator";
import OnboardingStepWrapper from "./OnboardingStepWrapper";
import WelcomeStep from "./steps/WelcomeStep";
import CenterInfoStep, { CenterInfoFormValues } from "./steps/CenterInfoStep";
import LogoStep from "./steps/LogoStep";
import AddStaffStep, { AddStaffFormValues } from "./steps/AddStaffStep";
import AddChildStep, { AddChildFormValues } from "./steps/AddChildStep";
import ReportTemplateStep from "./steps/ReportTemplateStep";
import CompleteStep from "./steps/CompleteStep";
import { saveCenterSettings } from "@/lib/firebase/settings";
import { createStaff } from "@/lib/firebase/staff";
import { createChild } from "@/lib/firebase/children";
import { ROUTES } from "@/constants";
import {
  ShieldCheck,
  Building2,
  ImageIcon,
  Users,
  Baby,
  FileText,
  CheckCircle2,
  LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

const STEP_ICONS: Record<string, LucideIcon> = {
  "center-info": Building2,
  "logo": ImageIcon,
  "add-staff": Users,
  "add-child": Baby,
  "report-template": FileText,
  "complete": CheckCircle2,
};

export default function OnboardingWizard() {
  const router = useRouter();
  const { profile } = useAuthContext();
  const onboarding = useOnboarding();
  const [saving, setSaving] = useState(false);

  const {
    currentStep,
    currentStepConfig,
    progressPercent,
    nextStep,
    prevStep,
    skipStep,
    goToStep,
    markStepComplete,
    finishOnboarding,
    state,
  } = onboarding;

  const handleCenterInfoComplete = async (values: CenterInfoFormValues) => {
    try {
      setSaving(true);
      await saveCenterSettings(
        {
          centerName: values.centerName,
          centerAddress: values.centerAddress || "",
          centerPhone: values.centerPhone || "",
          centerEmail: values.centerEmail || "",
        },
        profile?.uid || "onboarding",
        profile?.name || "Manager",
        "manager"
      );
      await markStepComplete("center-info");
      toast.success("Center settings saved!");
      await nextStep();
    } catch {
      toast.error("Failed to save center settings.");
    } finally {
      setSaving(false);
    }
  };

  const handleAddStaffComplete = async (values: AddStaffFormValues) => {
    try {
      setSaving(true);
      await createStaff({
        name: values.fullName,
        position: values.role,
        phone: values.phone || "",
        notes: values.email ? `Email: ${values.email}` : "",
        isActive: true,
        createdBy: profile?.name || "manager",
      });
      await markStepComplete("add-staff");
      await nextStep();
      return true;
    } catch {
      toast.error("Failed to add staff member.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleAddChildComplete = async (values: AddChildFormValues) => {
    try {
      setSaving(true);
      await createChild({
        fullName: values.fullName,
        name: values.fullName,
        gender: (values.gender.toLowerCase() === "girl" || values.gender.toLowerCase() === "female" ? "female" : "male") as "male" | "female" | "other",
        dateOfBirth: values.dateOfBirth || "",
        dob: values.dateOfBirth || "",
        admissionDate: values.admissionDate,
        educationLevel: values.educationLevel || "Primary School",
        status: "active",
        healthNotes: "",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      await markStepComplete("add-child");
      await nextStep();
      return true;
    } catch {
      toast.error("Failed to register child.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleFinish = async () => {
    await finishOnboarding();
    toast.success("CareTrack setup complete!");
    router.replace(ROUTES.DASHBOARD);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-brand-900 via-brand-850 to-brand-950 flex flex-col items-center justify-center p-4 sm:p-6">
      {/* Header Logo */}
      <div className="flex items-center gap-2 mb-6 text-white select-none">
        <div className="w-9 h-9 rounded-xl bg-brand-500 flex items-center justify-center shadow-lg">
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        <span className="text-xl font-bold tracking-tight">CareTrack</span>
      </div>

      {/* Main Card Shell */}
      <div className="w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-gray-100 p-6 sm:p-8 flex flex-col min-h-[580px]">
        {/* Progress & Indicators (hidden on Welcome and Complete steps) */}
        {currentStep > 0 && currentStep < ONBOARDING_STEPS.length - 1 && (
          <div className="space-y-4 mb-6 pb-4 border-b border-gray-100">
            <OnboardingProgressBar percent={progressPercent} />
            <OnboardingStepIndicator
              currentStep={currentStep}
              completedSteps={state.completedSteps}
              skippedSteps={state.skippedSteps}
              onStepClick={goToStep}
            />
          </div>
        )}

        {/* Dynamic Step Content */}
        <div className="flex-1">
          {currentStepConfig.id === "welcome" && (
            <WelcomeStep
              managerName={profile?.name || "Manager"}
              onStart={nextStep}
            />
          )}

          {currentStepConfig.id === "center-info" && (
            <OnboardingStepWrapper
              title={currentStepConfig.title}
              subtitle={currentStepConfig.subtitle}
              icon={STEP_ICONS[currentStepConfig.id]}
              onBack={prevStep}
              onSkip={skipStep}
              onNext={() => {
                const form = document.getElementById("center-info-form") as HTMLFormElement;
                if (form) form.requestSubmit();
              }}
              nextLoading={saving}
              nextLabel="Save & Continue"
            >
              <CenterInfoStep
                onComplete={handleCenterInfoComplete}
                saving={saving}
              />
            </OnboardingStepWrapper>
          )}

          {currentStepConfig.id === "logo" && (
            <OnboardingStepWrapper
              title={currentStepConfig.title}
              subtitle={currentStepConfig.subtitle}
              icon={STEP_ICONS[currentStepConfig.id]}
              onBack={prevStep}
              onSkip={skipStep}
              onNext={async () => {
                await markStepComplete("logo");
                await nextStep();
              }}
              nextLabel="Continue"
            >
              <LogoStep
                onComplete={async () => {
                  await markStepComplete("logo");
                  await nextStep();
                }}
              />
            </OnboardingStepWrapper>
          )}

          {currentStepConfig.id === "add-staff" && (
            <OnboardingStepWrapper
              title={currentStepConfig.title}
              subtitle={currentStepConfig.subtitle}
              icon={STEP_ICONS[currentStepConfig.id]}
              onBack={prevStep}
              onSkip={skipStep}
              onNext={() => {
                const form = document.getElementById("add-staff-form") as HTMLFormElement;
                if (form) form.requestSubmit();
              }}
              nextLoading={saving}
              nextLabel="Create Staff Profile"
            >
              <AddStaffStep
                onComplete={handleAddStaffComplete}
                saving={saving}
              />
            </OnboardingStepWrapper>
          )}

          {currentStepConfig.id === "add-child" && (
            <OnboardingStepWrapper
              title={currentStepConfig.title}
              subtitle={currentStepConfig.subtitle}
              icon={STEP_ICONS[currentStepConfig.id]}
              onBack={prevStep}
              onSkip={skipStep}
              onNext={() => {
                const form = document.getElementById("add-child-form") as HTMLFormElement;
                if (form) form.requestSubmit();
              }}
              nextLoading={saving}
              nextLabel="Register Child"
            >
              <AddChildStep
                onComplete={handleAddChildComplete}
                saving={saving}
              />
            </OnboardingStepWrapper>
          )}

          {currentStepConfig.id === "report-template" && (
            <OnboardingStepWrapper
              title={currentStepConfig.title}
              subtitle={currentStepConfig.subtitle}
              icon={STEP_ICONS[currentStepConfig.id]}
              onBack={prevStep}
              onSkip={skipStep}
              onNext={async () => {
                await markStepComplete("report-template");
                await nextStep();
              }}
              nextLabel="Continue to Finish"
            >
              <ReportTemplateStep
                onComplete={async () => {
                  await markStepComplete("report-template");
                  await nextStep();
                }}
              />
            </OnboardingStepWrapper>
          )}

          {currentStepConfig.id === "complete" && (
            <CompleteStep
              onFinish={handleFinish}
              managerName={profile?.name || "Manager"}
            />
          )}
        </div>
      </div>
    </div>
  );
}
