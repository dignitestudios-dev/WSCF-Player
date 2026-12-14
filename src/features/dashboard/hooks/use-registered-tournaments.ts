"use client";

import { DEFAULT_REDIRECT } from "@/config/routes";
import { useInfiniteMyTournamentsQuery } from "@/features/tournaments/api/tournaments.queries";
import { useActivePlayer } from "@/features/players/use-active-player";

export function useRegisteredTournaments() {
  const { hasPlayers, isLoading } = useActivePlayer();
  const {
    data,
    isPending,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
  } = useInfiniteMyTournamentsQuery(hasPlayers);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const registrations: any[] = data?.pages.flatMap((page) => page.data?.registrations ?? []) ?? [];
  const totalItems: number = data?.pages[0]?.pagination?.totalItems ?? 0;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tournaments: RegisteredTournament[] = registrations.map((reg: any) => ({
    id: reg.tournament._id,
    title: reg.tournament.title,
    location: reg.tournament.location,
    date: new Date(reg.tournament.date).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    }),
    paymentStatus: reg.paymentStatus,
    divisionLabel: reg.division?.label || "-",
    entryFee: reg.tournament.entryFee,
    payOnSite: Boolean(reg.tournament.payOnSite),
    coupon: reg.coupon || null,
  }));

  return {
    tournaments,
    // With no player there is nothing to wait for.
    isPending: isLoading || (hasPlayers && isPending),
    totalItems,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    fetchNextPage,
    backHref: DEFAULT_REDIRECT,
  };
}
