"use client";

import { useEffect, useState, useCallback } from "react";
import {
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  Users,
  UserCheck,
  UserX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import PageHeader from "@/components/shared/PageHeader";
import AccountsList from "@/components/accounts/AccountsList";
import AccountsSkeleton from "@/components/accounts/AccountsSkeleton";
import CreateAccountDialog from "@/components/accounts/CreateAccountDialog";
import ManagerGuard from "@/components/auth/ManagerGuard";
import { getAllUsers } from "@/lib/firebase/firestore";
import { UserProfile } from "@/types";
import { useLanguage } from "@/context/LanguageContext";

// ─── Summary stat card ─────────────────────────────────────────────────────────

function AccountStatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
}) {
  return (
    <Card className="border shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${color}`}
          >
            <Icon className="w-4 h-4" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {value}
            </p>
            <p className="text-xs text-muted-foreground">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Page Content Component ───────────────────────────────────────────────────

function AccountsPageContent() {
  const { t, isSwahili } = useLanguage();
  const [accounts, setAccounts] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getAllUsers();
      setAccounts(data);
    } catch (err) {
      const errorObj = err as Error;
      setError(errorObj.message || (isSwahili ? "Imeshindwa kupakia akaunti." : "Failed to load accounts."));
    } finally {
      setLoading(false);
    }
  }, [isSwahili]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  // ── Handle new account created ─────────────────────────────
  const handleAccountCreated = (newUser: UserProfile) => {
    setAccounts((prev) => [newUser, ...prev]);
  };

  // ── Handle status change ───────────────────────────────────
  const handleStatusChanged = (uid: string, isActive: boolean) => {
    setAccounts((prev) =>
      prev.map((acc) =>
        acc.uid === uid ? { ...acc, isActive } : acc
      )
    );
  };

  // ── Computed stats ─────────────────────────────────────────
  const totalAccounts = accounts.length;
  const activeAccounts = accounts.filter((a) => a.isActive).length;
  const inactiveAccounts = accounts.filter((a) => !a.isActive).length;

  return (
    <div className="space-y-6">
      {/* Page header */}
      <PageHeader
        title={t("accounts_title", "Account Management")}
        description={t("accounts_subtitle", "Manage system user accounts and access levels")}
        icon={ShieldCheck}
        action={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchAccounts}
              disabled={loading}
              className="cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 mr-2 ${
                  loading ? "animate-spin" : ""
                }`}
              />
              {t("accounts_btn_refresh", "Refresh")}
            </Button>
            <CreateAccountDialog
              onAccountCreated={handleAccountCreated}
            />
          </div>
        }
      />

      {/* Stats row */}
      {!loading && !error && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <AccountStatCard
            label={t("accounts_kpi_total", "Total Accounts")}
            value={totalAccounts}
            icon={Users}
            color="bg-blue-100 text-blue-700"
          />
          <AccountStatCard
            label={t("accounts_kpi_active", "Active Accounts")}
            value={activeAccounts}
            icon={UserCheck}
            color="bg-emerald-100 text-emerald-600"
          />
          <AccountStatCard
            label={t("accounts_kpi_inactive", "Inactive Accounts")}
            value={inactiveAccounts}
            icon={UserX}
            color="bg-gray-100 text-gray-500"
          />
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-red-800">
              {isSwahili ? "Imeshindwa kupakia akaunti za watumiaji" : "Failed to load accounts"}
            </p>
            <p className="text-sm text-red-600 mt-0.5">{error}</p>
            <Button
              variant="link"
              size="sm"
              className="text-red-700 p-0 h-auto mt-1 cursor-pointer"
              onClick={fetchAccounts}
            >
              {isSwahili ? "Jaribu tena" : "Try again"}
            </Button>
          </div>
        </div>
      )}

      {/* Loading state */}
      {loading && <AccountsSkeleton />}

      {/* Accounts list */}
      {!loading && !error && (
        <>
          {/* Security notice */}
          <div className="flex items-start gap-2.5 p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-800 leading-relaxed">
              <strong>{isSwahili ? "Tahadhari ya Usalama:" : "Security notice:"}</strong> {t("accounts_security_notice", "Only grant Manager access to trusted senior staff. Managers have full control over all system data including the ability to delete records.")}
            </p>
          </div>

          <AccountsList
            accounts={accounts}
            onStatusChanged={handleStatusChanged}
          />
        </>
      )}
    </div>
  );
}

// ─── Export with ManagerGuard ──────────────────────────────────────────────────

export default function AccountsPage() {
  return (
    <ManagerGuard>
      <AccountsPageContent />
    </ManagerGuard>
  );
}
