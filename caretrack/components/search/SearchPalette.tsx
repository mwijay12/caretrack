"use client";

import { useEffect, useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Loader2, ArrowRight } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import SearchResultGroup from "./SearchResultGroup";
import RecentSearches from "./RecentSearches";
import SearchEmptyState from "./SearchEmptyState";
import { useGlobalSearch } from "@/hooks/useGlobalSearch";
import { getRecentSearches } from "@/lib/search/searchHelpers";
import { ROUTES } from "@/constants";

export default function SearchPalette() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  const {
    query,
    setQuery,
    results,
    loading,
    error,
    isOpen,
    setIsOpen,
    clearSearch,
    handleSelect,
  } = useGlobalSearch({ paletteMode: true });

  useEffect(() => {
    if (isOpen) {
      setRecentSearches(getRecentSearches());
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const viewAllResults = useCallback(() => {
    if (query.trim()) {
      router.push(`${ROUTES.SEARCH}?q=${encodeURIComponent(query)}`);
      setIsOpen(false);
      clearSearch();
    }
  }, [query, router, setIsOpen, clearSearch]);

  const hasResults = results.total > 0;
  const showEmpty = query.trim().length > 0 && !loading && !hasResults;
  const showRecent = !query.trim() && recentSearches.length > 0;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="p-0 gap-0 max-w-xl overflow-hidden rounded-2xl border border-gray-200 shadow-2xl">
        <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
          {loading ? (
            <Loader2 className="w-4 h-4 text-muted-foreground animate-spin shrink-0" />
          ) : (
            <Search className="w-4 h-4 text-muted-foreground shrink-0" />
          )}

          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search children, staff, reports..."
            className="flex-1 text-sm bg-transparent outline-none text-gray-900 placeholder:text-gray-400"
            autoComplete="off"
            spellCheck={false}
          />

          {query && (
            <button
              onClick={clearSearch}
              className="p-1 rounded hover:bg-gray-100 transition-colors shrink-0"
            >
              <X className="w-3.5 h-3.5 text-gray-400" />
            </button>
          )}

          <kbd className="hidden sm:flex items-center gap-1 px-1.5 py-0.5 rounded border border-gray-200 bg-gray-50 text-[10px] text-gray-400 font-mono shrink-0">
            ESC
          </kbd>
        </div>

        <div className="max-h-[420px] overflow-y-auto">
          {showRecent && (
            <>
              <RecentSearches
                searches={recentSearches}
                onSelect={(q) => {
                  setQuery(q);
                  inputRef.current?.focus();
                }}
                onClear={() => setRecentSearches([])}
              />
              <Separator className="my-1" />
            </>
          )}

          {!query.trim() && !showRecent && (
            <div className="flex flex-col items-center justify-center py-10 text-center px-4">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center mb-3">
                <Search className="w-5 h-5 text-gray-400" />
              </div>
              <p className="text-sm text-muted-foreground">
                Start typing to search across children, staff, and reports
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Tip: Use{" "}
                <kbd className="px-1 py-0.5 rounded border border-gray-200 bg-gray-50 font-mono text-[10px]">
                  Cmd+K
                </kbd>{" "}
                to open search anytime
              </p>
            </div>
          )}

          {error && (
            <div className="px-4 py-3">
              <p className="text-xs text-red-600 text-center">{error}</p>
            </div>
          )}

          {showEmpty && <SearchEmptyState query={query} />}

          {hasResults && (
            <div className="py-1">
              <SearchResultGroup
                label="Children"
                type="child"
                results={results.children}
                query={query}
                onSelect={handleSelect}
                onViewAll={viewAllResults}
              />

              {results.children.length > 0 && results.staff.length > 0 && (
                <Separator className="my-1 mx-3" />
              )}

              <SearchResultGroup
                label="Staff"
                type="staff"
                results={results.staff}
                query={query}
                onSelect={handleSelect}
                onViewAll={viewAllResults}
              />

              {(results.children.length > 0 || results.staff.length > 0) &&
                results.reports.length > 0 && (
                  <Separator className="my-1 mx-3" />
                )}

              <SearchResultGroup
                label="Reports"
                type="report"
                results={results.reports}
                query={query}
                onSelect={handleSelect}
                onViewAll={viewAllResults}
              />
            </div>
          )}
        </div>

        {hasResults && query.trim() && (
          <div className="border-t border-gray-100 px-4 py-2.5 flex items-center justify-between bg-gray-50/80">
            <span className="text-xs text-muted-foreground">
              {results.total} result{results.total === 1 ? "" : "s"} found
            </span>
            <button
              onClick={viewAllResults}
              className="text-xs text-brand-600 hover:text-brand-700 font-semibold flex items-center gap-1 hover:underline"
            >
              View all results
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
