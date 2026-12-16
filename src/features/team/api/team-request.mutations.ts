import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { resubmitTeamRequest, submitTeamRequest } from "@/features/team/api/team-request.service";
import { DEFAULT_REDIRECT } from "@/config/routes";
import { showApiErrorToast, showApiSuccessToast } from "@/lib/api-toast";

/*
 * The outcome is handled here, not by the form: the refreshed status removes the
 * form, and callbacks passed to mutate() are dropped once it is gone.
 */
function useTeamRequestMutation<T>(mutationFn: (payload: T) => Promise<unknown>) {
  const queryClient = useQueryClient();
  const router = useRouter();
  return useMutation({
    mutationFn,
    onSuccess: (response) => {
      showApiSuccessToast(response, "Sent to WSCF for approval");
      router.push(DEFAULT_REDIRECT);
    },
    onError: (error) => showApiErrorToast(error, "Could not send your team."),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["teamRequest"] }),
  });
}

export const useSubmitTeamRequestMutation = () => useTeamRequestMutation(submitTeamRequest);
export const useResubmitTeamRequestMutation = () => useTeamRequestMutation(resubmitTeamRequest);
