import axiosInstance from "@/lib/axios";
import type {
  DirectoryPlayer,
  DirectoryPlayerDetail,
} from "@/features/players/types/directory.types";

/** One player's public profile. The server decides what the viewer may see. */
export async function getDirectoryPlayer(
  playerId: string
): Promise<{ data: { player: DirectoryPlayerDetail } }> {
  const { data } = await axiosInstance.get(`/player/directory/${playerId}`);
  return data;
}

export async function getUserTournamentHistory(
  userId: string,
  params: { page: number; limit: number; status?: string }
) {
  const { data } = await axiosInstance.get(`/tournament/user-history/${userId}`, {
    params,
  });
  return data;
}

export async function getDirectory(params: {
  page: number;
  limit: number;
  search?: string;
}): Promise<{
  data: {
    players: DirectoryPlayer[];
    pagination: {
      totalItems: number;
      currentPage: number;
      itemsPerPage: number;
      totalPages: number;
    };
  };
}> {
  const { data } = await axiosInstance.get("/player/directory", { params });
  return data;
}
