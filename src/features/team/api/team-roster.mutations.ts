import { useMutation, useQueryClient } from "@tanstack/react-query";
import { addToTeam, releaseFromTeam } from "@/features/team/api/team-roster.service";

function useRosterMutation(mutationFn: (playerId: string) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["teamRoster"] }),
  });
}

export const useAddToTeamMutation = () => useRosterMutation(addToTeam);
export const useReleaseFromTeamMutation = () => useRosterMutation(releaseFromTeam);
