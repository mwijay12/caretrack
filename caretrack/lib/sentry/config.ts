import * as Sentry from "@sentry/nextjs";

export function setSentryUser(
  uid: string,
  email: string,
  role: string
): void {
  if (process.env.NODE_ENV !== "production") return;

  Sentry.setUser({
    id: uid,
    email,
    username: role,
  });
}

export function clearSentryUser(): void {
  Sentry.setUser(null);
}

export function captureError(
  error: Error,
  context?: Record<string, unknown>
): void {
  Sentry.captureException(error, {
    extra: context,
  });
}
