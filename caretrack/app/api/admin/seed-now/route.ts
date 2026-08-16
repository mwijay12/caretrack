import { NextResponse } from "next/server";
import { seedInitialDatabase, wipeDemoDatabase } from "@/lib/firebase/seed";

export async function POST() {
  try {
    // Wipe old records first
    await wipeDemoDatabase();
    // Seed full 54 children, 12 staff, care plans, pantry stock, and settings
    const res = await seedInitialDatabase("admin-mwijay");

    return NextResponse.json({
      success: true,
      message: res.message,
      countSummary: res.countSummary,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    // Wipe old records first
    await wipeDemoDatabase();
    // Seed full 54 children, 12 staff, care plans, pantry stock, and settings
    const res = await seedInitialDatabase("admin-mwijay");

    return NextResponse.json({
      success: true,
      message: res.message,
      countSummary: res.countSummary,
    });
  } catch (err: unknown) {
    const error = err as Error;
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
