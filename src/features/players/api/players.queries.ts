import { useQuery } from "@tanstack/react-query";
import { LIST_BATCH_SIZE, useInfiniteList } from "@/hooks/use-infinite-list";
import { getDirectory, getDirectoryPlayer, getUserTournamentHistory } from "@/features/players/api/players.service";

export function useDirectoryPlayerQuery(playerId: string) {
  return useQuery({
    queryKey: ["directoryPlayer", playerId],
    queryFn: () => getDirectoryPlayer(playerId),
    enabled: !!playerId,
  });
}

export function useInfiniteUserTournamentHistoryQuery(userId: string, status?: string) {
  return useInfiniteList({
    queryKey: ["userTournamentHistory", userId, "infinite", { status }],
    fetchPage: (page) =>
      getUserTournamentHistory(userId, { page, limit: LIST_BATCH_SIZE, status }),
    enabled: !!userId,
  });
}

export function useInfiniteDirectoryQuery(search?: string) {
  return useInfiniteList({
    queryKey: ["directory", "infinite", { search }],
    fetchPage: (page) => getDirectory({ page, limit: LIST_BATCH_SIZE, search }),
  });
}
