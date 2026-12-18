import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { closeTeamJoin, getTeamJoinRequests, requestTeamJoin } from "@/features/team/api/team-join.service";

const KEY = ["teamJoin"];

export function useTeamJoinRequestsQuery(enabled: boolean) {
  return useQuery({ queryKey: KEY, queryFn: getTeamJoinRequests, enabled, refetchOnWindowFocus: true });
}

export function useRequestTeamJoinMutation() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: requestTeamJoin, onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }) });
}

export function useCloseTeamJoinMutation() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: closeTeamJoin, onSettled: () => queryClient.invalidateQueries({ queryKey: KEY }) });
}
