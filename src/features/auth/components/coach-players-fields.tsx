"use client";

import { useState } from "react";
import { UserPlus } from "lucide-react";
import ChildProfileCard from "@/features/auth/components/child-profile-card";
import ChildProfileDialog from "@/features/auth/components/child-profile-dialog";
import type { ChildFormData } from "@/features/auth/schemas/child.schema";
import { MAX_PLAYERS_PER_ACCOUNT } from "@/config/limits";

interface PickedPlayer {
  _id: string;
  name: string;
}

const box = "flex flex-col gap-3 rounded-[24px] border border-[#D8D4FF] bg-white p-4 sm:p-5";
const boxTitle = "text-base font-semibold leading-6 text-[#181818]";

/**
 * The optional players step of coach signup: new players of the coach's own,
 * and players already in WSCF, both added through the one form.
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
  const savePlayer = (player: ChildFormData) =>
    onPlayersChange(
      editingIndex === -1
        ? [...players, player]
        : players.map((current, index) => (index === editingIndex ? player : current)),
    );

  const isAtPlayerLimit = players.length >= MAX_PLAYERS_PER_ACCOUNT;
  const total = players.length + picked.length;

  return (
    <>
      <p className="text-sm leading-5 text-[#565656]">
        This step is optional. Players join your team once WSCF approves it, and you can add more later.
      </p>

      <section className={box}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Under this width the button drops below instead of squeezing the text. */}
          <div className="min-w-0 flex-[1_1_200px]">
            <h3 className={boxTitle}>Players</h3>
            <p className="text-sm leading-5 text-[#565656]">
              Type a name to find players already in WSCF, or add a new one.
            </p>
          </div>
          {!isAtPlayerLimit && (
            <button
              type="button"
              onClick={() => setEditingIndex(-1)}
              className="flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-[24px] bg-[#083F92] px-5 text-sm font-semibold text-white shadow-[0px_4px_4px_rgba(61,55,117,0.25)] transition-colors hover:bg-[#063875]"
            >
              <UserPlus className="h-4 w-4" />
              Add Player
            </button>
          )}
        </div>

        {total === 0 && (
          <button
            type="button"
            onClick={() => setEditingIndex(-1)}
            className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-[24px] border border-dashed border-[#3D3775]/40 bg-[#F7F6FF] px-4 py-6 text-center transition-colors hover:border-[#3D3775] hover:bg-[#ECEAFF]"
          >
            <UserPlus className="h-6 w-6 text-[#083F92]" />
            <span className="text-sm font-semibold text-[#083F92]">Add your first player</span>
          </button>
        )}

        {players.map((player, index) => (
          <ChildProfileCard
            key={`${player.firstName}-${player.lastName}-${index}`}
            child={player}
            onEdit={() => setEditingIndex(index)}
            onRemove={() => onPlayersChange(players.filter((_, i) => i !== index))}
          />
        ))}

        {picked.length > 0 && (
          <ul className="m-0 flex list-none flex-col gap-2 p-0">
            {picked.map((player) => (
              <li key={player._id} className="flex items-center gap-3 rounded-[16px] border border-[#D8D4FF] px-4 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#181818] [overflow-wrap:anywhere]">{player.name}</span>
                  <span className="block text-xs text-[#565656]">Already in WSCF</span>
                </span>
                <button
                  type="button"
                  onClick={() => onPickedChange(picked.filter((p) => p._id !== player._id))}
                  aria-label={`Remove ${player.name}`}
                  className="shrink-0 cursor-pointer rounded-full bg-[#FDECEA] px-3 py-1.5 text-xs font-semibold text-[#B42318]"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {total > 0 && (
        <p className="text-sm font-semibold text-[#083F92]">
          {total} {total === 1 ? "player" : "players"} will join your team
          {players.length > 0 && ` (${players.length} new)`}.
        </p>
      )}

      {editingIndex !== null && (
        <ChildProfileDialog
          // A coach's players go to the coach's own team.
          showTeam={false}
          existing={{
            scope: "public",
            pickedIds: picked.map((player) => player._id),
            onPick: (player) => onPickedChange([...picked, { _id: player._id, name: player.name }]),
          }}
          onClose={() => setEditingIndex(null)}
          onSubmit={savePlayer}
          initialValue={editingIndex === -1 ? null : players[editingIndex]}
        />
      )}
    </>
  );
}
