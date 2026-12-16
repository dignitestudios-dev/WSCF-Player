import { useQuery } from "@tanstack/react-query";
import { getRoster, getTeamOptions, searchPlayers } from "@/features/team/api/team-roster.service";

export function useRosterQuery() {
  return useQuery({ queryKey: ["teamRoster", "players"], queryFn: getRoster, staleTime: 0 });
}

export function usePlayerSearchQuery(q: string) {
  return useQuery({
    queryKey: ["teamRoster", "search", q],
    queryFn: () => searchPlayers(q),
    enabled: q.length >= 2,
    staleTime: 0,
  });
}

export function useTeamOptionsQuery(enabled: boolean) {
  return useQuery({ queryKey: ["teamRoster", "options"], queryFn: getTeamOptions, enabled });
}
