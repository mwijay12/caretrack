import { SearchX } from "lucide-react";

interface SearchEmptyStateProps {
  query: string;
}

export default function SearchEmptyState({ query }: SearchEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
      <div className="w-12 h-12 rounded-full bg-gray-100 border-2 border-gray-200 flex items-center justify-center mb-3">
        <SearchX className="w-6 h-6 text-gray-400" />
      </div>
      <p className="text-sm font-semibold text-gray-700">
        No results for &quot;{query}&quot;
      </p>
      <p className="text-xs text-muted-foreground mt-1 max-w-xs">
        Try a different name, role, or keyword. Search covers children, staff, and reports.
      </p>
    </div>
  );
}
