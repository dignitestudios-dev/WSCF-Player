"use client";

import { useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { Check } from "lucide-react";
import SearchStatus from "@/components/ui/search-status";
import { CoachField } from "@/features/auth/components/coach-fields";
import { useClaimableTeamsQuery } from "@/features/team/api/team-request.queries";
import type { TeamDraft, TeamDraftErrors } from "@/features/team/schemas/team-draft.schema";
import { cn } from "@/utils/cn";

const SPONSOR_EMAIL = "admin@wisconsinscholasticchess.org";

function FieldError({ message }: { message?: string }) {
  return message ? <p className="text-xs text-red-600">{message}</p> : null;
}

/** Search the teams nobody runs yet, and pick one. */
function TeamSearch({
  value,
  onChange,
  excluded,
}: {
  value: TeamDraft;
  onChange: (value: TeamDraft) => void;
  excluded: string[];
}) {
  const [search, setSearch] = useState("");
  const term = useDebounce(search.trim());
  // Still typing counts as searching, or the last answer reads as the new one.
  const waiting = term !== search.trim();
  const { data: found = [], isFetching, isError } = useClaimableTeamsQuery(term);
  const teams = found.filter((team) => !excluded.includes(team._id));

  return (
    <div className="flex flex-col gap-2">
      <CoachField
        label="Search for your team"
        type="search"
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder="Team name or code"
      />
      {value.teamId && (
        <p className="flex items-center gap-2 text-sm font-semibold text-[#083F92]">
          <Check className="h-4 w-4" />
          Claiming: {value.teamLabel}
        </p>
      )}
      <ul className="m-0 flex max-h-[220px] list-none flex-col gap-1 overflow-y-auto p-0">
        {teams.map((team) => (
          <li key={team._id}>
            <button
              type="button"
              onClick={() => onChange({ ...value, teamId: team._id, teamLabel: team.label })}
              aria-pressed={value.teamId === team._id}
              className={cn(
                "w-full cursor-pointer rounded-[16px] border px-4 py-2 text-left text-sm",
                value.teamId === team._id
                  ? "border-[#083F92] bg-[#083F92]/10 font-semibold text-[#083F92]"
                  : "border-[#DADADA] bg-white text-[#181818] hover:bg-[#F7F6FF]",
              )}
            >
              {team.label}
              {team.hasClaim && (
                <span className="mt-0.5 block text-xs font-normal text-[#92400E]">
                  Another coach has asked for this team. You can too; WSCF decides.
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      <SearchStatus
        isFetching={waiting || isFetching}
        isError={isError}
        isEmpty={teams.length === 0}
        emptyText="No team found. Create a new one instead."
      />
    </div>
  );
}

/**
 * The team step: claim the team you already run, or create a new one. Used at
 * coach signup and on the My Team page. When correcting a rejected team the
 * choice is already made, so it is locked.
 */
export default function TeamFields({
  value,
  onChange,
  errors = {},
  lockedChoice = false,
  lockedDetails = false,
  excludedTeamIds = [],
}: {
  value: TeamDraft;
  onChange: (value: TeamDraft) => void;
  errors?: TeamDraftErrors;
  lockedChoice?: boolean;
  /** After a refused claim only the team can be changed. */
  lockedDetails?: boolean;
  /** Teams this coach may not claim again. */
  excludedTeamIds?: string[];
}) {
  const set = (field: keyof TeamDraft) => (text: string) => onChange({ ...value, [field]: text });

  return (
    <div className="flex flex-col gap-4">
      {!lockedChoice && (
        <>
          <div role="tablist" aria-label="Your team" className="flex gap-2 rounded-full bg-[#083F92]/10 p-1">
            {(
              [
                ["find", "Find my team"],
                ["create", "Create a new team"],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                role="tab"
                aria-selected={value.mode === mode}
                onClick={() => onChange({ ...value, mode })}
                className={cn(
                  "flex-1 cursor-pointer rounded-full px-3 py-2 text-sm font-semibold",
                  value.mode === mode ? "bg-[#083F92] text-white" : "text-[#083F92]",
                )}
              >
                {label}
              </button>
            ))}
          </div>
          <p className="text-sm leading-5 text-[#565656]">
            {value.mode === "find"
              ? "Already have a team with WSCF? Find it and claim it. Can't find your team? Create a new one."
              : "Create a team only if it is not already listed under Find my team."}
          </p>
        </>
      )}

      {value.mode === "find" ? (
        !lockedChoice && (
          <>
            <TeamSearch value={value} onChange={onChange} excluded={excludedTeamIds} />
            <FieldError message={errors.teamId?.message} />
          </>
        )
      ) : (
        <>
          <CoachField label="Team Name" placeholder="e.g. Lincoln Knights" required maxLength={60} value={value.name} onChange={(e) => set("name")(e.target.value)} error={errors.name?.message} />
          <p className="text-sm leading-5 text-[#565656]">WSCF gives your team its code when approving it.</p>
        </>
      )}

      <fieldset disabled={lockedDetails} className="m-0 flex min-w-0 flex-col gap-4 border-0 p-0 disabled:opacity-60">
      {lockedDetails && (
        <p className="text-sm leading-5 text-[#565656]">
          Your claim was not approved, so only the team can be changed. These details are kept and reviewed with the team.
        </p>
      )}
      <CoachField label="Meeting Times" required maxLength={200} placeholder="e.g. Mondays 4 to 6 pm" value={value.meetingTimes} onChange={(e) => set("meetingTimes")(e.target.value)} error={errors.meetingTimes?.message} />
      <CoachField label="Address Where Team Meets" placeholder="e.g. 123 Main Street, Milwaukee" required maxLength={200} value={value.meetingAddress} onChange={(e) => set("meetingAddress")(e.target.value)} error={errors.meetingAddress?.message} />
      <CoachField label="Sponsoring Organization" placeholder="e.g. Lincoln Elementary School" required maxLength={120} value={value.sponsor} onChange={(e) => set("sponsor")(e.target.value)} error={errors.sponsor?.message} />
      <p className="text-sm leading-5 text-[#565656]">
        Ask your sponsoring organization to email its support to{" "}
        <a href={`mailto:${SPONSOR_EMAIL}`} className="font-semibold text-[#083F92] underline">
          {SPONSOR_EMAIL}
        </a>
        .
      </p>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-[#181818]">Details for WSCF (optional)</span>
        <textarea
          value={value.notes}
          onChange={(event) => set("notes")(event.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Your role with the team, contacts, anything that helps us confirm it"
          className="w-full resize-none rounded-[16px] border border-[#3D3775] bg-white px-4 py-3 text-sm text-[#181818] outline-none focus:ring-2 focus:ring-[#083F92]/15"
        />
        <FieldError message={errors.notes?.message} />
      </label>
      </fieldset>
    </div>
  );
}
