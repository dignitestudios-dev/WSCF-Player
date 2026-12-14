"use client";

import { DEFAULT_REDIRECT } from "@/config/routes";
import { useInfiniteUserTournamentHistoryQuery } from "@/features/players/api/players.queries";
import { useActivePlayer } from "@/features/players/use-active-player";

function getOrdinalSuffix(i: number) {
  const j = i % 10,
    k = i % 100;
  if (j === 1 && k !== 11) {
    return "st";
  }
  if (j === 2 && k !== 12) {
    return "nd";
  }
  if (j === 3 && k !== 13) {
    return "rd";
  }
  return "th";
}

export function useMyHistory() {
  // A history belongs to a player, not to the account. Passing the parent's id
  // here returned nothing at all, since no participation is recorded against
  // an account.
  const { activePlayer, isLoading: isAccountLoading } = useActivePlayer();

  const {
    data,
    isPending,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteUserTournamentHistoryQuery(activePlayer?._id as string, "completed");

  const history = data?.pages.flatMap((page) => page.data?.history ?? []) ?? [];

  const mappedTournaments = history.map((t: any) => {
    const d = t.tournament?.date ? new Date(t.tournament.date) : null;
    // Null until the tournament's results have been published.
    const result = t.result;

    return {
      id: t._id || Math.random().toString(),
      name: t.tournament?.title || "Unknown",
      date: d ? `${d.getDate()}${getOrdinalSuffix(d.getDate())}` : "-",
      month: d ? d.toLocaleString("default", { month: "long" }) : "-",
      year: d ? d.getFullYear().toString() : "-",
      rating: result?.rating ?? "-",
      previousRating: result?.previousRating ?? null,
      ratingChange:
        result?.rating != null && result?.previousRating != null
          ? result.rating - result.previousRating
          : null,
      place: result?.place ?? null,
      trophyPlace: result?.trophyPlace ?? null,
      hasResult: Boolean(result),
      // Set once the tournament's results PDF has been published.
      resultDocumentId: t.tournament?.hasResultsDocument
        ? (t.tournament._id as string)
        : null,
    };
  });

  return {
    tournaments: mappedTournaments,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    backHref: DEFAULT_REDIRECT,
    // With no player there is no history to wait for.
    isPending: isAccountLoading || (Boolean(activePlayer?._id) && isPending),
  };
}
