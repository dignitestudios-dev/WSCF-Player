"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Loader2 } from "lucide-react";
import {
  useResubmitTeamRequestMutation,
  useSubmitTeamRequestMutation,
} from "@/features/team/api/team-request.mutations";
import { useMyTeamRequestQuery } from "@/features/team/api/team-request.queries";
import TeamFields from "@/features/team/components/team-fields";
import TeamRoster from "@/features/team/components/team-roster";
import TeamCouponCard from "@/features/team/components/team-coupon-card";
import { teamStatusOf } from "@/features/team/team-status";
import {
  emptyTeamDraft,
  teamDraftSchema,
  toTeamProposal,
  type TeamDraft,
} from "@/features/team/schemas/team-draft.schema";
import { useActivePlayer } from "@/features/players/use-active-player";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { showApiErrorToast } from "@/lib/api-toast";

const EVENT_LABELS: Record<string, string> = {
  submitted: "Sent to WSCF",
  resubmitted: "Sent again",
  claim_approved: "Claim approved",
  claim_rejected: "Claim rejected",
  team_approved: "Team approved",
  team_rejected: "Team rejected",
  closed: "Closed",
};

const card = "rounded-[24px] border border-[#DADADA] bg-white p-6";

const formSchema = z.object({ team: teamDraftSchema });

/** A rejected claim or team comes back filled in; anything else starts empty. */
function startingDraft({ status, request }: MyTeamRequest): TeamDraft {
  const rejected = status === "claim_rejected" || status === "team_rejected";
  if (!rejected || !request) return emptyTeamDraft;
  return {
    ...emptyTeamDraft,
    mode: request.type === "claim" ? "find" : "create",
    // A team that went to another coach is not filled back in.
    teamId: request.teamTaken ? "" : (request.team?._id ?? ""),
    teamLabel: request.teamTaken ? "" : (request.team?.label ?? ""),
    name: request.details.name ?? "",
    code: request.details.code ?? "",
    meetingTimes: request.details.meetingTimes,
    meetingAddress: request.details.meetingAddress,
    sponsor: request.details.sponsor,
    notes: request.notes ?? "",
  };
}

/** What would be sent, for telling whether anything was changed. */
const sentAs = (draft: TeamDraft) => JSON.stringify(toTeamProposal(draft));

/** The form for a first choice, a new choice, or a corrected resubmission. */
function TeamRequestForm({ data }: { data: MyTeamRequest }) {
  // A claimed team that was turned down is corrected in place. A new one can
  // also be swapped for claiming a team, so it is sent as a fresh choice.
  const resubmitting = data.status === "team_rejected" && data.request?.type === "claim";
  // A rejected claim or team has to be corrected before it can go back.
  const rejected = data.status === "team_rejected" || data.status === "claim_rejected";
  const initial = startingDraft(data);
  const [confirming, setConfirming] = useState<TeamDraft | null>(null);
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<{ team: TeamDraft }>({
    resolver: zodResolver(formSchema),
    defaultValues: { team: initial },
  });
  const current = useWatch({ control, name: "team" });
  const unchanged = rejected && sentAs(current) === sentAs(initial);
  const submit = useSubmitTeamRequestMutation();
  const resubmit = useResubmitTeamRequestMutation();
  // Success leaves the page, so stay busy until then.
  const isPending = submit.isPending || resubmit.isPending || submit.isSuccess || resubmit.isSuccess;

  const confirmSend = () => {
    if (!confirming) return;
    const proposal = toTeamProposal(confirming);
    const onError = () => setConfirming(null);
    if (!resubmitting) return submit.mutate(proposal, { onError });
    resubmit.mutate(
      {
        ...(proposal.type === "create" ? { name: proposal.name, code: proposal.code } : {}),
        meetingTimes: proposal.meetingTimes,
        meetingAddress: proposal.meetingAddress,
        sponsor: proposal.sponsor,
        notes: proposal.notes,
      },
      { onError },
    );
  };

  const send = handleSubmit(
    ({ team }) => {
      if (!(rejected && sentAs(team) === sentAs(initial))) setConfirming(team);
    },
    // A field error may be off screen, or on a field that is locked.
    () => showApiErrorToast(null, "Check the highlighted fields and try again."),
  );

  return (
    <form onSubmit={send} noValidate className={card}>
      <fieldset disabled={isPending} className="m-0 flex flex-col gap-4 border-0 p-0">
        <h2 className="text-xl font-semibold text-[#083F92]">
          {resubmitting ? "Correct your team and send it again" : "Choose your team"}
        </h2>
        <Controller
          control={control}
          name="team"
          render={({ field }) => (
            <TeamFields
              value={field.value}
              onChange={field.onChange}
              errors={errors.team}
              lockedChoice={resubmitting}
            />
          )}
        />
        {unchanged && (
          <p id="unchanged-hint" className="text-sm text-[#565656]">
            {data.request?.teamTaken
              ? "Choose another team, or create a new one."
              : "Change at least one field before sending it again."}
          </p>
        )}
        <button
          type="submit"
          disabled={unchanged}
          aria-describedby={unchanged ? "unchanged-hint" : undefined}
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[24px] bg-[#083F92] text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {rejected ? "Send again" : "Send for approval"}
        </button>
      </fieldset>
      {confirming && (
        <ConfirmDialog
          title={rejected ? "Send again for approval?" : "Send for approval?"}
          description={`WSCF will review ${confirming.mode === "find" ? confirming.teamLabel : confirming.name.trim()}. You cannot change these details while it is being reviewed.`}
          confirmText={rejected ? "Send again" : "Send"}
          isLoading={isPending}
          onConfirm={confirmSend}
          onCancel={() => setConfirming(null)}
        />
      )}
    </form>
  );
}

export default function MyTeam() {
  const { isCoach, account } = useActivePlayer();
  const { data, isError } = useMyTeamRequestQuery(isCoach);

  const status = data ? teamStatusOf(data) : null;
  const request = data?.request;
  const needsForm = data && ["none", "claim_rejected", "team_rejected", "closed"].includes(data.status);
  const showDetails = request && data.status !== "claim_rejected" && data.status !== "closed";

  return (
    <div className="mx-auto flex max-w-[800px] flex-col gap-5 px-4 pb-10 pt-4 md:pt-8">
      <h1 className="text-3xl font-bold text-[#083F92] md:text-[40px]">My Team</h1>

      {account && !isCoach ? (
        <p className={card}>This page is for coaches.</p>
      ) : !data && !isError ? (
        <Skeleton className="h-[180px] w-full rounded-[24px]" />
      ) : isError || !data || !status ? (
        <p className={card}>Could not load your team. Refresh the page to try again.</p>
      ) : (
        <>
          <section className={card}>
            <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${status.badge}`}>{status.label}</span>
            <p className="mt-3 text-base leading-6 text-[#181818]">{status.message}</p>
            {request?.reason && (
              <p className="mt-2 rounded-[16px] bg-[#FDECEA] p-4 text-sm text-[#181818] [overflow-wrap:anywhere]">
                <span className="font-semibold">Reason: </span>
                {request.reason}
              </p>
            )}
            {showDetails && (
              <dl className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  ["Team", request.team?.label ?? request.details.name],
                  // An approved team's label already carries its code.
                  ["Team Code", request.team ? "" : (request.details.code ?? "")],
                  ["Sponsoring Organization", request.details.sponsor],
                  ["Meeting Times", request.details.meetingTimes],
                  ["Meeting Address", request.details.meetingAddress],
                  // Once approved they are in the list of team players below.
                  ["Players Joining On Approval", data.status === "approved" ? "" : request.pickedPlayers.join(", ")],
                ].filter(([, value]) => value).map(([label, value]) => (
                  <div key={label} className="min-w-0">
                    <dt className="text-sm font-medium text-[#083F92]">{label}</dt>
                    <dd className="text-base text-[#292D32] [overflow-wrap:anywhere]">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          {data.status === "approved" && (
            <>
              <TeamCouponCard />
              <TeamRoster />
            </>
          )}

          {needsForm && <TeamRequestForm key={data.status} data={data} />}

          {data.timeline.length > 0 && (
            <section className={card}>
              <h2 className="mb-3 text-xl font-semibold text-[#083F92]">History</h2>
              <ol className="m-0 flex list-none flex-col gap-3 p-0">
                {data.timeline.map((entry, index) => (
                  <li key={`${entry.at}-${index}`} className="border-l-2 border-[#083F92]/30 pl-3 text-sm text-[#181818]">
                    <span className="font-semibold">{EVENT_LABELS[entry.type] ?? entry.type}</span>
                    <span className="block text-xs text-[#565656]">
                      {new Date(entry.at).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}
                      {entry.byRole === "admin" ? " by WSCF" : " by you"}
                    </span>
                    {entry.reason && <span className="block [overflow-wrap:anywhere]">{entry.reason}</span>}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
    </div>
  );
}
