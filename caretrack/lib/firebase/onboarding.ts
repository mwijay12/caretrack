import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/config";

const SETTINGS_COLLECTION = "settings";
const ONBOARDING_DOC = "onboarding";

export interface OnboardingState {
  started: boolean;
  completed: boolean;
  currentStep: number;
  completedSteps: string[];
  skippedSteps: string[];
  startedAt: string;
  completedAt?: string;
  updatedAt: string;
}

export const DEFAULT_ONBOARDING_STATE: OnboardingState = {
  started: false,
  completed: false,
  currentStep: 0,
  completedSteps: [],
  skippedSteps: [],
  startedAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export async function getOnboardingState(): Promise<OnboardingState | null> {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, ONBOARDING_DOC);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    return snap.data() as OnboardingState;
  } catch (error) {
    console.error("Error fetching onboarding state:", error);
    return null;
  }
}

export async function initializeOnboarding(): Promise<void> {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, ONBOARDING_DOC);
    await setDoc(docRef, {
      ...DEFAULT_ONBOARDING_STATE,
      started: true,
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Error initializing onboarding:", error);
  }
}

export async function updateOnboardingState(
  updates: Partial<OnboardingState>
): Promise<void> {
  try {
    const docRef = doc(db, SETTINGS_COLLECTION, ONBOARDING_DOC);
    await setDoc(
      docRef,
      {
        ...updates,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (error) {
    console.error("Error updating onboarding state:", error);
  }
}

export async function completeOnboarding(): Promise<void> {
  await updateOnboardingState({
    completed: true,
    completedAt: new Date().toISOString(),
  });
}

export async function resetOnboarding(): Promise<void> {
  await updateOnboardingState({
    completed: false,
    currentStep: 0,
    completedSteps: [],
    skippedSteps: [],
    completedAt: undefined,
    startedAt: new Date().toISOString(),
  });
}
