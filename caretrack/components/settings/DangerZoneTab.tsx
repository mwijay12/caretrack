"use client";

import Link from "next/link";
import { ShieldAlert, FileSpreadsheet } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants";

export default function DangerZoneTab() {
  return (
    <div className="space-y-6 max-w-2xl">
      {/* Account Closure Info */}
      <Card className="border border-red-200 shadow-sm bg-red-50/40">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-bold text-red-900 flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-600" />
            Account & Data Governance
          </CardTitle>
          <CardDescription className="text-xs text-red-700">
            Important information regarding system access and data retention policies.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-3 bg-white border border-red-200 rounded-lg text-xs text-gray-700 space-y-2">
            <p className="font-semibold text-gray-900">
              Data Retention & Protection:
            </p>
            <ul className="list-disc list-inside space-y-1 text-gray-600">
              <li>Children and staff profiles are archived securely in Firestore.</li>
              <li>Generated reports and templates are retained in Firebase Storage.</li>
              <li>Only system managers can create, deactivate, or modify user accounts.</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-2 border-t border-red-200/60">
            <div>
              <p className="text-xs font-semibold text-gray-900">
                Need to Deactivate an Account?
              </p>
              <p className="text-xs text-muted-foreground">
                Manage user access, assistant roles, and account status in Account Management.
              </p>
            </div>
            <Link href={ROUTES.ACCOUNTS}>
              <Button
                variant="outline"
                size="sm"
                className="border-red-300 text-red-700 hover:bg-red-50 text-xs shrink-0"
              >
                Go to Accounts
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Data Export Reminder */}
      <Card className="border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-semibold text-gray-800 flex items-center gap-2">
            <FileSpreadsheet className="w-4 h-4 text-brand-500" />
            Export System Reports
          </CardTitle>
          <CardDescription className="text-xs text-muted-foreground">
            Before making administrative changes, ensure all monthly reports are generated and downloaded.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs text-gray-700">
              Generate DOCX or PDF summaries of children stats, staff rosters, and center activities.
            </p>
          </div>
          <Link href={ROUTES.REPORTS}>
            <Button size="sm" className="bg-brand-600 hover:bg-brand-700 text-white text-xs shrink-0">
              View Reports
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
