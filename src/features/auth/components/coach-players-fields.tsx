"use client";

import { useState } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { useQuery } from "@tanstack/react-query";
import { Search, UserPlus } from "lucide-react";
import SearchStatus from "@/components/ui/search-status";
import ChildProfileCard from "@/features/auth/components/child-profile-card";
import ChildProfileDialog from "@/features/auth/components/child-profile-dialog";
import type { ChildFormData } from "@/features/auth/schemas/child.schema";
import { getDirectory } from "@/features/players/api/players.service";
import { MAX_PLAYERS_PER_ACCOUNT } from "@/config/limits";

interface PickedPlayer {
  _id: string;
  name: string;
}

const box = "flex flex-col gap-3 rounded-[24px] border border-[#D8D4FF] bg-white p-4 sm:p-5";
const boxTitle = "text-base font-semibold leading-6 text-[#181818]";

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
  const search = useDebounce(term.trim());
  const waiting = search !== term.trim();
  const { data, isFetching, isError } = useQuery({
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
            <h3 className={boxTitle}>New players</h3>
            <p className="text-sm leading-5 text-[#565656]">Children who are not in WSCF yet. You create their profiles.</p>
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

        {players.length === 0 ? (
          <button
            type="button"
            onClick={() => setEditingIndex(-1)}
            className="flex w-full cursor-pointer flex-col items-center gap-2 rounded-[24px] border border-dashed border-[#3D3775]/40 bg-[#F7F6FF] px-4 py-6 text-center transition-colors hover:border-[#3D3775] hover:bg-[#ECEAFF]"
          >
            <UserPlus className="h-6 w-6 text-[#083F92]" />
            <span className="text-sm font-semibold text-[#083F92]">Add your first player</span>
          </button>
        ) : (
          players.map((player, index) => (
            <ChildProfileCard
              key={`${player.firstName}-${player.lastName}-${index}`}
              child={player}
              onEdit={() => setEditingIndex(index)}
              onRemove={() => onPlayersChange(players.filter((_, i) => i !== index))}
            />
          ))
        )}
      </section>

      <section className={box}>
        <div>
          <h3 className={boxTitle}>Players already in WSCF</h3>
          <p className="text-sm leading-5 text-[#565656]">
            Already have a WSCF profile? Search and select them. Do not add them again as new.
          </p>
        </div>

        <label className="relative block">
          <span className="sr-only">Search players by name or member ID</span>
          <Search className="pointer-events-none absolute left-4 top-3.5 h-4 w-4 text-[#565656]" />
          <input
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            // Enter here means "search", never "go to the next step".
            onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
            placeholder="Search by name or member ID"
            className="h-11 w-full rounded-[24px] border border-[#3D3775] bg-white pl-11 pr-4 text-sm outline-none focus:ring-2 focus:ring-[#083F92]/15"
          />
        </label>

        {term.trim().length >= 2 && (
          <ul className="m-0 max-h-[260px] list-none overflow-y-auto p-0">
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
                      {isPicked ? "Selected" : "On another team"}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPickedChange([...picked, { _id: player._id, name: player.name }])}
                      className="shrink-0 cursor-pointer rounded-full border border-[#083F92] px-4 py-2 text-xs font-semibold text-[#083F92] hover:bg-[#083F92]/10"
                    >
                      Select
                    </button>
                  )}
                </li>
              );
            })}
            <li>
              <SearchStatus isFetching={waiting || isFetching} isError={isError} isEmpty={found.length === 0} emptyText="No players found." />
            </li>
          </ul>
        )}

        {picked.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-sm font-semibold text-[#181818]">Selected ({picked.length})</p>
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
          </div>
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
          onClose={() => setEditingIndex(null)}
          onSubmit={savePlayer}
          initialValue={editingIndex === -1 ? null : players[editingIndex]}
        />
      )}
    </>
  );
}
