"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, ArrowRight, Calendar } from "lucide-react";
import { Child } from "@/types";
import { formatDate, getInitials } from "@/lib/utils";
import { ROUTES } from "@/constants";
import EmptyState from "@/components/shared/EmptyState";

interface RecentAdmissionsProps {
  admissions: Child[];
  loading: boolean;
}

function AdmissionSkeleton() {
  return (
    <div className="flex items-center gap-3 py-3">
      <Skeleton className="w-9 h-9 rounded-full shrink-0" />
      <div className="flex-1 space-y-1.5">
        <Skeleton className="h-4 w-32" />
        <Skeleton className="h-3 w-24" />
      </div>
      <Skeleton className="h-5 w-14 rounded-full" />
    </div>
  );
}

export default function RecentAdmissions({
  admissions,
  loading,
}: RecentAdmissionsProps) {
  const router = useRouter();

  return (
    <Card className="border shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-500" />
            Recent Admissions
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            className="text-brand-600 hover:text-brand-700 text-xs h-7 px-2"
            onClick={() => router.push(ROUTES.CHILDREN)}
          >
            View all
            <ArrowRight className="w-3 h-3 ml-1" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        {loading ? (
          <div className="divide-y">
            {Array.from({ length: 4 }).map((_, i) => (
              <AdmissionSkeleton key={i} />
            ))}
          </div>
        ) : admissions.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No children yet"
            description="Children admitted to the center will appear here."
            className="py-8"
          />
        ) : (
          <div className="divide-y">
            {admissions.map((child) => (
              <div
                key={child.id}
                className="flex items-center gap-3 py-3 cursor-pointer hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors"
                onClick={() =>
                  router.push(`${ROUTES.CHILDREN}/${child.id}`)
                }
              >
                {/* Avatar */}
                <Avatar className="w-9 h-9 shrink-0">
                  <AvatarImage src={child.photoURL || ""} alt={child.name} />
                  <AvatarFallback className="bg-brand-100 text-brand-700 text-xs font-semibold">
                    {getInitials(child.name)}
                  </AvatarFallback>
                </Avatar>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {child.name}
                  </p>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    <span>{formatDate(child.admissionDate)}</span>
                  </div>
                </div>

                {/* Status badge */}
                <Badge
                  variant="outline"
                  className={
                    child.status === "active"
                      ? "border-emerald-200 text-emerald-700 bg-emerald-50 text-[10px]"
                      : "border-gray-200 text-gray-500 bg-gray-50 text-[10px]"
                  }
                >
                  {child.status === "active" ? "Active" : "Discharged"}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
