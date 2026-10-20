"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import {
  ShieldAlert,
  FileSpreadsheet,
  Download,
  Upload,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  DatabaseBackup,
  RotateCcw,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { ROUTES, COLLECTIONS } from "@/constants";
import { useCenterSettings } from "@/hooks/useCenterSettings";
import { useAuthContext } from "@/context/AuthContext";
import { blockDemoAction } from "@/lib/demo/guard";
import { db } from "@/lib/firebase/config";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  setDoc,
  writeBatch,
} from "firebase/firestore";

import { useLanguage } from "@/context/LanguageContext";

// ── All wipeable collections ──────────────────────────────────────────────────
const ALL_COLLECTIONS = Object.values(COLLECTIONS).filter(
  // Never wipe users/auth — they manage their own accounts
  (c) => c !== "users" && c !== "onboardingState"
);

// ── Backup a single collection ────────────────────────────────────────────────
async function backupCollection(
  collectionName: string
): Promise<Record<string, unknown>[]> {
  const snap = await getDocs(collection(db, collectionName));
  return snap.docs.map((d) => ({ _id: d.id, ...d.data() }));
}

// ── Delete all docs in a collection ──────────────────────────────────────────
async function wipeCollection(collectionName: string): Promise<number> {
  const snap = await getDocs(collection(db, collectionName));
  const batch = writeBatch(db);
  snap.docs.forEach((d) => batch.delete(doc(db, collectionName, d.id)));
  await batch.commit();
  return snap.size;
}

// ── Restore docs from a collection backup ────────────────────────────────────
async function restoreCollection(
  collectionName: string,
  records: Record<string, unknown>[]
): Promise<number> {
  const CHUNK = 400; // Firestore batch limit is 500
  let count = 0;
  for (let i = 0; i < records.length; i += CHUNK) {
    const batch = writeBatch(db);
    const chunk = records.slice(i, i + CHUNK);
    chunk.forEach((rec) => {
      const id = rec._id as string;
      const { _id, ...data } = rec;
      void _id;
      const ref = id
        ? doc(db, collectionName, id)
        : doc(collection(db, collectionName));
      batch.set(ref, data);
    });
    await batch.commit();
    count += chunk.length;
  }
  return count;
}

// ─────────────────────────────────────────────────────────────────────────────

export default function DangerZoneTab() {
  const { settings } = useCenterSettings();
  const { isDemo } = useAuthContext();
  const { t, isSwahili } = useLanguage();
  // ── Wipe state ─────────────────────────────────────────────────────────────
  const [wipeConfirm, setWipeConfirm] = useState("");
  const [showWipeInput, setShowWipeInput] = useState(false);
  const [wiping, setWiping] = useState(false);
  const [wipeProgress, setWipeProgress] = useState(0);
  const [wipeStatus, setWipeStatus] = useState<string | null>(null);

  // ── Backup state ───────────────────────────────────────────────────────────
  const [backingUp, setBackingUp] = useState(false);
  const [backupProgress, setBackupProgress] = useState(0);

  // ── Restore state ──────────────────────────────────────────────────────────
  const [restoring, setRestoring] = useState(false);
  const [restoreProgress, setRestoreProgress] = useState(0);
  const [restorePreview, setRestorePreview] = useState<Record<
    string,
    number
  > | null>(null);
  const [pendingRestore, setPendingRestore] = useState<Record<
    string,
    Record<string, unknown>[]
  > | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── DOWNLOAD BACKUP ────────────────────────────────────────────────────────
  const handleDownloadBackup = async () => {
    if (blockDemoAction(isDemo)) return;
    setBackingUp(true);
    setBackupProgress(0);

    try {
      const backup: Record<string, Record<string, unknown>[]> = {};
      let done = 0;

      for (const col of ALL_COLLECTIONS) {
        backup[col] = await backupCollection(col);
        done++;
        setBackupProgress(Math.round((done / ALL_COLLECTIONS.length) * 100));
      }

      // Add metadata
      const meta = {
        exportedAt: new Date().toISOString(),
        collections: Object.keys(backup),
        totalRecords: Object.values(backup).reduce(
          (a, v) => a + v.length,
          0
        ),
        version: "2.0.0",
        center: `${settings?.centerName || "CareTrack"} — CareTrack Enterprise`,
      };

      const blob = new Blob(
        [JSON.stringify({ _meta: meta, ...backup }, null, 2)],
        { type: "application/json" }
      );

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `caretrack_backup_${new Date()
        .toISOString()
        .slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);

      toast.success(
        isSwahili
          ? `Nakala ya akiba imepakuliwa — kumbukumbu ${meta.totalRecords} katika mifumo ${meta.collections.length}.`
          : `Backup downloaded — ${meta.totalRecords} records across ${meta.collections.length} collections.`
      );
    } catch (err) {
      const e = err as Error;
      toast.error(
        isSwahili
          ? `Upakuaji wa akiba umeshindikana: ${e.message}`
          : `Backup failed: ${e.message}`
      );
    } finally {
      setBackingUp(false);
      setBackupProgress(0);
    }
  };

  // ── LOAD RESTORE FILE ──────────────────────────────────────────────────────
  const handleFileLoad = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith(".json")) {
      toast.error(
        isSwahili
          ? "Tafadhali chagua faili sahihi la akiba la CareTrack (.json)."
          : "Please select a valid CareTrack backup .json file."
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target?.result as string);

        if (!parsed._meta) {
          toast.error(
            isSwahili
              ? "Faili la akiba si sahihi — halina taarifa za utambulisho."
              : "Invalid backup file — missing metadata. Use a CareTrack-generated backup."
          );
          return;
        }

        const { _meta, ...collections } = parsed;
        void _meta;

        const preview: Record<string, number> = {};
        Object.entries(collections).forEach(([col, docs]) => {
          preview[col] = (docs as unknown[]).length;
        });

        setRestorePreview(preview);
        setPendingRestore(
          collections as Record<string, Record<string, unknown>[]>
        );
        toast.info(
          isSwahili
            ? `Faili la akiba limepakiwa — mifumo ${Object.keys(preview).length} ipo tayari kurejeshwa.`
            : `Backup loaded — ${Object.keys(preview).length} collections ready to restore.`
        );
      } catch {
        toast.error(
          isSwahili
            ? "Imeshindwa kusoma faili la akiba. Hakikisha ni faili sahihi la JSON."
            : "Could not parse backup file. Ensure it is valid JSON."
        );
      }
    };
    reader.readAsText(file);

    // Reset the input so the same file can be re-selected
    e.target.value = "";
  };

  // ── CONFIRM RESTORE ────────────────────────────────────────────────────────
  const handleRestore = async () => {
    if (blockDemoAction(isDemo)) return;
    if (!pendingRestore) return;
    setRestoring(true);
    setRestoreProgress(0);

    try {
      const cols = Object.keys(pendingRestore);
      let done = 0;
      let totalRestored = 0;

      for (const col of cols) {
        const records = pendingRestore[col];
        totalRestored += await restoreCollection(col, records);
        done++;
        setRestoreProgress(Math.round((done / cols.length) * 100));
      }

      toast.success(
        `Restore complete — ${totalRestored} records restored across ${cols.length} collections.`
      );
      setRestorePreview(null);
      setPendingRestore(null);
    } catch (err) {
      const e = err as Error;
      toast.error(`Restore failed: ${e.message}`);
    } finally {
      setRestoring(false);
      setRestoreProgress(0);
    }
  };

  // ── WIPE ALL DATA ─────────────────────────────────────────────────────────
  const handleWipe = async () => {
    if (blockDemoAction(isDemo)) return;
    if (wipeConfirm !== "WIPE ALL DATA") return;

    setWiping(true);
    setWipeProgress(0);
    setWipeStatus("Starting wipe...");

    try {
      let done = 0;
      let totalDeleted = 0;

      for (const col of ALL_COLLECTIONS) {
        setWipeStatus(`Wiping ${col}...`);
        totalDeleted += await wipeCollection(col);
        done++;
        setWipeProgress(Math.round((done / ALL_COLLECTIONS.length) * 100));
      }

      setWipeStatus(null);
      setShowWipeInput(false);
      setWipeConfirm("");
      toast.success(
        `All data wiped — ${totalDeleted} documents deleted from ${ALL_COLLECTIONS.length} collections.`,
        { duration: 8000 }
      );
    } catch (err) {
      const e = err as Error;
      toast.error(`Wipe failed: ${e.message}`);
      setWipeStatus(null);
    } finally {
      setWiping(false);
      setWipeProgress(0);
    }
  };

  const REQUIRED_PHRASE = "WIPE ALL DATA";
  const wipeReady = wipeConfirm === REQUIRED_PHRASE && !wiping;

  return (
    <div className="space-y-6 w-full max-w-5xl">
      {/* ── Section header ── */}
      <div className="flex items-center gap-3 p-4 bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-2xl">
        <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center shrink-0">
          <ShieldAlert className="w-5 h-5 text-white" />
        </div>
        <div>
          <h2 className="text-sm font-bold text-red-900">
            {t("danger_zone_title", "Admin Danger Zone")}
          </h2>
          <p className="text-xs text-red-700/80 mt-0.5">
            {t(
              "danger_zone_subtitle",
              "These actions are irreversible. Always download a backup before making destructive changes."
            )}
          </p>
        </div>
        <Badge className="ml-auto bg-red-100 text-red-700 border-red-300 text-[10px] shrink-0">
          {t("danger_zone_manager_only", "Manager Only")}
        </Badge>
      </div>

      {/* ── 1. Download Backup ── */}
      <Card className="border border-blue-200 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <DatabaseBackup className="w-4 h-4 text-blue-600" />
            {t("danger_backup_title", "Download Full Database Backup")}
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {isSwahili
              ? `Inapakua mifumo yote ya Firestore (${ALL_COLLECTIONS.length} kwa jumla) kama faili la JSON lililopangwa. Ihifadhi salama — ina taarifa za watoto, wafanyakazi, na matukio yote.`
              : `Exports all Firestore collections (${ALL_COLLECTIONS.length} total) as a structured JSON file. Store securely — this contains all child, staff, and case records.`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {backingUp && (
            <div className="space-y-1">
              <Progress
                value={backupProgress}
                className="h-2 [&>div]:bg-blue-600"
              />
              <p className="text-xs text-center text-muted-foreground">
                {isSwahili ? `Inapakua… ${backupProgress}%` : `Backing up… ${backupProgress}%`}
              </p>
            </div>
          )}
          <Button
            onClick={handleDownloadBackup}
            disabled={backingUp}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white h-10 text-sm font-semibold gap-2 cursor-pointer shadow-xs"
          >
            {backingUp ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {t("danger_backup_backing_up", "Backing up…")}
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                {t("danger_backup_btn", "Download Backup (.json)")}
              </>
            )}
          </Button>
          <p className="text-[11px] text-center text-muted-foreground">
            {isSwahili ? "Jina la faili litakuwa " : "File will be named "}
            <code className="bg-gray-100 px-1 rounded text-[10px]">
              caretrack_backup_{new Date().toISOString().slice(0, 10)}.json
            </code>
          </p>
        </CardContent>
      </Card>

      {/* ── 2. Restore from Backup ── */}
      <Card className="border border-blue-200 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold text-gray-900 flex items-center gap-2">
            <RotateCcw className="w-4 h-4 text-blue-600" />
            {t("danger_restore_title", "Restore from Backup")}
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            {t(
              "danger_restore_desc",
              "Upload a previously downloaded backup .json file to re-import all records. Existing documents with the same ID will be overwritten."
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* File upload trigger */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleFileLoad}
          />

          <Button
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={restoring}
            className="w-full h-10 text-sm font-semibold gap-2 border-blue-300 text-blue-700 hover:bg-blue-50 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            {pendingRestore
              ? t("danger_restore_btn_replace", "Replace Backup File")
              : t("danger_restore_btn_select", "Select Backup File (.json)")}
          </Button>

          {/* Preview of loaded backup */}
          {restorePreview && (
            <div className="border border-blue-200 rounded-xl overflow-hidden">
              <div className="px-3 py-2 bg-blue-50 border-b border-blue-200 flex items-center justify-between">
                <span className="text-xs font-bold text-blue-800">
                  {t("danger_restore_preview_title", "Backup Preview")}
                </span>
                <Badge className="text-[10px] bg-blue-100 text-blue-700 border-blue-300">
                  {Object.values(restorePreview).reduce((a, v) => a + v, 0)}{" "}
                  {isSwahili ? "jumla ya kumbukumbu" : "total records"}
                </Badge>
              </div>
              <div className="divide-y divide-gray-100 max-h-48 overflow-y-auto">
                {Object.entries(restorePreview).map(([col, count]) => (
                  <div
                    key={col}
                    className="flex items-center justify-between px-3 py-2"
                  >
                    <span className="text-xs font-mono text-gray-700">{col}</span>
                    <Badge
                      variant="outline"
                      className="text-[10px] bg-gray-50 text-gray-600"
                    >
                      {count} {isSwahili ? "hati" : "docs"}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Restore progress */}
          {restoring && (
            <div className="space-y-1">
              <Progress
                value={restoreProgress}
                className="h-2 [&>div]:bg-blue-600"
              />
              <p className="text-xs text-center text-muted-foreground">
                {isSwahili ? `Inarejesha… ${restoreProgress}%` : `Restoring… ${restoreProgress}%`}
              </p>
            </div>
          )}

          {/* Confirm restore */}
          {pendingRestore && !restoring && (
            <Button
              onClick={handleRestore}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white h-10 text-sm font-semibold gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {t("danger_restore_confirm_btn", "Confirm Restore")} (
              {Object.values(restorePreview || {}).reduce((a, v) => a + v, 0)}{" "}
              {isSwahili ? "kumbukumbu" : "records"})
            </Button>
          )}
        </CardContent>
      </Card>

      {/* ── 3. Wipe All Data ── */}
      <Card className="border-2 border-red-300 shadow-md bg-red-50/30">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-bold text-red-900 flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-red-600" />
            {t("danger_wipe_title", "Wipe All System Data")}
          </CardTitle>
          <CardDescription className="text-xs text-red-700">
            <AlertTriangle className="w-3 h-3 inline mr-1" />
            <strong>
              {isSwahili
                ? "Hii inafuta kabisa kila rekodi "
                : "This permanently deletes every record "}
            </strong>
            {t(
              "danger_wipe_desc",
              "in all collections — children, staff, reports, care plans, medical records, and more. User accounts in Firebase Auth are not affected. This action cannot be undone."
            )}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Collections that will be wiped */}
          <div className="p-3 bg-white border border-red-200 rounded-xl">
            <p className="text-[11px] font-bold text-red-800 mb-2">
              {isSwahili
                ? `Mifumo itakayofutwa (${ALL_COLLECTIONS.length}):`
                : `Collections that will be wiped (${ALL_COLLECTIONS.length}):`}
            </p>
            <div className="flex flex-wrap gap-1">
              {ALL_COLLECTIONS.map((c) => (
                <span
                  key={c}
                  className="text-[10px] font-mono bg-red-100 text-red-700 px-1.5 py-0.5 rounded"
                >
                  {c}
                </span>
              ))}
            </div>
          </div>

          {/* Toggle reveal */}
          {!showWipeInput ? (
            <Button
              variant="outline"
              onClick={() => setShowWipeInput(true)}
              className="w-full border-red-300 text-red-700 hover:bg-red-50 h-10 text-sm font-semibold gap-2 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              {t("danger_wipe_btn_show", "I understand — Show Wipe Controls")}
            </Button>
          ) : (
            <div className="space-y-3">
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl">
                <p className="text-xs text-amber-800 font-semibold mb-1 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />{" "}
                  {isSwahili ? "Uthibitisho wa mwisho unahitajika" : "Final confirmation required"}
                </p>
                <p className="text-xs text-amber-700">
                  {isSwahili ? "Andika " : "Type "}
                  <code className="bg-amber-100 px-1 rounded font-mono text-xs font-bold">
                    {REQUIRED_PHRASE}
                  </code>{" "}
                  {isSwahili
                    ? "kwa usahihi ili kufungua kitufe cha kufuta."
                    : "exactly to enable the wipe button."}
                </p>
              </div>

              <Input
                value={wipeConfirm}
                onChange={(e) => setWipeConfirm(e.target.value)}
                placeholder={REQUIRED_PHRASE}
                className="border-red-300 text-red-900 placeholder:text-red-300 font-mono text-sm focus:ring-red-400"
              />

              {wiping && (
                <div className="space-y-1">
                  <Progress
                    value={wipeProgress}
                    className="h-2 [&>div]:bg-red-600"
                  />
                  {wipeStatus && (
                    <p className="text-xs text-center text-muted-foreground">
                      {wipeStatus}
                    </p>
                  )}
                </div>
              )}

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowWipeInput(false);
                    setWipeConfirm("");
                  }}
                  disabled={wiping}
                  className="flex-1 text-xs gap-1 cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" />
                  {t("danger_wipe_btn_cancel", "Cancel")}
                </Button>

                <Button
                  onClick={handleWipe}
                  disabled={!wipeReady}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white text-xs font-bold gap-2 h-10 disabled:opacity-40 cursor-pointer"
                >
                  {wiping ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      {isSwahili ? `Inafuta… ${wipeProgress}%` : `Wiping… ${wipeProgress}%`}
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" />
                      {t("danger_wipe_btn_execute", "Wipe All Data")}
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ── 4. Account Management & Reports Links ── */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-semibold text-gray-800 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-blue-600" />
            {isSwahili ? "Vitendo Vinavyohusiana" : "Related Admin Actions"}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Link href={ROUTES.ACCOUNTS}>
            <Button
              variant="outline"
              size="sm"
              className="border-red-200 text-red-700 hover:bg-red-50 text-xs cursor-pointer"
            >
              {isSwahili ? "Simamia Akaunti za Watumiaji" : "Manage User Accounts"}
            </Button>
          </Link>
          <Link href={ROUTES.REPORTS}>
            <Button
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs cursor-pointer"
            >
              {isSwahili ? "Tazama Ripoti Rasmi" : "View Reports"}
            </Button>
          </Link>
          <Link href="/dashboard/export">
            <Button
              variant="outline"
              size="sm"
              className="text-xs gap-1 border-blue-200 text-blue-700 hover:bg-blue-50 cursor-pointer"
            >
              <Download className="w-3 h-3" />
              {t("export_title", "Data Backup & Export")}
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
