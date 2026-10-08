"use client";

import { useState } from "react";
import {
  Wifi,
  WifiOff,
  CloudCheck,
  RefreshCw,
  Database,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  ShieldCheck,
  Laptop,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useNetworkStatus } from "@/hooks/useNetworkStatus";
import { useOfflineQueue } from "@/hooks/useOfflineQueue";
import { useLanguage } from "@/context/LanguageContext";
import { useRouter } from "next/navigation";
import { ROUTES } from "@/constants";

export default function OfflineSyncQuickPill() {
  const { isOnline } = useNetworkStatus();
  const { counts, syncing, syncNow } = useOfflineQueue();
  const { isSwahili } = useLanguage();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const pendingTotal = counts.pending + counts.processing;
  const hasErrors = counts.failed > 0 || counts.conflict > 0;

  return (
    <>
      <button
        onClick={() => setDrawerOpen(true)}
        className={`flex items-center gap-2 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all cursor-pointer shadow-2xs ${
          !isOnline
            ? "bg-amber-500/10 border-amber-300 text-amber-700 hover:bg-amber-500/20"
            : syncing
            ? "bg-blue-500/10 border-blue-300 text-blue-700 hover:bg-blue-500/20"
            : hasErrors
            ? "bg-red-500/10 border-red-300 text-red-700 hover:bg-red-500/20"
            : pendingTotal > 0
            ? "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
            : "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
        }`}
        title={
          !isOnline
            ? isSwahili ? "Uko nje ya mtandao. Bonyeza kuona hifadhi ya ndani." : "Offline mode active. Click for sync manager."
            : syncing
            ? isSwahili ? "Inasawazisha na Cloud..." : "Syncing with Cloud..."
            : isSwahili ? "Hali ya mtandao na usawazishaji." : "Network & Sync Status."
        }
      >
        {!isOnline ? (
          <>
            <WifiOff className="w-3.5 h-3.5 text-amber-600 animate-pulse" />
            <span className="font-bold">Offline</span>
            {pendingTotal > 0 && (
              <span className="px-1.5 py-0.2 rounded-full bg-amber-200 text-amber-800 text-[9px] font-bold">
                {pendingTotal}
              </span>
            )}
          </>
        ) : syncing ? (
          <>
            <RefreshCw className="w-3.5 h-3.5 text-blue-600 animate-spin" />
            <span>{isSwahili ? "Inasawazisha..." : "Syncing..."}</span>
          </>
        ) : hasErrors ? (
          <>
            <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
            <span>{isSwahili ? "Hitilafu ya Sync" : "Sync Issues"}</span>
          </>
        ) : pendingTotal > 0 ? (
          <>
            <RefreshCw className="w-3.5 h-3.5 text-blue-600" />
            <span>{isSwahili ? `${pendingTotal} Zinasubiri` : `${pendingTotal} Pending`}</span>
          </>
        ) : (
          <>
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span className="hidden sm:inline">{isSwahili ? "Mtandaoni" : "Online"}</span>
          </>
        )}
      </button>

      {/* Offline & Sync Quick Hub Dialog */}
      <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DialogContent className="sm:max-w-md bg-white border border-slate-200 shadow-2xl p-6">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-2">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  !isOnline ? "bg-amber-100 text-amber-700" : "bg-blue-100 text-blue-700"
                }`}
              >
                {!isOnline ? <WifiOff className="w-5 h-5" /> : <Wifi className="w-5 h-5" />}
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900">
                  {isSwahili ? "Kituo cha Usawazishaji & Offline" : "Offline & Sync Control Center"}
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500">
                  {isSwahili
                    ? "Usimamizi wa data za vifaa vya nje, IndexedDB na Cloud Firestore."
                    : "Manage local IndexedDB storage, outbox queues, and cloud sync."}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="mt-4 space-y-4">
            {/* Live Status Card */}
            <div className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-600 font-medium">
                  {isSwahili ? "Hali ya Mtandao (Connection):" : "Network Status:"}
                </span>
                <Badge
                  variant="outline"
                  className={
                    isOnline
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 font-bold text-[11px]"
                      : "bg-amber-50 text-amber-700 border-amber-300 font-bold text-[11px]"
                  }
                >
                  {isOnline ? "🟢 Online (Imeshikamana)" : "⚡ Offline (Bila Mtandao)"}
                </Badge>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-600 font-medium">
                  {isSwahili ? "Mabadiliko Yanayosubiri (Outbox Queue):" : "Pending Queue Operations:"}
                </span>
                <span className="font-bold text-slate-900">
                  {pendingTotal} {isSwahili ? "rekodi" : "records"}
                </span>
              </div>
            </div>

            {/* Offline Readiness Modules */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Database className="w-3.5 h-3.5 text-blue-600" />
                {isSwahili ? "Hifadhi ya Ndani (IndexedDB Offline Cache):" : "Local Storage Readiness (IndexedDB):"}
              </p>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  { nameSw: "Saraka ya Watoto", nameEn: "Children Directory", ready: true },
                  { nameSw: "Kazi za Nje (Field)", nameEn: "Fieldwork Desk", ready: true },
                  { nameSw: "Mipango ya Malezi", nameEn: "Care Plans", ready: true },
                  { nameSw: "Rekodi za Kliniki", nameEn: "Clinic Records", ready: true },
                ].map((item, idx) => (
                  <div
                    key={idx}
                    className="p-2 rounded-lg border border-slate-200 bg-white flex items-center justify-between"
                  >
                    <span className="text-[11px] font-medium text-slate-700">
                      {isSwahili ? item.nameSw : item.nameEn}
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              {isOnline && (
                <Button
                  onClick={async () => {
                    await syncNow();
                  }}
                  disabled={syncing}
                  className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center gap-2"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${syncing ? "animate-spin" : ""}`} />
                  <span>
                    {syncing
                      ? isSwahili ? "Inasawazisha..." : "Syncing..."
                      : isSwahili ? "Sawazisha Sasa (Sync Now)" : "Sync Pending Changes Now"}
                  </span>
                </Button>
              )}

              <Button
                variant="outline"
                onClick={() => {
                  setDrawerOpen(false);
                  router.push(ROUTES.SYNC);
                }}
                className="w-full h-9 text-xs font-medium border-slate-300 text-slate-700 flex items-center justify-center gap-1.5"
              >
                <span>{isSwahili ? "Tazama Ukurasa Kamili wa Usawazishaji" : "View Full Sync Status Page"}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
