"use client";

import { Search } from "lucide-react";
import { useGlobalSearch } from "@/hooks/useGlobalSearch";
import { useLanguage } from "@/context/LanguageContext";

export default function SearchInput() {
  const { setIsOpen } = useGlobalSearch();
  const { t } = useLanguage();

  return (
    <button
      type="button"
      onClick={() => setIsOpen(true)}
      className="flex items-center gap-2.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300 text-muted-foreground transition-all duration-150 text-xs w-48 lg:w-64 cursor-pointer select-none"
    >
      <Search className="w-3.5 h-3.5 text-gray-400 shrink-0" />
      <span className="truncate flex-1 text-left">{t("search_input_placeholder")}</span>
      <kbd className="hidden sm:inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded border border-gray-200 bg-white text-[10px] text-gray-400 font-mono">
        <span className="text-[9px]">⌘</span>K
      </kbd>
    </button>
  );
}
