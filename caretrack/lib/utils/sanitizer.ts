// ─── Input sanitization utilities ─────────────────────────────────────────────
// Strips HTML tags and dangerous content from user inputs
// Used before storing any user-generated text in Firestore

// ─── Strip HTML tags from string ──────────────────────────────────────────────

export function stripHtml(input: string): string {
  if (!input || typeof input !== "string") return "";

  // Remove script tags and content
  let cleaned = input.replace(
    /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
    ""
  );

  // Remove HTML tags
  cleaned = cleaned.replace(/<[^>]+>/g, "");

  // Decode common HTML entities
  cleaned = cleaned
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&#x2F;/g, "/");

  // Trim whitespace
  return cleaned.trim();
}

// ─── Sanitize a single text field ─────────────────────────────────────────────

export function sanitizeText(
  input: unknown,
  maxLength: number = 500
): string {
  if (input === null || input === undefined) return "";
  if (typeof input !== "string") return String(input).slice(0, maxLength);

  return stripHtml(input).slice(0, maxLength);
}

// ─── Sanitize an entire form data object ──────────────────────────────────────

export function sanitizeFormData<T extends Record<string, unknown>>(
  data: T,
  fieldLimits: Partial<Record<keyof T, number>> = {}
): T {
  const sanitized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    if (typeof value === "string") {
      const limit = (fieldLimits[key as keyof T] as number) || 500;
      sanitized[key] = sanitizeText(value, limit);
    } else {
      sanitized[key] = value;
    }
  }

  return sanitized as T;
}

// ─── Validate email format ────────────────────────────────────────────────────

export function isValidEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim());
}

// ─── Validate phone number ────────────────────────────────────────────────────

export function isValidPhone(phone: string): boolean {
  const cleaned = phone.replace(/[\s\-\(\)\.]/g, "");
  return /^\+?[\d]{7,15}$/.test(cleaned);
}

// ─── Sanitize filename for storage ───────────────────────────────────────────

export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._\-]/g, "_")
    .replace(/_{2,}/g, "_")
    .slice(0, 100);
}

// ─── Check for suspicious content ─────────────────────────────────────────────

export function hasSuspiciousContent(input: string): boolean {
  const suspiciousPatterns = [
    /<script/i,
    /javascript:/i,
    /on\w+\s*=/i,
    /data:text\/html/i,
    /vbscript:/i,
  ];
  return suspiciousPatterns.some((pattern) => pattern.test(input));
}
