"use client";

import { useParams, usePathname, useSearchParams } from "next/navigation";
import { DASHBOARD_PLAYERS_RATING_ROUTE, PLAYERS_RATING_ROUTE } from "@/config/routes";
import { parseCalendarDate } from "@/lib/calendar-date";
import {
  useDirectoryPlayerQuery,
  useInfiniteUserTournamentHistoryQuery,
} from "@/features/players/api/players.queries";

export function usePlayerProfile() {
  const params = useParams();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const playerId = params.id as string;
  const fromDashboard = pathname.startsWith("/dashboard/player-profile");
  const backHrefParam = searchParams.get("backHref");

  const { data: profileResponse, isLoading: isLoadingProfile } = useDirectoryPlayerQuery(playerId);
  const {
    data: historyData,
    isLoading: isLoadingHistory,
    isLoadingError: isHistoryError,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    refetch: refetchHistory,
  } = useInfiniteUserTournamentHistoryQuery(playerId, "completed");

  const profileData = profileResponse?.data?.player;
  const history = historyData?.pages.flatMap((page) => page.data?.history ?? []) ?? [];

  // Date of birth is shown to the player's own parent only; the server decides.
  const isMine = Boolean(profileData?.isMine);

  const fallbackAvatar = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23ADADAD"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/></svg>`;

  const player = {
    id: playerId,
    name: profileData?.name || "-",
    userId: profileData?.membershipId || "-",
    gender: profileData?.gender || "-",
    city: profileData?.city || "-",
    dateOfBirth: isMine && profileData?.dob
      ? (parseCalendarDate(profileData.dob)?.toLocaleDateString() ?? "-")
      : null,
    currentRating: profileData?.rating || 0,
    grade: profileData?.grade || "-",
    status: profileData?.status || "-",
    team: profileData?.team?.name || "-",
    avatarUrl: fallbackAvatar,
    // A history row carries its rating and place under `result`, which stays
    // null until that tournament's results are published. Reading them off the
    // row itself — as this used to — found nothing and printed "-" for every
    // tournament the player had ever played.
    tournaments: history.map((t: any) => {
      const result = t.result;

      return {
        id: t._id || Math.random().toString(),
        name: t.tournament?.title || "Unknown Tournament",
        division: t.division?.name || "-",
        date: t.tournament?.date
          ? new Date(t.tournament.date).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })
          : "-",
        rating: result?.rating ?? "-",
        previousRating: result?.previousRating ?? null,
        // The move, when we know both ends of it. A player who was unrated
        // before this tournament has no "change" to show, only a new rating.
        ratingChange:
          result?.rating != null && result?.previousRating != null
            ? result.rating - result.previousRating
            : null,
        place: result?.place ?? null,
        hasResult: Boolean(result),
        // Set once the tournament's results PDF has been published.
        resultDocumentId: t.tournament?.hasResultsDocument
          ? (t.tournament._id as string)
          : null,
      };
    }),
  };

  return {
    player,
    isMine,
    isLoading: isLoadingProfile || isLoadingHistory,
    history: {
      hasNextPage,
      isFetchingNextPage,
      isFetchNextPageError,
      fetchNextPage,
      totalItems: historyData?.pages[0]?.pagination?.totalItems || 0,
      isError: isHistoryError,
      retry: () => {
        refetchHistory();
      },
    },
    backHref: backHrefParam || (fromDashboard ? DASHBOARD_PLAYERS_RATING_ROUTE : PLAYERS_RATING_ROUTE),
  };
}
