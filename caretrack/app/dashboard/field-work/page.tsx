"use client";

import FieldWorkDesk from "@/components/field-work/FieldWorkDesk";

export default function FieldWorkPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Field Work & Offline Home Visits Desk
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Conduct community assessments, family tracing, and sync reports seamlessly with or without internet connection.
          </p>
        </div>
      </div>

      <FieldWorkDesk />
    </div>
  );
}
