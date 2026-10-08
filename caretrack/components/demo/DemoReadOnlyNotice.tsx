"use client";

import { Info } from "lucide-react";

/**
 * Small inline notice used on demo-affected sub-pages
 * (healthcare, stock, care-plans, social-work).
 */
export default function DemoReadOnlyNotice({ text }: { text?: string }) {
  return (
    <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5">
      <Info className="w-4 h-4 text-emerald-700 mt-0.5 shrink-0" />
      <p className="text-xs text-emerald-900 leading-relaxed">
        {text ||
          "Guest Preview — unaona sampuli (read-only). Kuongeza, kuhariri na kufuta kumefungwa kwa wageni."}
      </p>
    </div>
  );
}
