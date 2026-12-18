"use client";

import { useState } from "react";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { useTeamOptionsQuery } from "@/features/team/api/team-roster.queries";
import {
  useCloseTeamJoinMutation,
  useRequestTeamJoinMutation,
  useTeamJoinRequestsQuery,
} from "@/features/team/api/team-join.queries";
import { useActivePlayer } from "@/features/players/use-active-player";
import { showApiErrorToast, showApiSuccessToast } from "@/lib/api-toast";

/**
 * Where a child's team request stands. Shown only while it needs attention:
 * waiting for WSCF, or rejected and waiting for the parent.
 */
export default function TeamJoinCard() {
  const { activePlayer, isCoach } = useActivePlayer();
  const playerId = activePlayer?._id;
  const { data, isLoading, isError, refetch } = useTeamJoinRequestsQuery(Boolean(playerId) && !isCoach);
  const request = data?.find((item) => item.playerId === playerId);

  const [choosing, setChoosing] = useState(false);
  const [teamId, setTeamId] = useState("");
  const [closing, setClosing] = useState(false);
  const { data: teams = [], isLoading: teamsLoading } = useTeamOptionsQuery(choosing);
  const ask = useRequestTeamJoinMutation();
  const close = useCloseTeamJoinMutation();

  if (isCoach || !playerId) return null;
  if (isLoading) return <Skeleton className="mb-6 h-[96px] w-full max-w-[736px] rounded-[16px]" />;
  if (isError)
    return (
      <div className="mb-6 flex max-w-[736px] items-center justify-between gap-3 rounded-[16px] border border-[#DADADA] bg-white p-4 text-sm text-[#727272]">
        We could not load your team request.
        <button type="button" onClick={() => refetch()} className="cursor-pointer font-semibold text-[#083F92]">
          Try again
        </button>
      </div>
    );
  if (!request) return null;

  const sendAgain = () =>
    ask.mutate(
      { playerId, teamId },
      {
        onSuccess: (response) => {
          showApiSuccessToast(response, "Sent to WSCF for approval");
          setChoosing(false);
          setTeamId("");
        },
        onError: (error) => showApiErrorToast(error, "Could not send the request."),
      },
    );

  const closeIt = () =>
    close.mutate(playerId, {
      onSuccess: (response) => showApiSuccessToast(response, "Request closed"),
      onError: (error) => showApiErrorToast(error, "Could not close the request."),
      onSettled: () => setClosing(false),
    });

  const name = activePlayer?.firstName ?? "Your player";

  return (
    <section className="mb-6 max-w-[736px] rounded-[16px] border border-[#DADADA] bg-white p-5">
      {request.status === "pending" ? (
        <>
          <h2 className="text-lg font-semibold text-[#083F92]">Team request sent</h2>
          <p className="mt-1 text-[15px] text-[#727272]">
            {name} will join <strong>{request.teamLabel}</strong> once WSCF approves the request.
          </p>
        </>
      ) : (
        <>
          <h2 className="text-lg font-semibold text-[#B42318]">Team request not approved</h2>
          <p className="mt-1 text-[15px] text-[#727272]">
            WSCF did not approve {name} for <strong>{request.teamLabel}</strong>.
            {request.reason ? ` Reason: ${request.reason}` : ""}
          </p>
          <p className="mt-1 text-[15px] text-[#727272]">
            You can ask for a team again, or close this request and {name} stays without a team.
          </p>

          {choosing && (
            <div className="mt-3 flex flex-col gap-2 sm:flex-row">
              <select
                value={teamId}
                onChange={(event) => setTeamId(event.target.value)}
                disabled={teamsLoading}
                aria-label="Team"
                className="h-11 min-w-0 flex-1 rounded-[12px] border border-[#DADADA] bg-white px-3 text-[15px]"
              >
                <option value="">{teamsLoading ? "Loading teams..." : "Choose a team"}</option>
                {teams.map((team) => (
                  <option key={team._id} value={team._id}>
                    {team.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={sendAgain}
                disabled={!teamId || ask.isPending}
                className="h-11 cursor-pointer rounded-full bg-[#083F92] px-5 text-sm font-semibold text-white disabled:opacity-50"
              >
                {ask.isPending ? "Sending..." : "Send request"}
              </button>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-2">
            {!choosing && (
              <button
                type="button"
                onClick={() => setChoosing(true)}
                className="cursor-pointer rounded-full bg-[#083F92] px-5 py-2 text-sm font-semibold text-white"
              >
                Request a team again
              </button>
            )}
            <button
              type="button"
              onClick={() => setClosing(true)}
              className="cursor-pointer rounded-full border border-[#083F92] px-5 py-2 text-sm font-semibold text-[#083F92]"
            >
              Close request
            </button>
          </div>
        </>
      )}

      {closing && (
        <ConfirmDialog
          title="Close this request?"
          description={`${name} will not be on any team. You can ask for a team again later.`}
          confirmText="Close request"
          isLoading={close.isPending}
          onConfirm={closeIt}
          onCancel={() => setClosing(false)}
        />
      )}
    </section>
  );
}
