import { auth } from "@/lib/firebase/config";
import { UserRole } from "@/types";

// Get the current user's ID token for API calls
async function getAuthToken(): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");
  return await user.getIdToken(true);
}

// Create a new user account
export async function createUserAccount(data: {
  email: string;
  password: string;
  name: string;
  role: UserRole;
  phone?: string;
}): Promise<{ success: boolean; uid?: string; error?: string }> {
  try {
    const token = await getAuthToken();
    const response = await fetch("/api/admin/create-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, requestingUserToken: token }),
    });
    return await response.json();
  } catch {
    return { success: false, error: "Network error. Please try again." };
  }
}

// Assign a role to an existing user
export async function assignUserRole(
  targetUid: string,
  role: UserRole
): Promise<{ success: boolean; error?: string }> {
  try {
    const token = await getAuthToken();
    const response = await fetch("/api/admin/set-role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ targetUid, role, requestingUserToken: token }),
    });
    return await response.json();
  } catch {
    return { success: false, error: "Network error. Please try again." };
  }
}

// Deactivate or activate a user account
export async function setUserActiveStatus(
  targetUid: string,
  disabled: boolean
): Promise<{ success: boolean; error?: string }> {
  try {
    const token = await getAuthToken();
    const response = await fetch("/api/admin/deactivate-user", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        targetUid,
        disabled,
        requestingUserToken: token,
      }),
    });
    return await response.json();
  } catch {
    return { success: false, error: "Network error. Please try again." };
  }
}
