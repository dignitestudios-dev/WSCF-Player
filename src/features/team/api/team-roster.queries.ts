import { useQuery } from "@tanstack/react-query";
import { getRoster, getTeamOptions, lookupPlayers, searchPlayers } from "@/features/team/api/team-roster.service";

export function useRosterQuery() {
  return useQuery({ queryKey: ["teamRoster", "players"], queryFn: getRoster, staleTime: 0 });
}

/** `team` marks who is on the coach's own team; `public` needs no team. */
export function useExistingPlayersQuery(scope: "team" | "public", q: string) {
  return useQuery({
    queryKey: ["teamRoster", scope === "team" ? "search" : "lookup", q],
    queryFn: () => (scope === "team" ? searchPlayers(q) : lookupPlayers(q)),
    enabled: q.length >= 2,
    staleTime: 0,
  });
}

export function useTeamOptionsQuery(enabled: boolean) {
  return useQuery({ queryKey: ["teamRoster", "options"], queryFn: getTeamOptions, enabled });
}
