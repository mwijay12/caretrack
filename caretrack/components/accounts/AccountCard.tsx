"use client";

import { useState } from "react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Shield,
  ShieldCheck,
  UserX,
  UserCheck,
  Calendar,
  Mail,
  Phone,
  Crown,
} from "lucide-react";
import { UserProfile } from "@/types";
import { getInitials, formatDate, cn } from "@/lib/utils";
import { useAuthContext } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { isSuperAdminEmail } from "@/lib/auth/roles";
import DeactivateAccountDialog from "./DeactivateAccountDialog";

interface AccountCardProps {
  account: UserProfile;
  onStatusChanged: (uid: string, isActive: boolean) => void;
}

export default function AccountCard({
  account,
  onStatusChanged,
}: AccountCardProps) {
  const { user: currentUser } = useAuthContext();
  const { t, isSwahili, language } = useLanguage();
  const [dialogOpen, setDialogOpen] = useState(false);

  const isCurrentUser = currentUser?.uid === account.uid;
  const isManager = account.role === "manager";
  const isSuperAdmin = isSuperAdminEmail(account.email);

  const roleLabel = isSuperAdmin
    ? isSwahili
      ? "Super Admin"
      : "Super Admin"
    : isManager
      ? isSwahili
        ? "Meneja"
        : "Manager"
      : account.role === "social_worker"
        ? isSwahili
          ? "Ustawi wa Jamii"
          : "Social Worker"
        : account.role === "viewer"
          ? isSwahili
            ? "Mtazamaji"
            : "Viewer"
          : isSwahili
            ? "Msaidizi"
            : "Assistant";

  return (
    <>
      <Card
        className={cn(
          "border shadow-sm transition-all duration-200",
          !account.isActive && "opacity-70 bg-gray-50"
        )}
      >
        <CardContent className="p-5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
            {/* Avatar + name + email */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
              {/* Avatar */}
              <div className="relative shrink-0">
                <Avatar className="w-10 h-10">
                  <AvatarFallback
                    className={cn(
                      "text-sm font-bold",
                      isSuperAdmin
                        ? "bg-amber-100 text-amber-700"
                        : isManager
                          ? "bg-blue-100 text-blue-700"
                          : "bg-gray-100 text-gray-600"
                    )}
                  >
                    {getInitials(account.name || "User")}
                  </AvatarFallback>
                </Avatar>
                {/* Active indicator dot */}
                <span
                  className={cn(
                    "absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-white",
                    account.isActive
                      ? "bg-emerald-500"
                      : "bg-gray-400"
                  )}
                />
              </div>

              {/* Name + meta */}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-gray-900 truncate">
                    {account.name}
                  </p>

                  {/* You badge */}
                  {isCurrentUser && (
                    <Badge
                      variant="outline"
                      className="text-[10px] px-1.5 py-0 border-blue-300 text-blue-600 bg-blue-50 font-bold"
                    >
                      {t("accounts_badge_you", "You")}
                    </Badge>
                  )}

                  {/* Role badge */}
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] px-1.5 py-0 font-medium",
                      isSuperAdmin
                        ? "bg-amber-50 text-amber-700 border-amber-300"
                        : isManager
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : "bg-gray-50 text-gray-600 border-gray-200"
                    )}
                  >
                    {isSuperAdmin || isManager ? (
                      <Crown className="w-2.5 h-2.5 mr-1 inline" />
                    ) : (
                      <Shield className="w-2.5 h-2.5 mr-1 inline" />
                    )}
                    {roleLabel}
                  </Badge>

                  {/* Active status badge */}
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px] px-1.5 py-0",
                      account.isActive
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold"
                        : "bg-gray-100 text-gray-500 border-gray-200"
                    )}
                  >
                    {account.isActive
                      ? (isSwahili ? "Hai" : "Active")
                      : (isSwahili ? "Imesitishwa" : "Inactive")}
                  </Badge>
                </div>

                {/* Email + phone + date */}
                <div className="flex flex-wrap items-center gap-3 mt-1">
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Mail className="w-3 h-3 shrink-0" />
                    <span className="truncate max-w-[180px]">
                      {account.email}
                    </span>
                  </div>
                  {account.phone && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Phone className="w-3 h-3 shrink-0" />
                      <span>{account.phone}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3 shrink-0" />
                    <span>
                      {t("accounts_joined_prefix", "Joined")}{" "}
                      {formatDate(account.createdAt, language)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
              {/* Deactivate / Reactivate button */}
              {isSuperAdmin ? (
                <Button
                  variant="outline"
                  size="sm"
                  disabled
                  className="text-xs text-amber-700 bg-amber-50 border-amber-200 cursor-not-allowed"
                  title={
                    isSwahili
                      ? "Super admin hulindwa na hawezi kusitishwa"
                      : "Protected super admin — cannot be deactivated"
                  }
                >
                  <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                  {isSwahili ? "Amelindwa" : "Protected"}
                </Button>
              ) : isCurrentUser ? (
                <Button
                  variant="outline"
                  size="sm"
                  disabled
                  className="text-xs text-gray-400 border-gray-200 cursor-not-allowed"
                  title={isSwahili ? "Huwezi kusitisha akaunti yako mwenyewe" : "You cannot deactivate your own account"}
                >
                  <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
                  {isSwahili ? "Akaunti Yako" : "Your Account"}
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setDialogOpen(true)}
                  className={cn(
                    "text-xs cursor-pointer",
                    account.isActive
                      ? "border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                      : "border-emerald-200 text-emerald-600 hover:bg-emerald-50 hover:border-emerald-300"
                  )}
                >
                  {account.isActive ? (
                    <>
                      <UserX className="w-3.5 h-3.5 mr-1.5" />
                      {isSwahili ? "Sitisha Akaunti" : "Deactivate"}
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-3.5 h-3.5 mr-1.5" />
                      {isSwahili ? "Wezesha Akaunti" : "Reactivate"}
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Deactivate/Reactivate Dialog */}
      <DeactivateAccountDialog
        user={account}
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onStatusChanged={onStatusChanged}
      />
    </>
  );
}
