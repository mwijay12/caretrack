import type { Metadata, Viewport } from "next";
import "./globals.css";
import "@/lib/dom-guards";
import { Toaster } from "sonner";
import GlobalErrorBoundary from "@/components/GlobalErrorBoundary";

export const metadata: Metadata = {
  title: {
    default: "CareTrack — Premium Healthcare Management",
    template: "%s | CareTrack",
  },
  description:
    "CareTrack is a modern healthcare management system for children's homes. Offline-first data recording, real-time analytics, and premium digital experience built with GSAP, Anime.js, Barba.js, and WebGL/GLSL.",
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
  icons: [
    {
      rel: "icon",
      type: "image/svg+xml",
      url: "/favicon.svg",
    },
    {
      rel: "apple-touch-icon",
      type: "image/svg+xml",
      url: "/favicon.svg",
    },
  ],
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CareTrack",
  },
  openGraph: {
    title: "CareTrack — Premium Healthcare Management",
    description:
      "Modern healthcare management system for children's homes with offline-first data recording and real-time analytics.",
    type: "website",
    locale: "en_US",
    siteName: "CareTrack",
  },
  twitter: {
    card: "summary_large_image",
    title: "CareTrack — Premium Healthcare Management",
    description: "Offline-first healthcare data recording with Firebase sync.",
  },
};

export const viewport: Viewport = {
  themeColor: "#1d4ed8",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

import OfflineBanner from "@/components/pwa/OfflineBanner";
import ServiceWorkerRegistration from "@/components/pwa/ServiceWorkerRegistration";
import PWAInstallPrompt from "@/components/pwa/PWAInstallPrompt";
import { LanguageProvider } from "@/context/LanguageContext";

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
            <OfflineBanner />
            <ServiceWorkerRegistration />
            <PWAInstallPrompt />
            {children}
            <Toaster position="top-right" richColors closeButton />
          </LanguageProvider>
        </GlobalErrorBoundary>
      </body>
    </html>
  );
}
