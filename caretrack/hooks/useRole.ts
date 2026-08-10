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
  isAssistant: boolean;
  loading: boolean;
  can: (permission: Permission) => boolean;
  hasAccess: (requiredRole: UserRole) => boolean;
}

export function useRole(): UseRoleReturn {
  const { role, isManager, isAssistant, loading } =
    useAuthContext();

  const can = (permission: Permission): boolean => {
    return hasPermission(role, permission);
  };

  const hasAccess = (requiredRole: UserRole): boolean => {
    if (requiredRole === "assistant") {
      return isManager || isAssistant;
    }
    if (requiredRole === "manager") {
      return isManager;
    }
    return false;
  };

  return {
    role,
    isManager,
    isAssistant,
    loading,
    can,
    hasAccess,
  };
}
