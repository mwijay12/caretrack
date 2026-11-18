import type { Metadata, Viewport } from "next";
import "./globals.css";
import "@/lib/dom-guards";
import { Toaster } from "sonner";
import GlobalErrorBoundary from "@/components/GlobalErrorBoundary";

export const metadata: Metadata = {
  title: {
    default: "CareTrack — More room for care",
    template: "%s | CareTrack",
  },
  description:
    "CareTrack brings records, care plans, healthcare and reporting together for children’s care teams.",
  keywords: [
    "healthcare management",
    "children home",
    "care track",
    "offline first",
    "GSAP",
    "WebGL",
    "premium website",
  ],
  authors: [{ name: "CareTrack" }],
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [
      { url: "/icons/caretrack-v2-32.png", type: "image/png", sizes: "32x32" },
      { url: "/icons/caretrack-v2.svg", type: "image/svg+xml" },
    ],
    apple: [{ url: "/icons/caretrack-v2-180.png", type: "image/png", sizes: "180x180" }],
  },
  manifest: "/manifest.json?v=2",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CareTrack",
  },
  openGraph: {
    title: "CareTrack — More room for care",
    description:
      "Modern healthcare management system for children's homes with offline-first data recording and real-time analytics.",
    type: "website",
    locale: "en_US",
    siteName: "CareTrack",
  },
  twitter: {
    card: "summary_large_image",
    title: "CareTrack — More room for care",
    description: "Offline-first healthcare data recording with Firebase sync.",
  },
};

export const viewport: Viewport = {
  themeColor: "#1d4ed8",
  width: "device-width",
  initialScale: 1,
};

import OfflineBanner from "@/components/pwa/OfflineBanner";
import ServiceWorkerRegistration from "@/components/pwa/ServiceWorkerRegistration";
import PWAInstallPrompt from "@/components/pwa/PWAInstallPrompt";
import { LanguageProvider } from "@/context/LanguageContext";
import { AuthProvider } from "@/context/AuthContext";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="notranslate" translate="no" suppressHydrationWarning>
      <body className="notranslate" translate="no" suppressHydrationWarning>
        <GlobalErrorBoundary>
          <LanguageProvider>
            <AuthProvider>
              <OfflineBanner />
              <ServiceWorkerRegistration />
              <PWAInstallPrompt />
              {children}
              <Toaster position="top-right" richColors closeButton />
            </AuthProvider>
          </LanguageProvider>
        </GlobalErrorBoundary>
      </body>
    </html>
  );
}
