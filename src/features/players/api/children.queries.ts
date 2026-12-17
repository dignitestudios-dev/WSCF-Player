import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clearActiveProfileId, getActiveProfileId } from "@/features/players/active-profile";
import {
  createChild,
  discardUnpaidChildren,
  getChildren,
  removeChild,
  updateChild,
  type ChildPayload,
} from "@/features/players/api/children.service";

export const playersKeys = {
  children: ["players", "children"] as const,
};

export function useChildrenQuery(enabled = true) {
  return useQuery({
    queryKey: playersKeys.children,
    queryFn: getChildren,
    enabled,
  });
}

export function useCreateChildMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: ChildPayload | { children: ChildPayload[] }) =>
      createChild(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: playersKeys.children });
      queryClient.invalidateQueries({ queryKey: ["membership", "quote"] });
      // The account now owes another membership, so /me changes too.
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
  });
}

export function useRemoveChildMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (childId: string) => removeChild(childId),
    onSuccess: (_response, childId) => {
      // Requests carry the selected player, and the API refuses a deleted one.
      if (getActiveProfileId() === childId) clearActiveProfileId();
      queryClient.invalidateQueries({ queryKey: ["membership"] });
      queryClient.invalidateQueries({ queryKey: ["teamRoster"] });
      queryClient.invalidateQueries({ queryKey: playersKeys.children });
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
  });
}

export function useUpdateChildMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      childId,
      payload,
    }: {
      childId: string;
      payload: ChildPayload;
    }) => updateChild(childId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: playersKeys.children });
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
    },
  });
}

/** Discards players added but never paid for, after an abandoned checkout. */
export function useDiscardUnpaidChildrenMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: discardUnpaidChildren,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: playersKeys.children });
      queryClient.invalidateQueries({ queryKey: ["authUser"] });
      queryClient.invalidateQueries({ queryKey: ["membership", "quote"] });
    },
  });
}
