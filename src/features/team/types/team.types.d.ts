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
  /** Teams this coach's claim was refused for. */
  refusedTeamIds?: string[];
  request: {
    _id: string;
    type: "claim" | "create";
    reason: string | null;
    notes: string | null;
    /** Chosen at signup; they join once the team is approved. */
  pickedPlayers: string[];
  /** The claimed team went to another coach, so it cannot be claimed again. */
  teamTaken?: boolean;
  details: { name: string | null; code?: string | null; meetingTimes: string; meetingAddress: string; sponsor: string };
    team: { _id: string; label: string; code: string | null } | null;
  } | null;
  timeline: TeamTimelineEntry[];
}
