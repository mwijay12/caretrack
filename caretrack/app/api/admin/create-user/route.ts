import { NextRequest, NextResponse } from "next/server";
import { adminAuth, adminDb } from "@/lib/firebase-admin/config";
import { COLLECTIONS } from "@/constants";
import { logAccountCreate } from "@/lib/audit/logger";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name, role, phone, requestingUserToken } = body;

    // Validate inputs
    if (!email || !password || !name || !role || !requestingUserToken) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    if (!["manager", "assistant", "social_worker"].includes(role)) {
      return NextResponse.json(
        { error: "Invalid role." },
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
        { error: "Unauthorized. Only managers can create accounts." },
        { status: 403 }
      );
    }

    // Create Firebase Auth user
    const newUser = await adminAuth.createUser({
      email,
      password,
      displayName: name,
      emailVerified: false,
      disabled: false,
    });

    // Set custom role claim
    await adminAuth.setCustomUserClaims(newUser.uid, { role });

    // Create Firestore profile
    await adminDb
      .collection(COLLECTIONS.USERS)
      .doc(newUser.uid)
      .set({
        uid: newUser.uid,
        email,
        name,
        role,
        phone: phone || "",
        photoURL: "",
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });

    logAccountCreate(
      { id: decodedToken.uid, name: decodedToken.name || "Manager", role: "manager" },
      { id: newUser.uid, name, role }
    );

    return NextResponse.json({
      success: true,
      uid: newUser.uid,
      message: `Account created for ${name}.`,
    });
  } catch (error: unknown) {
    console.error("create-user error:", error);

    const err = error as { code?: string };
    // Handle duplicate email
    if (err.code === "auth/email-already-exists") {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create account. Please try again." },
      { status: 500 }
    );
  }
}
