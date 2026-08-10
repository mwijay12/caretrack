import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 0.1,
  replaysSessionSampleRate: 0,
  replaysOnErrorSampleRate: 0,
  enabled: process.env.NODE_ENV === "production",
  ignoreErrors: [
    "ResizeObserver loop limit exceeded",
    "ResizeObserver loop completed",
    "Non-Error promise rejection captured",
    "ChunkLoadError",
    "Loading chunk",
    "Network Error",
    "Failed to fetch",
  ],
  initialScope: {
    tags: {
      app: "caretrack",
      version: "2.0.0",
    },
  },
});
