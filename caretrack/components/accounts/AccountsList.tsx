"use client";

import { useState, useMemo } from "react";
import { Search, X, Filter, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import AccountCard from "./AccountCard";
import EmptyState from "@/components/shared/EmptyState";
import { UserProfile } from "@/types";
import { useLanguage } from "@/context/LanguageContext";

interface AccountsListProps {
  accounts: UserProfile[];
  onStatusChanged: (uid: string, isActive: boolean) => void;
}

export default function AccountsList({
  accounts,
  onStatusChanged,
}: AccountsListProps) {
  const { t, isSwahili } = useLanguage();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const hasActiveFilters =
    search || roleFilter !== "all" || statusFilter !== "all";

  // ── Client-side filtering ──────────────────────────────────
  const filteredAccounts = useMemo(() => {
    return accounts.filter((account) => {
      const searchTerm = search.toLowerCase();
      const matchesSearch =
        !search ||
        (account.name || "").toLowerCase().includes(searchTerm) ||
        (account.email || "").toLowerCase().includes(searchTerm);

      const matchesRole =
        roleFilter === "all" || account.role === roleFilter;

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && account.isActive) ||
        (statusFilter === "inactive" && !account.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [accounts, search, roleFilter, statusFilter]);

  const handleReset = () => {
    setSearch("");
    setRoleFilter("all");
    setStatusFilter("all");
  };

  return (
    <div className="space-y-4">
      {/* Filter controls */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder={t("accounts_search_placeholder", "Search by name or email...")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-10"
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Role filter */}
        <Select
          value={roleFilter}
          onValueChange={setRoleFilter}
        >
          <SelectTrigger className="w-full sm:w-40 h-10">
            <SelectValue placeholder={t("accounts_filter_role_all", "All Roles")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("accounts_filter_role_all", "All Roles")}</SelectItem>
            <SelectItem value="manager">{isSwahili ? "Meneja" : "Manager"}</SelectItem>
            <SelectItem value="assistant">{isSwahili ? "Msaidizi" : "Assistant"}</SelectItem>
          </SelectContent>
        </Select>

        {/* Status filter */}
        <Select
          value={statusFilter}
          onValueChange={setStatusFilter}
        >
          <SelectTrigger className="w-full sm:w-40 h-10">
            <SelectValue placeholder={t("accounts_filter_status_all", "All Status")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t("accounts_filter_status_all", "All Status")}</SelectItem>
            <SelectItem value="active">{isSwahili ? "Hai" : "Active"}</SelectItem>
            <SelectItem value="inactive">{isSwahili ? "Imesitishwa" : "Inactive"}</SelectItem>
          </SelectContent>
        </Select>

        {/* Reset */}
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="h-10 px-3 text-gray-500 hover:text-gray-700 shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 mr-1" />
            {isSwahili ? "Weka Upya" : "Reset"}
          </Button>
        )}
      </div>

      {/* Results count */}
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Filter className="w-3 h-3" />
        <span>
          {isSwahili ? "Inaonyesha" : "Showing"}{" "}
          <span className="font-medium text-gray-700">
            {filteredAccounts.length}
          </span>{" "}
          {isSwahili ? "kati ya" : "of"}{" "}
          <span className="font-medium text-gray-700">
            {accounts.length}
          </span>{" "}
          {t("accounts_showing_count", "accounts")}
        </span>
      </div>

      {/* Accounts list */}
      {filteredAccounts.length === 0 ? (
        <EmptyState
          icon={ShieldCheck}
          title={
            hasActiveFilters
              ? (isSwahili ? "Hakuna akaunti zinazolingana na vichujio" : "No accounts match your filters")
              : t("accounts_empty_title", "No accounts found")
          }
          description={
            hasActiveFilters
              ? (isSwahili ? "Jaribu kubadilisha maneno ya utafutaji au vichujio." : "Try adjusting your search or filters.")
              : t("accounts_empty_desc", "Create the first account using the button above.")
          }
          className="py-16"
        />
      ) : (
        <div className="space-y-3">
          {filteredAccounts.map((account, index) => (
            <AccountCard
              key={account.uid || `account-${index}`}
              account={account}
              onStatusChanged={onStatusChanged}
            />
          ))}
        </div>
      )}
    </div>
  );
}
