"use client";

import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";

export interface InfiniteScrollFooterProps {
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  /** The last request for more failed; waits for a tap instead of retrying. */
  isFetchNextPageError: boolean;
  fetchNextPage: () => unknown;
  /** Rows currently on screen; used to say how many there are at the end. */
  itemCount: number;
  /** Singular noun for the end-of-list line, e.g. "player". */
  label?: string;
  className?: string;
}

/**
 * The nearest ancestor that is actually scrolling, or null for the page itself.
 * An element that merely allows it (overflow-x-hidden implies overflow-y auto)
 * grows with its content and would make the trigger look permanently visible.
 */
function findScrollParent(node: HTMLElement): HTMLElement | null {
  let current = node.parentElement;

  while (current && current !== document.body && current !== document.documentElement) {
    const { overflowY } = getComputedStyle(current);
    if (
      (overflowY === "auto" || overflowY === "scroll") &&
      current.scrollHeight > current.clientHeight
    ) {
      return current;
    }
    current = current.parentElement;
  }

  return null;
}

/**
 * The bottom of an infinitely scrolling list. The next batch is asked for 600px
 * before the reader reaches the end, so scrolling feels continuous.
 */
export function InfiniteScrollFooter({
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  fetchNextPage,
  itemCount,
  label = "item",
  className = "",
}: InfiniteScrollFooterProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  // Re-attached after every batch. An observer only reports when visibility
  // changes, so if a batch leaves the sentinel on screen nothing would ask for
  // the next one.
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasNextPage || isFetchingNextPage || isFetchNextPageError) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) fetchNextPage();
      },
      { root: findScrollParent(node), rootMargin: "0px 0px 600px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, isFetchNextPageError, fetchNextPage, itemCount]);

  return (
    <div
      className={`flex w-full flex-col items-center justify-center py-5 text-xs text-[#727272] ${className}`}
    >
      {/* The trigger line itself; takes no space. */}
      <div ref={sentinelRef} aria-hidden="true" className="h-px w-full" />

      {isFetchingNextPage ? (
        <span className="flex items-center gap-2" role="status">
          <Loader2 className="h-4 w-4 animate-spin text-[#083F92]" />
          Loading more...
        </span>
      ) : isFetchNextPageError ? (
        <button
          type="button"
          onClick={() => fetchNextPage()}
          className="min-h-11 cursor-pointer rounded-full bg-[#083F92] px-5 text-sm font-semibold text-white"
        >
          Could not load more. Try again
        </button>
      ) : !hasNextPage && itemCount > 0 ? (
        <span>
          Showing all {itemCount.toLocaleString("en-US")} {label}
          {itemCount === 1 ? "" : "s"}
        </span>
      ) : null}
    </div>
  );
}
