import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin/config";
import { COLLECTIONS } from "@/constants";
import { logAccountDeactivate } from "@/lib/audit/logger";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { targetUid, disabled, requestingUserToken } = body;

    // Validate inputs
    if (!targetUid || disabled === undefined || !requestingUserToken) {
      return NextResponse.json(
        { error: "Missing required fields: targetUid, disabled, requestingUserToken" },
        { status: 400 }
      );
    }

    // Verify requesting user is a manager
    let decodedToken;
    try {
      decodedToken = await adminAuth.verifyIdToken(requestingUserToken);
    } catch {
      return NextResponse.json(
        { error: "Invalid or expired authentication token." },
        { status: 401 }
      );
    }

    if (decodedToken.role !== "manager") {
      return NextResponse.json(
        { error: "Unauthorized. Only managers can deactivate accounts." },
        { status: 403 }
      );
    }

    // Prevent manager from deactivating themselves
    if (decodedToken.uid === targetUid) {
      return NextResponse.json(
        { error: "You cannot deactivate your own account." },
        { status: 400 }
      );
    }

    // Update Firebase Auth user
    await adminAuth.updateUser(targetUid, { disabled });

    // Update Firestore profile
    await adminDb
      .collection(COLLECTIONS.USERS)
      .doc(targetUid)
      .update({
        isActive: !disabled,
        updatedAt: new Date().toISOString(),
      });

    logAccountDeactivate(
      { id: decodedToken.uid, name: decodedToken.name || "Manager", role: "manager" },
      { id: targetUid, name: targetUid }
    );

    return NextResponse.json({
      success: true,
      message: `Account ${disabled ? "deactivated" : "activated"} successfully.`,
    });
  } catch (error: unknown) {
    console.error("deactivate-user error:", error);
    return NextResponse.json(
      { error: "Failed to update account status. Please try again." },
      { status: 500 }
    );
  }
}
