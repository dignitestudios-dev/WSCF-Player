import { useQuery } from "@tanstack/react-query";
import { getMyTeamRequest, searchClaimableTeams } from "@/features/team/api/team-request.service";

export function useClaimableTeamsQuery(search: string) {
  return useQuery({
    queryKey: ["teamRequest", "claimable", search],
    queryFn: () => searchClaimableTeams(search),
    staleTime: 0,
  });
}

/** Only a coach has one; pass false for anyone else. */
export function useMyTeamRequestQuery(enabled: boolean) {
  return useQuery({
    queryKey: ["teamRequest", "mine"],
    queryFn: getMyTeamRequest,
    enabled,
    staleTime: 0,
  });
}
