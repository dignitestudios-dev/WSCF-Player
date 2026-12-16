import { z } from "zod";

/** The team step as the person is filling it in: find one, or create one. */
export const teamDraftSchema = z
  .object({
    mode: z.enum(["find", "create"]),
    teamId: z.string(),
    teamLabel: z.string(),
    name: z.string().trim().max(60, "Team name cannot exceed 60 characters"),
    code: z.string().trim(),
    meetingTimes: z.string().trim().max(200, "Keep this under 200 characters"),
    meetingAddress: z.string().trim().max(200, "Keep this under 200 characters"),
    sponsor: z.string().trim().max(120, "Keep this under 120 characters"),
    notes: z.string().trim().max(1000, "Keep this under 1000 characters"),
  })
  .superRefine((draft, ctx) => {
    for (const [field, message] of [
      ["meetingTimes", "Meeting times are required"],
      ["meetingAddress", "Meeting address is required"],
      ["sponsor", "Sponsoring organization is required"],
    ] as const) {
      if (!draft[field]) ctx.addIssue({ code: "custom", path: [field], message });
    }
    if (draft.mode === "find" && !draft.teamId) {
      ctx.addIssue({ code: "custom", path: ["teamId"], message: "Choose your team, or create a new one" });
    }
    if (draft.mode === "create" && draft.name.length < 2) {
      ctx.addIssue({ code: "custom", path: ["name"], message: "Team name is required" });
    }
    // The same rule as the admin panel and the API.
    if (draft.mode === "create" && !/^[A-Za-z0-9]{6}$/.test(draft.code)) {
      const message = draft.code ? "Team code must be exactly 6 letters or digits" : "Team code is required";
      ctx.addIssue({ code: "custom", path: ["code"], message });
    }
  });

export type TeamDraft = z.infer<typeof teamDraftSchema>;

export type TeamDraftErrors = Partial<Record<keyof TeamDraft, { message?: string } | undefined>>;

export const emptyTeamDraft: TeamDraft = {
  mode: "find",
  teamId: "",
  teamLabel: "",
  name: "",
  code: "",
  meetingTimes: "",
  meetingAddress: "",
  sponsor: "",
  notes: "",
};

/** What the API takes: only the fields that belong to the chosen path. */
export function toTeamProposal(draft: TeamDraft): TeamProposal {
  const details = {
    meetingTimes: draft.meetingTimes.trim(),
    meetingAddress: draft.meetingAddress.trim(),
    sponsor: draft.sponsor.trim(),
    ...(draft.notes.trim() ? { notes: draft.notes.trim() } : {}),
  };
  return draft.mode === "find"
    ? { type: "claim", teamId: draft.teamId, ...details }
    : { type: "create", name: draft.name.trim(), code: draft.code.trim(), ...details };
}
