import axiosInstance from "@/lib/axios";

/** A parent's ask for a child to join a team, which WSCF decides. */
export interface TeamJoinRequest {
  _id: string;
  playerId: string;
  status: "pending" | "rejected";
  reason: string | null;
  teamId: string;
  teamLabel: string;
}

export async function getTeamJoinRequests(): Promise<TeamJoinRequest[]> {
  const { data } = await axiosInstance.get("/player-team-request/mine");
  return data.data.requests;
}

export async function requestTeamJoin(input: { playerId: string; teamId: string }) {
  const { data } = await axiosInstance.post("/player-team-request", input);
  return data;
}

export async function closeTeamJoin(playerId: string) {
  const { data } = await axiosInstance.delete(`/player-team-request/${playerId}`);
  return data;
}
