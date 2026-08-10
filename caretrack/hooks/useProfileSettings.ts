"use client";

import { useState, useEffect, useCallback } from "react";
import {
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from "firebase/auth";
import { auth } from "@/lib/firebase/config";
import {
  updateUserProfile,
  getUserProfile,
} from "@/lib/firebase/settings";
import { useAuthContext } from "@/context/AuthContext";

export interface UseProfileSettingsReturn {
  displayName: string;
  phone: string;
  loading: boolean;
  saving: boolean;
  passwordSaving: boolean;
  error: string | null;
  updateProfile: (data: {
    displayName: string;
    phone: string;
  }) => Promise<boolean>;
  changePassword: (
    currentPassword: string,
    newPassword: string
  ) => Promise<boolean>;
}

export function useProfileSettings(): UseProfileSettingsReturn {
  const { user } = useAuthContext();
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      if (!user) return;
      try {
        setLoading(true);
        const profile = await getUserProfile(user.uid);
        setDisplayName(
          profile?.displayName || user.displayName || ""
        );
        setPhone(profile?.phone || "");
      } catch {
        setDisplayName(user.displayName || "");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user]);

  const updateProfileFn = useCallback(
    async (data: {
      displayName: string;
      phone: string;
    }): Promise<boolean> => {
      if (!user || !auth.currentUser) return false;

      try {
        setSaving(true);
        setError(null);

        // Update Firebase Auth display name
        await updateProfile(auth.currentUser, {
          displayName: data.displayName,
        });

        // Update Firestore users collection doc
        await updateUserProfile(user.uid, data);

        setDisplayName(data.displayName);
        setPhone(data.phone);

        return true;
      } catch (err) {
        const errorObj = err as Error;
        setError(errorObj.message || "Failed to update profile.");
        return false;
      } finally {
        setSaving(false);
      }
    },
    [user]
  );

  const changePassword = useCallback(
    async (
      currentPassword: string,
      newPassword: string
    ): Promise<boolean> => {
      if (!user || !auth.currentUser) return false;

      try {
        setPasswordSaving(true);
        setError(null);

        const credential = EmailAuthProvider.credential(
          user.email!,
          currentPassword
        );
        await reauthenticateWithCredential(
          auth.currentUser,
          credential
        );

        await updatePassword(auth.currentUser, newPassword);

        return true;
      } catch (err: any) {
        if (
          err.code === "auth/wrong-password" ||
          err.code === "auth/invalid-credential"
        ) {
          setError("Current password is incorrect. Please try again.");
        } else if (err.code === "auth/weak-password") {
          setError("New password is too weak. Use at least 8 characters.");
        } else if (err.code === "auth/requires-recent-login") {
          setError(
            "Session expired. Please log out and log back in, then try again."
          );
        } else {
          setError(err.message || "Failed to change password.");
        }
        return false;
      } finally {
        setPasswordSaving(false);
      }
    },
    [user]
  );

  return {
    displayName,
    phone,
    loading,
    saving,
    passwordSaving,
    error,
    updateProfile: updateProfileFn,
    changePassword,
  };
}
