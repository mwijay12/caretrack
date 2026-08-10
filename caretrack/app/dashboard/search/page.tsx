"use client";

import { Suspense } from "react";
import FullSearchPage from "@/components/search/FullSearchPage";

export default function SearchRoute() {
  return (
    <Suspense fallback={<div className="h-64 bg-gray-100 rounded-xl animate-pulse" />}>
      <FullSearchPage />
    </Suspense>
  );
}
