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
