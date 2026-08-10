import Link from "next/link";
import { WifiOff, RefreshCw } from "lucide-react";

export default function OfflinePage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center">
        <div className="w-16 h-16 rounded-2xl bg-brand-600 flex items-center justify-center mx-auto mb-6 shadow-lg">
          <span className="text-white text-2xl font-black">C</span>
        </div>

        <h1 className="text-xl font-bold text-gray-900 mb-1">CareTrack</h1>
        <p className="text-sm text-brand-600 font-medium mb-8">
          Children&apos;s Home Center Management System
        </p>

        <div className="w-20 h-20 rounded-full bg-amber-100 border-2 border-amber-200 flex items-center justify-center mx-auto mb-6">
          <WifiOff className="w-9 h-9 text-amber-600" />
        </div>

        <h2 className="text-lg font-bold text-gray-800 mb-2">You&apos;re offline</h2>
        <p className="text-sm text-muted-foreground leading-relaxed mb-8 max-w-sm mx-auto">
          CareTrack requires an internet connection for most features. Data you&apos;ve already viewed may still be available in the app cache.
        </p>

        <div className="bg-white border border-gray-200 rounded-xl p-4 mb-6 text-left space-y-2">
          <p className="text-xs font-semibold text-gray-700 mb-3">
            While offline, you can still:
          </p>
          {[
            "View previously loaded children profiles",
            "View previously loaded staff records",
            "Browse cached report templates",
          ].map((tip) => (
            <div
              key={tip}
              className="flex items-center gap-2 text-xs text-gray-600"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-brand-400 shrink-0" />
              {tip}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3">
          <a
            href="/dashboard"
            className="w-full h-10 bg-brand-600 hover:bg-brand-700 text-white text-sm font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Try Again
          </a>
          <Link
            href="/dashboard"
            className="w-full h-10 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-lg flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
          >
            Open Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
