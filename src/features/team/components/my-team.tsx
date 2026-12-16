"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm } from "react-hook-form";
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
import { TEAM_STATUS } from "@/features/team/team-status";
import {
  emptyTeamDraft,
  teamDraftSchema,
  toTeamProposal,
  type TeamDraft,
} from "@/features/team/schemas/team-draft.schema";
import { useActivePlayer } from "@/features/players/use-active-player";
import { Skeleton } from "@/components/ui/skeleton";
import { showApiErrorToast, showApiSuccessToast } from "@/lib/api-toast";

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

/** After a rejection, claim or team, the form holds what was sent. */
function startingDraft({ status, request }: MyTeamRequest): TeamDraft {
  const rejected = status === "claim_rejected" || status === "team_rejected";
  if (!rejected || !request) return emptyTeamDraft;
  return {
    ...emptyTeamDraft,
    mode: request.type === "claim" ? "find" : "create",
    teamId: request.team?._id ?? "",
    teamLabel: request.team?.label ?? "",
    name: request.details.name ?? "",
    meetingTimes: request.details.meetingTimes,
    meetingAddress: request.details.meetingAddress,
    sponsor: request.details.sponsor,
    notes: request.notes ?? "",
  };
}

/** The form for a first choice, a new choice, or a corrected resubmission. */
function TeamRequestForm({ data }: { data: MyTeamRequest }) {
  const resubmitting = data.status === "team_rejected";
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<{ team: TeamDraft }>({
    resolver: zodResolver(formSchema),
    defaultValues: { team: startingDraft(data) },
  });
  const submit = useSubmitTeamRequestMutation();
  const resubmit = useResubmitTeamRequestMutation();
  const isPending = submit.isPending || resubmit.isPending;

  const send = handleSubmit(({ team }) => {
    const handlers = {
      onSuccess: (response: unknown) => showApiSuccessToast(response, "Sent to WSCF for approval"),
      onError: (error: unknown) => showApiErrorToast(error, "Could not send your team."),
    };
    const proposal = toTeamProposal(team);
    if (!resubmitting) return submit.mutate(proposal, handlers);
    resubmit.mutate(
      {
        ...(proposal.type === "create" ? { name: proposal.name } : {}),
        meetingTimes: proposal.meetingTimes,
        meetingAddress: proposal.meetingAddress,
        sponsor: proposal.sponsor,
        notes: proposal.notes,
      },
      handlers,
    );
  });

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
        <button
          type="submit"
          className="flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[24px] bg-[#083F92] text-base font-semibold text-white disabled:opacity-50"
        >
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {resubmitting ? "Send again" : "Send for approval"}
        </button>
      </fieldset>
    </form>
  );
}

export default function MyTeam() {
  const { isCoach, account } = useActivePlayer();
  const { data, isError } = useMyTeamRequestQuery(isCoach);

  const status = data ? TEAM_STATUS[data.status] : null;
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
