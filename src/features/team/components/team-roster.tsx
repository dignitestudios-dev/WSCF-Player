"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import ChildProfileDialog from "@/features/auth/components/child-profile-dialog";
import type { ChildFormData } from "@/features/auth/schemas/child.schema";
import { useCreateChildMutation } from "@/features/players/api/children.queries";
import { MEMBERSHIP_PAYMENT_ROUTE } from "@/config/routes";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddToTeamMutation,
  useReleaseFromTeamMutation,
} from "@/features/team/api/team-roster.mutations";
import { useRosterQuery } from "@/features/team/api/team-roster.queries";
import type { RosterPlayer } from "@/features/team/api/team-roster.service";
import { showApiErrorToast, showApiSuccessToast } from "@/lib/api-toast";

const card = "rounded-[24px] border border-[#DADADA] bg-white p-6";
/** The coach's team: who is on it, adding free players, and releasing them. */
export default function TeamRoster() {
  const router = useRouter();
  const [isAdding, setIsAdding] = useState(false);
  const create = useCreateChildMutation();
  const [releasing, setReleasing] = useState<RosterPlayer | null>(null);
  const { data: roster, isLoading, isError } = useRosterQuery();
  const add = useAddToTeamMutation();
  const release = useReleaseFromTeamMutation();

  const addPlayer = (id: string) =>
    add.mutate(id, {
      onSuccess: (response) => showApiSuccessToast(response, "Player added"),
      onError: (error) => showApiErrorToast(error, "Could not add the player."),
    });

  // A new player owes a membership, so the coach goes on to pay it.
  const addNewPlayer = (child: ChildFormData) =>
    create.mutate(
      {
        children: [
          {
            firstName: child.firstName,
            lastName: child.lastName,
            gender: child.gender,
            grade: child.grade,
            dob: child.birthDate,
          },
        ],
      },
      {
        onSuccess: () => router.push(MEMBERSHIP_PAYMENT_ROUTE),
        onError: (error) => showApiErrorToast(error, "Could not add the player."),
      },
    );

  const confirmRelease = () => {
    if (!releasing) return;
    release.mutate(releasing._id, {
      onSuccess: (response) => showApiSuccessToast(response, "Player released"),
      onError: (error) => showApiErrorToast(error, "Could not release the player."),
      onSettled: () => setReleasing(null),
    });
  };

  if (isLoading) return <Skeleton className="h-[180px] w-full rounded-[24px]" />;
  if (isError || !roster) return <p className={card}>Could not load your players. Refresh the page to try again.</p>;

  return (
    <>
      <section className={card}>
        <h2 className="text-xl font-semibold text-[#083F92]">Team players ({roster.players.length})</h2>
        {roster.players.length === 0 ? (
          <p className="mt-2 text-sm text-[#565656]">No players yet. Add them below.</p>
        ) : (
          <ul className="m-0 mt-2 list-none p-0">
            {roster.players.map((player) => (
              <li key={player._id} className="border-b border-[#DADADA]/60 py-3 last:border-0">
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#181818] [overflow-wrap:anywhere]">{player.name}</p>
                    <p className="text-xs text-[#565656]">
                      {[
                        `Grade ${player.grade}`,
                        player.membershipId ? `ID ${player.membershipId}` : null,
                        player.rating !== null ? `Rating ${player.rating}` : null,
                        player.isMember ? "Member" : "No active membership",
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                    {player.contact && (
                      <p className="text-xs text-[#565656] [overflow-wrap:anywhere]">
                        Parent: {player.contact.name}
                        {" · "}
                        <a href={`mailto:${player.contact.email}`} className="underline">{player.contact.email}</a>
                        {player.contact.phone && (
                          <>
                            {" · "}
                            <a href={`tel:${player.contact.phone}`} className="underline">{player.contact.phone}</a>
                          </>
                        )}
                      </p>
                    )}
                    {player.waiting && (
                      <span className="mt-1 inline-block rounded-full bg-[#FEF3C7] px-3 py-0.5 text-xs font-semibold text-[#92400E]">
                        Joins once membership is active
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setReleasing(player)}
                    className="shrink-0 cursor-pointer rounded-full bg-[#FDECEA] px-4 py-2 text-xs font-semibold text-[#B42318]"
                  >
                    Release
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={card}>
        <h2 className="text-xl font-semibold text-[#083F92]">Add players</h2>
        <p className="mt-1 text-sm text-[#565656]">
          Type a name to find players already in WSCF, or add a new one. A player on another team must be released first.
        </p>
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          disabled={add.isPending || create.isPending}
          className="mt-3 flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#083F92] px-5 text-sm font-semibold text-white disabled:opacity-50"
        >
          <UserPlus className="h-4 w-4" />
          {add.isPending || create.isPending ? "Adding..." : "Add player"}
        </button>
      </section>

      {isAdding && (
        <ChildProfileDialog
          showTeam={false}
          onClose={() => setIsAdding(false)}
          onSubmit={addNewPlayer}
          existing={{ scope: "team", onPick: (player) => addPlayer(player._id) }}
        />
      )}

      {releasing && (
        <ConfirmDialog
          title={`Release ${releasing.name}?`}
          description="They leave your team and can then be added to another one."
          confirmText="Release"
          tone="danger"
          isLoading={release.isPending}
          onConfirm={confirmRelease}
          onCancel={() => setReleasing(null)}
        />
      )}
    </>
  );
}
