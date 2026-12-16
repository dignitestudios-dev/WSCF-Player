const waiting = "bg-[#FEF3C7] text-[#92400E]";
const rejected = "bg-[#FDECEA] text-[#B42318]";

/** How each stage reads to the coach, on My Team and the dashboard banner. */
export const TEAM_STATUS: Record<TeamRequestStatus, { label: string; message: string; badge: string }> = {
  none: { label: "No team yet", message: "Claim your team or create a new one. You can register players once WSCF approves it.", badge: waiting },
  claim_pending: { label: "Waiting for approval", message: "WSCF is reviewing your claim. You can register players in tournaments once your team is approved.", badge: waiting },
  claim_rejected: { label: "Claim rejected", message: "Your claim was not approved. Claim another team or create a new one.", badge: rejected },
  team_pending: { label: "Claim approved, team under review", message: "Your claim is approved. WSCF is now reviewing the team.", badge: waiting },
  team_rejected: { label: "Team needs changes", message: "WSCF did not approve the team yet. Correct the details and send it again.", badge: rejected },
  approved: { label: "Approved", message: "Your team is approved. You can register your players in tournaments.", badge: "bg-emerald-100 text-emerald-800" },
  closed: { label: "Team removed", message: "Your team was removed. Claim another team or create a new one.", badge: rejected },
};

/** The same, but saying so when what is waiting was sent again after a rejection. */
export function teamStatusOf({ status, request, timeline }: MyTeamRequest) {
  const view = TEAM_STATUS[status];
  if (status === "claim_rejected" && request?.teamTaken) {
    const team = request.team?.label ?? "This team";
    return {
      ...view,
      label: "Team has another coach",
      message: `WSCF approved another coach for ${team}, so you cannot claim it again. Choose another team or create a new one.`,
    };
  }
  const newTeam = request?.type === "create";
  if (newTeam && status === "team_rejected") {
    return { ...view, message: "WSCF did not approve the team yet. Correct the details and send it again, or claim an existing team." };
  }
  if (status !== "claim_pending" && status !== "team_pending") return view;
  const waitingView =
    newTeam && status === "team_pending"
      ? { ...view, label: "Waiting for approval", message: "WSCF is reviewing your new team. You can register players in tournaments once it is approved." }
      : view;
  // Newest first: the last thing WSCF (or the system) did before this wait.
  const last = timeline.find((entry) => entry.type !== "submitted" && entry.type !== "resubmitted");
  if (last?.type !== "claim_rejected" && last?.type !== "team_rejected") return waitingView;
  return { ...waitingView, label: `Resubmitted, ${status === "claim_pending" || newTeam ? "waiting for approval" : "team under review"}` };
}
