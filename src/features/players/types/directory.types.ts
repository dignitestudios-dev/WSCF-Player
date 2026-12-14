/** A current member as the public lookup returns them: no parent details. */
export interface DirectoryPlayer {
  _id: string;
  firstName: string;
  lastName: string;
  name: string;
  membershipId?: string | null;
  grade?: string | null;
  gender?: string | null;
  rating?: number;
  ratingStatus: "pending" | "assigned" | "unrated";
  status: "active" | "inactive";
  team: { _id: string; name: string } | null;
}

export interface DirectoryPlayerDetail extends DirectoryPlayer {
  city: string | null;
  /** Whether the signed-in parent is this player's parent. */
  isMine: boolean;
  /** Only sent to the player's own parent. */
  dob: string | null;
}
