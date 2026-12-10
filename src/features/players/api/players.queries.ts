import { useQuery } from "@tanstack/react-query";
import { LIST_BATCH_SIZE, useInfiniteList } from "@/hooks/use-infinite-list";
import { getUserProfile, getUserTournamentHistory, getUsers, getMatchSuggestions } from "@/features/players/api/players.service";

export function useMatchSuggestionsQuery() {
  return useQuery({
    queryKey: ["matchSuggestions"],
    queryFn: () => getMatchSuggestions(),
  });
}

export function useUserProfileQuery(userId: string) {
  return useQuery({
    queryKey: ["userProfile", userId],
    queryFn: () => getUserProfile(userId),
    enabled: !!userId,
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

export function useInfiniteUsersQuery(search?: string) {
  return useInfiniteList({
    queryKey: ["users", "infinite", { search }],
    fetchPage: (page) => getUsers({ page, limit: LIST_BATCH_SIZE, search }),
  });
}
