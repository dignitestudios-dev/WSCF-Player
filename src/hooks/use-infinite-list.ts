import { useInfiniteQuery } from "@tanstack/react-query";

/** Every list loads this many rows at a time. */
export const LIST_BATCH_SIZE = 20;

interface PaginationInfo {
  totalPages?: number;
}

// Most endpoints return `pagination` at the top level; the users list nests it
// under `data`.
const readPagination = (page: unknown): PaginationInfo | undefined => {
  const envelope = page as {
    pagination?: PaginationInfo;
    data?: { pagination?: PaginationInfo };
  };
  return envelope?.pagination ?? envelope?.data?.pagination;
};

/**
 * A list that grows as it is scrolled, one batch at a time. The API still
 * answers `page` and `limit`; this asks for the next page as the reader nears
 * the bottom, until the server says there are no more.
 *
 * Rows are `data.pages.flatMap(...)`; the total is on the first page's
 * pagination block. Pair it with <InfiniteScrollFooter />.
 */
export function useInfiniteList<TPage>({
  queryKey,
  fetchPage,
  enabled = true,
}: {
  /** Must include every parameter that changes the result (search, filters). */
  queryKey: readonly unknown[];
  fetchPage: (page: number) => Promise<TPage>;
  enabled?: boolean;
}) {
  return useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: 1,
    getNextPageParam: (lastPage, _allPages, lastPageParam) => {
      const totalPages = readPagination(lastPage)?.totalPages ?? 1;
      return lastPageParam < totalPages ? lastPageParam + 1 : undefined;
    },
    enabled,
  });
}
