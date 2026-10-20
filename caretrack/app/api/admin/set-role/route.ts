import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin/config";
import { COLLECTIONS } from "@/constants";
import { checkRateLimit, getClientIP } from "@/lib/utils/rateLimiter";
import { hasManagerAuthority } from "@/lib/auth/server";
import { isSuperAdminEmail } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  // Rate limiting — 10 requests per minute per IP
  const ip = getClientIP(request);
  const rateLimit = checkRateLimit(ip, { maxRequests: 10, windowMs: 60_000 });
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        error: "Too Many Requests",
        message: "Rate limit exceeded. Please try again later.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(Math.ceil((rateLimit.resetAt - Date.now()) / 1000)),
        },
      }
    );
  }

  try {
    const body = await request.json();
    const { targetUid, role, requestingUserToken } = body;

    // Validate inputs
    if (!targetUid || !role || !requestingUserToken) {
      return NextResponse.json(
        { error: "Missing required fields: targetUid, role, requestingUserToken" },
        { status: 400 }
      );
    }

    if (!["manager", "assistant", "social_worker"].includes(role)) {
      return NextResponse.json(
        { error: "Invalid role. Must be manager, assistant, or social_worker." },
        { status: 400 }
      );
    }

    // Verify the requesting user is a manager
    let decodedToken;
    try {
      decodedToken = await adminAuth.verifyIdToken(requestingUserToken);
    } catch {
      return NextResponse.json(
        { error: "Invalid or expired authentication token." },
        { status: 401 }
      );
    }

    if (!hasManagerAuthority(decodedToken)) {
      return NextResponse.json(
        { error: "Unauthorized. Only managers can assign roles." },
        { status: 403 }
      );
    }

    // Protected super admins can never be demoted or reassigned.
    let targetUser;
    try {
      targetUser = await adminAuth.getUser(targetUid);
    } catch {
      return NextResponse.json(
        { error: "Target account not found." },
        { status: 404 }
      );
    }

    if (isSuperAdminEmail(targetUser.email)) {
      return NextResponse.json(
        { error: "The role of a protected super admin cannot be changed." },
        { status: 403 }
      );
    }

    // Set custom claim on the target user
    await adminAuth.setCustomUserClaims(targetUid, { role });

    // Update role in Firestore too
    await adminDb
      .collection(COLLECTIONS.USERS)
      .doc(targetUid)
      .update({
        role,
        updatedAt: new Date().toISOString(),
      });

    return NextResponse.json({
      success: true,
      message: `Role '${role}' assigned successfully.`,
    });
  } catch (error: unknown) {
    console.error("set-role error:", error);
    return NextResponse.json(
      { error: "Failed to assign role. Please try again." },
      { status: 500 }
    );
  }
}
