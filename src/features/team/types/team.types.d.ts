type TeamProposal = {
  meetingTimes: string;
  meetingAddress: string;
  sponsor: string;
  notes?: string;
} & ({ type: "claim"; teamId: string } | { type: "create"; name: string });

type TeamRequestStatus =
  | "none"
  | "claim_pending"
  | "claim_rejected"
  | "team_pending"
  | "team_rejected"
  | "approved"
  | "closed";

interface TeamTimelineEntry {
  type: string;
  byName: string | null;
  byRole: "coach" | "admin";
  reason: string | null;
  at: string;
}

interface MyTeamRequest {
  status: TeamRequestStatus;
  request: {
    _id: string;
    type: "claim" | "create";
    reason: string | null;
    notes: string | null;
    /** Chosen at signup; they join once the team is approved. */
  pickedPlayers: string[];
  details: { name: string | null; meetingTimes: string; meetingAddress: string; sponsor: string };
    team: { _id: string; label: string; code: string | null } | null;
  } | null;
  timeline: TeamTimelineEntry[];
}
