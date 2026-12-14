"use client";

import { useState, useEffect } from "react";
import { DEFAULT_REDIRECT } from "@/config/routes";
import { useInfiniteDirectoryQuery } from "@/features/players/api/players.queries";

export function useDashboardPlayersRatingLookup() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);
    return () => clearTimeout(handler);
  }, [query]);

  const {
    data,
    isPending,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteDirectoryQuery(debouncedQuery);

  const filteredPlayers = (
    data?.pages.flatMap((page) => page.data?.players ?? []) ?? []
  ).map((player) => ({
    id: player._id,
    name: player.name || "Unknown Player",
    userId: player.membershipId || player._id,
    rating: player.rating ?? 0,
    team: player.team?.name || "",
  }));

  return {
    query,
    setQuery,
    filteredPlayers,
    isPending,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    backHref: DEFAULT_REDIRECT,
  };
}
