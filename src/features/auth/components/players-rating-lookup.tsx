"use client";

import Link from "next/link";
import { InfiniteScrollFooter } from "@/components/ui/infinite-scroll-footer";
import LoginShell from "@/features/auth/components/login-shell";
import LoginBackButton from "@/features/auth/components/login-back-button";
import { usePlayersRatingLookup } from "@/features/auth/hooks/use-players-rating-lookup";
import { getPlayerProfileRoute } from "@/config/routes";

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6" stroke="#083F92" strokeWidth="2" />
      <path d="M12.5 12.5L16 16" stroke="#083F92" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export default function PlayersRatingLookup() {
  const {
    query,
    setQuery,
    filteredPlayers,
    isPending,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    backHref,
  } = usePlayersRatingLookup();

  return (
    <LoginShell
      contentMaxWidth="max-w-[820px]"
      contentClassName="justify-start pt-8 lg:pt-10"
      hideLogo
    >
      <div className="flex w-full flex-col gap-4">
        <div className="mb-2">
          <LoginBackButton href={backHref} />
        </div>
        <div className="flex h-[70px] w-full items-center gap-3 rounded-[24px] border border-[#3D3775] bg-white px-5">
          <SearchIcon />
          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by first name, last name or member ID"
            className="min-w-0 flex-1 bg-transparent text-base font-normal text-[#151515] outline-none placeholder:text-[#808080]"
          />
          {query ? (
            <button
              type="button"
              aria-label="Clear search"
              onMouseDown={(event) => {
                event.preventDefault();
                setQuery('');
              }}
              className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#ADADAD] transition-colors hover:bg-[#F2F2F2] hover:text-[#151515]"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          ) : null}
        </div>

        <div className="overflow-hidden rounded-[12px] border border-[#DADADA] bg-white">
          {isPending ? (
            <div className="flex min-h-[68px] items-center justify-center p-5 text-sm text-[#727272]">
              Loading players...
            </div>
          ) : filteredPlayers.length === 0 ? (
            <div className="flex min-h-[68px] items-center justify-center p-5 text-sm text-[#727272]">
              No players found.
            </div>
          ) : (
            filteredPlayers.map((player: {id: string; name: string; userId: string; rating: number; team: string}, index: number) => (
              <Link
                key={player.id}
                href={getPlayerProfileRoute(player.id)}
                className={`flex min-h-[68px] items-center justify-between gap-4 px-5 py-3 transition hover:bg-[#F7F6FF] ${
                  index % 2 === 1 ? "bg-white/50" : "bg-white"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-base font-medium text-[#151515]">{player.name}</p>
                  <p className="mt-1 text-sm text-[#727272]">
                    USER ID: {player.userId} &nbsp;|&nbsp; Rating: {player.rating}
                  </p>
                </div>
                <span className="shrink-0 text-sm font-medium text-[#083F92]">View Profile</span>
              </Link>
            ))
          )}
        </div>

        <InfiniteScrollFooter
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          isFetchNextPageError={isFetchNextPageError}
          fetchNextPage={fetchNextPage}
          itemCount={filteredPlayers.length}
          label="player"
        />
      </div>
    </LoginShell>
  );
}
