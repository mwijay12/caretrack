import { NextResponse } from "next/server";
import { getProviderHealthStatus } from "@/lib/ai/router";

export const dynamic = "force-dynamic";

export async function GET(): Promise<NextResponse> {
  const health = getProviderHealthStatus();

  const providerStatuses = Object.entries(health).map(([name, status]) => {
    const isConfigured =
      name === "gemini"
        ? !!process.env.GEMINI_API_KEY
        : name === "groq"
        ? !!process.env.GROQ_API_KEY
        : !!process.env.OPENROUTER_API_KEY;

    return {
      provider: name,
      enabled: isConfigured,
      status: status.isDegraded ? "degraded" : "healthy",
      consecutiveFailures: status.consecutiveFailures,
      lastError: status.lastError,
      degradedAt: status.degradedAt,
    };
  });

  const enabledProviders = providerStatuses.filter((p) => p.enabled);
  const allDegraded =
    enabledProviders.length > 0 &&
    enabledProviders.every((p) => p.status === "degraded");

  return NextResponse.json({
    status: enabledProviders.length === 0 ? "unconfigured" : allDegraded ? "degraded" : "healthy",
    enabledProvidersCount: enabledProviders.length,
    providers: providerStatuses,
    timestamp: new Date().toISOString(),
  });
}
