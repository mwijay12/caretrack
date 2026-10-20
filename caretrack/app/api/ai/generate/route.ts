import { NextRequest, NextResponse } from "next/server";
import { adminAuth } from "@/lib/firebase-admin/config";
import { hasStaffAuthority } from "@/lib/auth/server";
import { checkAIRateLimit } from "@/lib/ai/rateLimiter";
import { routeAIRequest } from "@/lib/ai/router";
import { buildPrompt, CARETRACK_SYSTEM_PROMPT } from "@/lib/ai/promptTemplates";
import { validatePromptLength } from "@/lib/ai/tokenCounter";
import { logAIRequest } from "@/lib/ai/logger";
import { AIRequest, AIRequestType, AI_ERROR_CODES } from "@/lib/ai/types";

export const dynamic = "force-dynamic";

const ALLOWED_TYPES: AIRequestType[] = ["progress_narrative", "general"];

export async function POST(request: NextRequest): Promise<NextResponse> {
  const startTime = Date.now();

  // 1. Extract and verify Authorization header
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return NextResponse.json(
      { error: "Unauthorized", code: AI_ERROR_CODES.UNAUTHORIZED },
      { status: 401 }
    );
  }

  const idToken = authHeader.slice(7);
  let uid: string;
  let userRole = "unknown";

  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken);
    uid = decodedToken.uid;
    userRole = (decodedToken.role as string) || "user";

    // Viewers and demo/evaluator accounts may never consume AI credits.
    if (!hasStaffAuthority(decodedToken)) {
      return NextResponse.json(
        {
          error: "AI generation is restricted to staff accounts.",
          code: AI_ERROR_CODES.UNAUTHORIZED,
        },
        { status: 403 }
      );
    }
  } catch (error: unknown) {
    const err = error as Error;
    console.error("[AI Route] Auth verification failed:", err.message);
    return NextResponse.json(
      { error: "Invalid or expired token", code: AI_ERROR_CODES.UNAUTHORIZED },
      { status: 401 }
    );
  }

  // 2. Rate limiting check (10 requests / min / user)
  const rateLimitResult = checkAIRateLimit(uid);
  if (!rateLimitResult.allowed) {
    return NextResponse.json(
      {
        error: "Rate limit exceeded. Please wait before generating again.",
        code: AI_ERROR_CODES.RATE_LIMITED,
        retryAfter: rateLimitResult.retryAfterSeconds,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimitResult.retryAfterSeconds),
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(rateLimitResult.resetAt),
        },
      }
    );
  }

  // 3. Parse & validate body
  let body: AIRequest;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body", code: AI_ERROR_CODES.INVALID_REQUEST },
      { status: 400 }
    );
  }

  const { type, context } = body;

  if (!type || !ALLOWED_TYPES.includes(type)) {
    return NextResponse.json(
      {
        error: `Invalid request type. Allowed: ${ALLOWED_TYPES.join(", ")}`,
        code: AI_ERROR_CODES.INVALID_REQUEST,
      },
      { status: 400 }
    );
  }

  if (!context || typeof context !== "object") {
    return NextResponse.json(
      { error: "Context object is required", code: AI_ERROR_CODES.INVALID_REQUEST },
      { status: 400 }
    );
  }

  // 4. Build prompt
  let userPrompt: string;
  try {
    userPrompt = buildPrompt(type, context);
  } catch (err: unknown) {
    const errorObj = err as Error;
    return NextResponse.json(
      { error: errorObj.message, code: AI_ERROR_CODES.INVALID_REQUEST },
      { status: 400 }
    );
  }

  // 5. Check prompt token estimation length
  const lengthCheck = validatePromptLength(
    CARETRACK_SYSTEM_PROMPT,
    userPrompt,
    2500
  );

  if (!lengthCheck.valid) {
    return NextResponse.json(
      {
        error: lengthCheck.message,
        code: AI_ERROR_CODES.PROMPT_TOO_LONG,
        estimatedTokens: lengthCheck.estimatedTokens,
      },
      { status: 400 }
    );
  }

  // 6. Route request to AI providers
  try {
    const aiResponse = await routeAIRequest(CARETRACK_SYSTEM_PROMPT, userPrompt);

    // Async log metadata
    await logAIRequest({
      userId: uid,
      userRole,
      type,
      provider: aiResponse.provider,
      model: aiResponse.model,
      tokens: aiResponse.tokens,
      latencyMs: aiResponse.latencyMs,
      success: true,
    });

    return NextResponse.json(
      {
        success: true,
        content: aiResponse.content,
        provider: aiResponse.provider,
        model: aiResponse.model,
        tokens: aiResponse.tokens,
        latencyMs: aiResponse.latencyMs,
      },
      {
        status: 200,
        headers: {
          "X-AI-Provider": aiResponse.provider,
          "X-AI-Model": aiResponse.model,
          "X-AI-Latency": String(aiResponse.latencyMs),
        },
      }
    );
  } catch (err: unknown) {
    const errorObj = err as Error;
    await logAIRequest({
      userId: uid,
      userRole,
      type,
      provider: "none",
      model: "none",
      tokens: { input: 0, output: 0, total: 0 },
      latencyMs: Date.now() - startTime,
      success: false,
      errorCode: AI_ERROR_CODES.ALL_PROVIDERS_FAILED,
    });

    return NextResponse.json(
      {
        error: "AI generation failed. All providers are currently unavailable.",
        code: AI_ERROR_CODES.ALL_PROVIDERS_FAILED,
        details: errorObj.message,
      },
      { status: 503 }
    );
  }
}
