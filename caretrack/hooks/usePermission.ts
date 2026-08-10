"use client";

import { useRole } from "./useRole";
import { Permission } from "@/lib/permissions";

// Convenience hook for single permission check
export function usePermission(permission: Permission): boolean {
  const { can } = useRole();
  return can(permission);
}

// Convenience hook for multiple permission checks
export function usePermissions(
  permissions: Permission[]
): Record<Permission, boolean> {
  const { can } = useRole();
  return permissions.reduce(
    (acc, permission) => {
      acc[permission] = can(permission);
      return acc;
    },
    {} as Record<Permission, boolean>
  );
}
