import axiosInstance from "@/lib/axios";

export interface RosterPlayer {
  _id: string;
  name: string;
  membershipId: string | null;
  grade: string;
  rating: number | null;
  mine: boolean;
  waiting: boolean;
  isMember: boolean;
  contact: { name: string; email: string; phone: string | null } | null;
}

export interface Roster {
  team: { _id: string; label: string };
  players: RosterPlayer[];
  ownUnassigned: { _id: string; name: string; grade: string }[];
}

export interface FoundPlayer {
  _id: string;
  name: string;
  membershipId: string | null;
  grade: string;
  rating: number | null;
  state: "free" | "yours" | "taken";
}

export async function lookupPlayers(q: string): Promise<FoundPlayer[]> {
  const { data } = await axiosInstance.get("/team-roster/lookup", { params: { q } });
  return data.data.players;
}

export async function getRoster(): Promise<Roster> {
  const { data } = await axiosInstance.get("/team-roster");
  return data.data;
}

export async function searchPlayers(q: string): Promise<FoundPlayer[]> {
  const { data } = await axiosInstance.get("/team-roster/search", { params: { q } });
  return data.data.players;
}

export async function addToTeam(playerId: string) {
  const { data } = await axiosInstance.post("/team-roster/players", { playerId });
  return data;
}

export async function releaseFromTeam(playerId: string) {
  const { data } = await axiosInstance.delete(`/team-roster/players/${playerId}`);
  return data;
}

export async function getTeamOptions(): Promise<{ _id: string; label: string }[]> {
  const { data } = await axiosInstance.get("/team-roster/options");
  return data.data.teams;
}
