"use client";

import { useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import SearchStatus from "@/components/ui/search-status";
import {
  useAddToTeamMutation,
  useReleaseFromTeamMutation,
} from "@/features/team/api/team-roster.mutations";
import { usePlayerSearchQuery, useRosterQuery } from "@/features/team/api/team-roster.queries";
import type { RosterPlayer } from "@/features/team/api/team-roster.service";
import { showApiErrorToast, showApiSuccessToast } from "@/lib/api-toast";

const card = "rounded-[24px] border border-[#DADADA] bg-white p-6";
const addButton =
  "shrink-0 cursor-pointer rounded-full bg-[#083F92] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50";

function Row({ name, detail, children }: { name: string; detail: string; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-3 border-b border-[#DADADA]/60 py-3 last:border-0">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-[#181818] [overflow-wrap:anywhere]">{name}</p>
        <p className="text-xs text-[#565656]">{detail}</p>
      </div>
      {children}
    </li>
  );
}

/** The coach's team: who is on it, adding free players, and releasing them. */
export default function TeamRoster() {
  const [term, setTerm] = useState("");
  const q = useDebounce(term.trim());
  const waiting = q !== term.trim();
  const [releasing, setReleasing] = useState<RosterPlayer | null>(null);
  const { data: roster, isLoading, isError } = useRosterQuery();
  const { data: found = [], isFetching, isError: searchFailed } = usePlayerSearchQuery(q);
  const add = useAddToTeamMutation();
  const release = useReleaseFromTeamMutation();

  const addPlayer = (id: string) =>
    add.mutate(id, {
      onSuccess: (response) => showApiSuccessToast(response, "Player added"),
      onError: (error) => showApiErrorToast(error, "Could not add the player."),
    });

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

        {roster.ownUnassigned.length > 0 && (
          <>
            <h3 className="mt-3 text-sm font-semibold text-[#181818]">Your players not on the team</h3>
            <ul className="m-0 list-none p-0">
              {roster.ownUnassigned.map((player) => (
                <Row key={player._id} name={player.name} detail={`Grade ${player.grade}`}>
                  <button type="button" disabled={add.isPending} onClick={() => addPlayer(player._id)} className={addButton}>
                    Add
                  </button>
                </Row>
              ))}
            </ul>
          </>
        )}

        <label className="mt-3 flex flex-col gap-1.5">
          <span className="text-sm font-semibold text-[#181818]">Find a player already in WSCF</span>
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Name or member ID"
            className="h-11 w-full rounded-[24px] border border-[#3D3775] bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-[#083F92]/15"
          />
        </label>
        <p className="mt-1 text-xs text-[#565656]">
          Only players who are on no team can be added. A player on another team must be released first.
        </p>

        {term.trim().length >= 2 && (
          <ul className="m-0 mt-2 list-none p-0">
            {found.map((player) => (
              <Row
                key={player._id}
                name={player.name}
                detail={`Grade ${player.grade}${player.membershipId ? ` · ID ${player.membershipId}` : ""}`}
              >
                {player.state === "free" ? (
                  <button type="button" disabled={add.isPending} onClick={() => addPlayer(player._id)} className={addButton}>
                    Add
                  </button>
                ) : (
                  <span className="shrink-0 text-xs font-semibold text-[#565656]">
                    {player.state === "yours" ? "On your team" : "On another team"}
                  </span>
                )}
              </Row>
            ))}
            <li>
              <SearchStatus isFetching={waiting || isFetching} isError={searchFailed} isEmpty={found.length === 0} emptyText="No players found." />
            </li>
          </ul>
        )}
      </section>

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
