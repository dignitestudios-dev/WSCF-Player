"use client";

import { useDeferredValue, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { UserPlus } from "lucide-react";
import ChildProfileCard from "@/features/auth/components/child-profile-card";
import ChildProfileDialog from "@/features/auth/components/child-profile-dialog";
import type { ChildFormData } from "@/features/auth/schemas/child.schema";
import { getDirectory } from "@/features/players/api/players.service";

interface PickedPlayer {
  _id: string;
  name: string;
}

/**
 * The optional players step of coach signup: new players of the coach's own,
 * and players already in WSCF. The search is the public player lookup, so it
 * shows nothing a visitor could not already see.
 */
export default function CoachPlayersFields({
  players,
  onPlayersChange,
  picked,
  onPickedChange,
}: {
  players: ChildFormData[];
  onPlayersChange: (players: ChildFormData[]) => void;
  picked: PickedPlayer[];
  onPickedChange: (picked: PickedPlayer[]) => void;
}) {
  // Null while closed; -1 while adding a new one.
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [term, setTerm] = useState("");
  const search = useDeferredValue(term.trim());
  const { data, isFetching } = useQuery({
    queryKey: ["playerDirectory", "coachSignup", search],
    queryFn: () => getDirectory({ page: 1, limit: 10, search }),
    enabled: search.length >= 2,
  });
  const found = search.length >= 2 ? (data?.data.players ?? []) : [];

  const savePlayer = (player: ChildFormData) =>
    onPlayersChange(
      editingIndex === -1
        ? [...players, player]
        : players.map((current, index) => (index === editingIndex ? player : current)),
    );

  return (
    <>
      <h2 className="text-lg font-semibold leading-6 text-[#181818]">Your Players (optional)</h2>
      <p className="-mt-2 text-sm leading-5 text-[#565656]">
        They join your team once WSCF approves it. You can also add them later.
      </p>

      {players.map((player, index) => (
        <ChildProfileCard
          key={`${player.firstName}-${player.lastName}-${index}`}
          child={player}
          onEdit={() => setEditingIndex(index)}
          onRemove={() => onPlayersChange(players.filter((_, i) => i !== index))}
        />
      ))}
      <button
        type="button"
        onClick={() => setEditingIndex(-1)}
        className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[24px] border border-dashed border-[#3D3775]/40 bg-[#F7F6FF] px-4 py-4 text-sm font-semibold text-[#083F92] transition-colors hover:border-[#3D3775] hover:bg-[#ECEAFF]"
      >
        <UserPlus className="h-4 w-4" />
        Add a new player
      </button>

      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-medium leading-[19px] text-[#181818]">
          Or choose a player already in WSCF
        </span>
        <input
          type="search"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          // Enter here means "search", never "create the account".
          onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
          placeholder="Name or member ID"
          className="h-11 w-full rounded-[24px] border border-[#3D3775] bg-white px-4 text-sm outline-none focus:ring-2 focus:ring-[#083F92]/15"
        />
      </label>

      {search.length >= 2 && (
        <ul className="m-0 list-none p-0">
          {found.map((player) => {
            const isPicked = picked.some((p) => p._id === player._id);
            return (
              <li key={player._id} className="flex items-center gap-3 border-b border-[#DADADA]/60 py-3 last:border-0">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-[#181818] [overflow-wrap:anywhere]">{player.name}</p>
                  <p className="text-xs text-[#565656]">
                    {[player.grade && `Grade ${player.grade}`, player.membershipId && `ID ${player.membershipId}`]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
                {player.team || isPicked ? (
                  <span className="shrink-0 text-xs font-semibold text-[#565656]">
                    {isPicked ? "Chosen" : "On another team"}
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onPickedChange([...picked, { _id: player._id, name: player.name }])}
                    className="shrink-0 cursor-pointer rounded-full bg-[#083F92] px-4 py-2 text-xs font-semibold text-white"
                  >
                    Choose
                  </button>
                )}
              </li>
            );
          })}
          {!isFetching && found.length === 0 && <li className="py-3 text-sm text-[#565656]">No players found.</li>}
        </ul>
      )}

      {picked.length > 0 && (
        <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
          {picked.map((player) => (
            <li key={player._id}>
              <button
                type="button"
                onClick={() => onPickedChange(picked.filter((p) => p._id !== player._id))}
                aria-label={`Remove ${player.name}`}
                className="cursor-pointer rounded-full bg-[#ECEAFF] px-3 py-1.5 text-xs font-semibold text-[#083F92]"
              >
                {player.name} ×
              </button>
            </li>
          ))}
        </ul>
      )}

      {editingIndex !== null && (
        <ChildProfileDialog
          // A coach's players go to the coach's own team.
          showTeam={false}
          onClose={() => setEditingIndex(null)}
          onSubmit={savePlayer}
          initialValue={editingIndex === -1 ? null : players[editingIndex]}
        />
      )}
    </>
  );
}
