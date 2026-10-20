"use client";

import { useAuthContext } from "@/context/AuthContext";
import { UserRole } from "@/types";
import {
  hasPermission,
  Permission,
} from "@/lib/permissions";

interface UseRoleReturn {
  role: UserRole | null;
  isManager: boolean;
  isSocialWorker: boolean;
  isAssistant: boolean;
  isViewer: boolean;
  loading: boolean;
  can: (permission: Permission) => boolean;
  hasAccess: (requiredRole: UserRole) => boolean;
}

export function useRole(): UseRoleReturn {
  const { role, isManager, isSocialWorker, isAssistant, isDemo, loading } =
    useAuthContext();
  const isViewer = role === "viewer";

  const can = (permission: Permission): boolean => {
    // Demo/evaluator sessions are read-only even when previewing a
    // manager or staff role in the UI.
    if (isDemo && !permission.endsWith(":view")) {
      return false;
    }
    return hasPermission(role, permission);
  };

  const hasAccess = (requiredRole: UserRole): boolean => {
    if (requiredRole === "viewer") {
      return true;
    }
    if (requiredRole === "assistant") {
      // Viewer may preview read-only pages gated at assistant level.
      return isManager || isSocialWorker || isAssistant || isViewer;
    }
    if (requiredRole === "social_worker") {
      return isManager || isSocialWorker;
    }
    if (requiredRole === "manager") {
      return isManager;
    }
    return false;
  };

  return {
    role,
    isManager,
    isSocialWorker,
    isAssistant,
    isViewer,
    loading,
    can,
    hasAccess,
  };
}
