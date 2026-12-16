import { useMutation, useQueryClient } from "@tanstack/react-query";
import { resubmitTeamRequest, submitTeamRequest } from "@/features/team/api/team-request.service";

function useTeamRequestMutation<T>(mutationFn: (payload: T) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["teamRequest"] }),
  });
}

export const useSubmitTeamRequestMutation = () => useTeamRequestMutation(submitTeamRequest);
export const useResubmitTeamRequestMutation = () => useTeamRequestMutation(resubmitTeamRequest);
