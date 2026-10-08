import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import "@/lib/dom-guards";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthContext";
import GlobalErrorBoundary from "@/components/GlobalErrorBoundary";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  preload: false,
  fallback: ["system-ui", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "Roboto", "sans-serif"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  title: {
    default: "CareTrack — Children's Home Management System",
    template: "%s | CareTrack",
  },
  description:
    "Professional management system for children's home centers. Manage children profiles, staff records, and generate official reports.",
  keywords: [
    "children home",
    "management system",
    "care track",
    "child welfare",
    "staff management",
    "report generation",
  ],
  authors: [{ name: "CareTrack" }],
  robots: {
    index: false,
    follow: false,
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CareTrack",
  },
  openGraph: {
    title: "CareTrack — Children's Home Management System",
    description: "Professional management system for children's home centers.",
    type: "website",
    locale: "en_US",
  },
  other: {
    google: "notranslate",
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
      <body className={`${inter.className} ${inter.variable} notranslate`} translate="no" suppressHydrationWarning>
        <GlobalErrorBoundary>
          <AuthProvider>
            <LanguageProvider>
              <OfflineBanner />
              <ServiceWorkerRegistration />
              <PWAInstallPrompt />
              {children}
              <Toaster position="top-right" richColors closeButton />
            </LanguageProvider>
          </AuthProvider>
        </GlobalErrorBoundary>
      </body>
    </html>
  );
}
