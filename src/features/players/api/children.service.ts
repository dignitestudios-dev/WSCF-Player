import axiosInstance from "@/lib/axios";

/** The children on the signed-in parent's account. */

export interface ChildPayload {
  firstName: string;
  lastName: string;
  gender?: string;
  grade?: string;
  dob?: string;
  teamId?: string;
}

/** A coach removes a player who was never paid for. */
export async function removeChild(childId: string) {
  const { data } = await axiosInstance.delete(`/player/children/${childId}`);
  return data;
}

export async function getChildren(): Promise<{
  children: PlayerChild[];
  needsMembershipPayment: boolean;
}> {
  const { data } = await axiosInstance.get("/player/children");
  return data.data;
}

/** Adds one or several players in a single request, the way signup does. */
export async function createChild(
  payload: ChildPayload | { children: ChildPayload[] },
) {
  const { data } = await axiosInstance.post("/player/children", payload);
  return data;
}

/**
 * Throws away players added but never paid for.
 *
 * Called when the parent backs out of checkout — those players were never
 * really added, so they must not linger on the account.
 */
export async function discardUnpaidChildren() {
  const { data } = await axiosInstance.delete("/player/children/unpaid");
  return data;
}

export async function updateChild(childId: string, payload: ChildPayload) {
  const { data } = await axiosInstance.patch(
    `/player/children/${childId}`,
    payload,
  );
  return data;
}
