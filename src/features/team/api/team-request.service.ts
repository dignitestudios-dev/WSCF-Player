import axiosInstance from "@/lib/axios";

export async function searchClaimableTeams(search: string): Promise<{ _id: string; label: string; hasClaim?: boolean }[]> {
  const { data } = await axiosInstance.get("/team-request/claimable", { params: { search } });
  return data.data.teams;
}

export async function getMyTeamRequest(): Promise<MyTeamRequest> {
  const { data } = await axiosInstance.get("/team-request/mine");
  return data.data;
}

export async function submitTeamRequest(proposal: TeamProposal) {
  const { data } = await axiosInstance.post("/team-request", proposal);
  return data;
}

export async function resubmitTeamRequest(payload: {
  name?: string;
  code?: string;
  meetingTimes: string;
  meetingAddress: string;
  sponsor: string;
  notes?: string;
}) {
  const { data } = await axiosInstance.put("/team-request/mine", payload);
  return data;
}
