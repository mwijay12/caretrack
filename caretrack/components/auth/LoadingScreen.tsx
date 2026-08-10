import { ShieldCheck } from "lucide-react";
import { APP_NAME } from "@/constants";

interface LoadingScreenProps {
  message?: string;
}

export default function LoadingScreen({
  message = "Loading...",
}: LoadingScreenProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-brand-900">
      {/* Logo */}
      <div className="flex flex-col items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-2xl bg-brand-600 flex items-center justify-center shadow-lg">
          <ShieldCheck className="w-9 h-9 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          {APP_NAME}
        </h1>
      </div>

      {/* Spinner */}
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-brand-400 border-t-white animate-spin" />
        <p className="text-brand-300 text-sm">{message}</p>
      </div>
    </div>
  );
}
