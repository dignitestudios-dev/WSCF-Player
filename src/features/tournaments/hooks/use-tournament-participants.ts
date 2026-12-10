"use client";

import { useState, useEffect } from "react";
import {
  AUTH_REDIRECT,
  DEFAULT_REDIRECT,
  getTournamentDetailsRoute,
} from "@/config/routes";
import { useInfiniteTournamentParticipantsQuery } from "@/features/tournaments/api/tournaments.queries";
import {
  getDivisionCell,
  getTeamCell,
} from "@/features/tournaments/utils/participant-columns";

export function useTournamentParticipants(options?: {
  context?: "auth" | "dashboard";
  tournamentId?: string | null;
}) {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const context = options?.context ?? "auth";
  const tournamentId = options?.tournamentId;

  const backHref =
    context === "dashboard"
      ? tournamentId
        ? getTournamentDetailsRoute(tournamentId)
        : DEFAULT_REDIRECT
      : AUTH_REDIRECT;

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 300);
    return () => clearTimeout(handler);
  }, [query]);

  const {
    data,
    isPending,
    isError,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteTournamentParticipantsQuery(tournamentId || "", debouncedQuery);

  const apiParticipants = data?.pages.flatMap((page) => page.data.participants) ?? [];

  const formattedParticipants = apiParticipants.map((p: any) => ({
    id: p.user?._id || p._id,
    userId: p.playerProfile?.membershipId || p.user?._id || "-",
    name: p.user?.name || "-",
    grade: p.playerProfile?.grade || "-",
    rating: p.playerProfile?.rating || "-",
    // From the same helpers as the details table, so every list agrees.
    team: getTeamCell(p.team),
    // The API sends the division at the top level of the participant, not under
    // playerProfile. This used to read playerProfile.division, which does not
    // exist, so the column showed "-" for everybody.
    division: getDivisionCell(p.division).label,
    highlightName: false,
  }));

  return {
    query,
    setQuery,
    participants: formattedParticipants,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    backHref,
    context,
    isPending,
    isError,
  };
}
