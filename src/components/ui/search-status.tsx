import { Loader2 } from "lucide-react";

/**
 * What a search box shows while it has no results: loading, failed or empty.
 * Nothing at all while waiting reads as a broken search.
 */
export default function SearchStatus({
  isFetching,
  isError,
  isEmpty,
  emptyText,
}: {
  isFetching: boolean;
  isError: boolean;
  isEmpty: boolean;
  emptyText: string;
}) {
  if (isFetching) {
    return (
      <p role="status" className="flex items-center gap-2 py-2 text-sm text-[#565656]">
        <Loader2 className="h-4 w-4 animate-spin text-[#083F92]" />
        Searching...
      </p>
    );
  }
  if (isError) return <p role="alert" className="py-2 text-sm text-red-600">Could not search. Check your connection and try again.</p>;
  return isEmpty ? <p className="py-2 text-sm text-[#565656]">{emptyText}</p> : null;
}
