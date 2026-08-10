import { useState, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, X } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageHeader from "@/components/shared/PageHeader";
import FullSearchResultCard from "./FullSearchResultCard";
import SearchEmptyState from "./SearchEmptyState";
import { useGlobalSearch } from "@/hooks/useGlobalSearch";
import { SearchResult } from "@/lib/search/searchHelpers";
import { SEARCH_CONFIG, ROUTES } from "@/constants";

export default function FullSearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialQuery = searchParams.get("q") || "";

  const { query, setQuery, results, loading, clearSearch } = useGlobalSearch();
  const [activeTab, setActiveTab] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);

  const currentSearchQuery = query || initialQuery;

  const allResultsList = useMemo<SearchResult[]>(() => {
    return [...results.children, ...results.staff, ...results.reports];
  }, [results]);

  const filteredResults = useMemo<SearchResult[]>(() => {
    if (activeTab === "children") return results.children;
    if (activeTab === "staff") return results.staff;
    if (activeTab === "reports") return results.reports;
    return allResultsList;
  }, [activeTab, results, allResultsList]);

  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * SEARCH_CONFIG.RESULTS_PER_PAGE;
    return filteredResults.slice(start, start + SEARCH_CONFIG.RESULTS_PER_PAGE);
  }, [filteredResults, currentPage]);

  return (
    <div className="space-y-6 pb-12">
      <PageHeader
        title="Global Search"
        description="Search across all children profiles, staff records, and generated reports."
        icon={Search}
      />

      {/* Input bar */}
      <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-200 shadow-sm max-w-2xl">
        <Search className="w-5 h-5 text-gray-400 shrink-0 ml-1" />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCurrentPage(1);
            router.replace(
              `${ROUTES.SEARCH}?q=${encodeURIComponent(e.target.value)}`
            );
          }}
          placeholder="Search name, role, report title..."
          className="flex-1 text-sm bg-transparent outline-none text-gray-900 placeholder:text-gray-400"
        />
        {query && (
          <button
            onClick={() => {
              clearSearch();
              router.replace(ROUTES.SEARCH);
            }}
            className="p-1 rounded hover:bg-gray-100 text-gray-400"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Results Tabs */}
      <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); setCurrentPage(1); }}>
        <TabsList className="bg-gray-100 p-1 rounded-xl h-auto flex flex-wrap gap-1 w-fit">
          <TabsTrigger value="all" className="px-4 py-2 text-xs font-semibold rounded-lg">
            All Results ({allResultsList.length})
          </TabsTrigger>
          <TabsTrigger value="children" className="px-4 py-2 text-xs font-semibold rounded-lg">
            Children ({results.children.length})
          </TabsTrigger>
          <TabsTrigger value="staff" className="px-4 py-2 text-xs font-semibold rounded-lg">
            Staff ({results.staff.length})
          </TabsTrigger>
          <TabsTrigger value="reports" className="px-4 py-2 text-xs font-semibold rounded-lg">
            Reports ({results.reports.length})
          </TabsTrigger>
        </TabsList>

        <div className="mt-6 space-y-4 max-w-3xl">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : paginatedResults.length === 0 ? (
            <SearchEmptyState query={currentSearchQuery} />
          ) : (
            paginatedResults.map((res) => (
              <FullSearchResultCard
                key={`${res.type}-${res.id}`}
                result={res}
                query={currentSearchQuery}
              />
            ))
          )}
        </div>
      </Tabs>
    </div>
  );
}
