"use client";

import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { InfiniteScrollFooter } from "@/components/ui/infinite-scroll-footer";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
} from "@/components/ui/responsive-dialog";
import { parseCalendarDate } from "@/lib/calendar-date";
import { useInfiniteTournamentsQuery } from "@/features/tournaments/api/tournaments.queries";

const formatDate = (value: string) =>
  parseCalendarDate(value)?.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }) ?? "-";

/**
 * Every tournament, whatever its status, to pick one from. Used on the page
 * before anything is chosen and inside the dropdown's dialog afterwards.
 */
export function TournamentPickerList({
  selectedId,
  onSelect,
}: {
  selectedId?: string | null;
  onSelect: (tournamentId: string) => void;
}) {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(handler);
  }, [search]);

  const {
    data,
    isPending,
    isLoadingError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteTournamentsQuery({
    search: debouncedSearch,
    // A signed-in player's own registrations are otherwise left out.
    includeRegistered: true,
  });

  const tournaments = data?.pages.flatMap((page) => page.data.tournaments) ?? [];

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="relative h-12 w-full shrink-0">
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by tournament name"
          aria-label="Search by tournament name"
          className="h-12 w-full rounded-[24px] border border-[#DADADA] bg-white pl-6 pr-14 text-sm font-light text-[#181818] outline-none placeholder:text-[#ADADAD]"
        />
        {search ? (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => setSearch("")}
            className="absolute right-4 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-[#ADADAD] transition-colors hover:bg-[#F2F2F2] hover:text-[#151515]"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
              <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        ) : null}
      </div>

      {isPending ? (
        <div className="flex flex-col gap-3">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-[68px] w-full rounded-[12px]" />
          ))}
        </div>
      ) : isLoadingError ? (
        <div role="alert" className="py-8 text-center">
          <p className="text-sm text-[#727272]">The tournaments could not be loaded.</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-3 min-h-11 cursor-pointer rounded-full bg-[#083F92] px-5 text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      ) : tournaments.length === 0 ? (
        <p className="py-8 text-center text-sm text-[#727272]">No tournaments found.</p>
      ) : (
        <div>
          <ul className="flex flex-col gap-3">
            {tournaments.map((tournament) => {
              const isSelected = tournament._id === selectedId;
              return (
                <li key={tournament._id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelect(tournament._id)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-4 rounded-[12px] border p-4 text-left transition hover:bg-[#F7F6FF] ${
                      isSelected ? "border-[#083F92] bg-[#F7F6FF]" : "border-[#DADADA] bg-white"
                    }`}
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block break-words text-base font-semibold text-[#181818] [overflow-wrap:anywhere]">
                        {tournament.title}
                      </span>
                      <span className="mt-1 block text-sm text-[#727272]">
                        {formatDate(tournament.date)} • {tournament.location}
                      </span>
                      {tournament.status ? (
                        <span className="mt-2 inline-block rounded-full bg-[#083F92]/10 px-2.5 py-0.5 text-xs font-semibold capitalize text-[#083F92]">
                          {tournament.status}
                        </span>
                      ) : null}
                    </span>
                    <span className="shrink-0 text-sm font-medium text-[#083F92]">
                      {isSelected ? "Selected" : "Select"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <InfiniteScrollFooter
            hasNextPage={hasNextPage}
            isFetchingNextPage={isFetchingNextPage}
            isFetchNextPageError={isFetchNextPageError}
            fetchNextPage={fetchNextPage}
            itemCount={tournaments.length}
            label="tournament"
          />
        </div>
      )}
    </div>
  );
}

export function SelectTournamentDialog({
  selectedId,
  onSelect,
  onClose,
}: {
  selectedId?: string | null;
  onSelect: (tournamentId: string) => void;
  onClose: () => void;
}) {
  return (
    <ResponsiveDialog open={true} onOpenChange={(open) => { if (!open) onClose(); }}>
      <ResponsiveDialogContent
        showCloseButton
        className="flex max-h-[90dvh] w-full max-w-[800px] flex-col gap-6 overflow-y-auto rounded-[12px] border-none bg-white px-6 py-[42px] !outline-none sm:px-[52px]"
        mobileClassName="gap-5 pt-8"
      >
        <h2 className="text-center text-2xl font-semibold leading-8 text-[#181818] sm:text-[32px] sm:leading-[43px]">
          Select a Tournament
        </h2>
        <TournamentPickerList selectedId={selectedId} onSelect={onSelect} />
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
