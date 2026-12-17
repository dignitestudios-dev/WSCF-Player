"use client";

import SearchStatus from "@/components/ui/search-status";
import { useDebounce } from "@/hooks/use-debounce";
import { useExistingPlayersQuery } from "@/features/team/api/team-roster.queries";
import type { FoundPlayer } from "@/features/team/api/team-roster.service";

/** How a coach's add-player form looks for players already in WSCF. */
export interface ExistingPlayers {
  scope: "team" | "public";
  /** Already chosen here, so not offered again. */
  pickedIds?: string[];
  /** Adds the player. Left out where that is not possible yet. */
  onPick?: (player: FoundPlayer) => void;
  /** Said instead of the button when there is no onPick. */
  unavailableNote?: string;
}

const detailOf = (player: FoundPlayer) =>
  [
    player.grade && `Grade ${player.grade}`,
    player.membershipId && `ID ${player.membershipId}`,
    player.rating ? `Rating ${player.rating}` : null,
  ]
    .filter(Boolean)
    .join(" · ");

const unavailable = (player: FoundPlayer, pickedIds: string[]) => {
  if (pickedIds.includes(player._id)) return "Selected";
  if (player.state === "yours") return "On your team";
  return player.state === "taken" ? "On another team" : null;
};

/** Players whose name matches what is being typed. */
export function ExistingPlayerMatches({
  term,
  existing,
  onView,
}: {
  term: string;
  existing: ExistingPlayers;
  onView: (player: FoundPlayer) => void;
}) {
  const q = useDebounce(term);
  const { data = [], isFetching, isError } = useExistingPlayersQuery(existing.scope, q);
  if (term.length < 2) return null;
  const found = q.length >= 2 ? data : [];

  return (
    <div className="rounded-[16px] border border-[#D8D4FF] bg-[#F7F6FF] px-3 py-2">
      <p className="text-xs font-semibold text-[#083F92]">Already in WSCF? Select the player instead of adding them again.</p>
      <ul className="m-0 max-h-[180px] list-none overflow-y-auto p-0">
        {found.map((player) => {
          const reason = unavailable(player, existing.pickedIds ?? []);
          return (
            <li key={player._id} className="border-b border-[#DADADA]/60 last:border-0">
              <button
                type="button"
                disabled={Boolean(reason)}
                onClick={() => onView(player)}
                className="flex w-full cursor-pointer items-center gap-3 py-2 text-left disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-[#181818] [overflow-wrap:anywhere]">{player.name}</span>
                  <span className="block text-xs text-[#565656]">{detailOf(player)}</span>
                </span>
                <span className="shrink-0 text-xs font-semibold text-[#565656]">{reason ?? "View"}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <SearchStatus
        isFetching={q !== term || isFetching}
        isError={isError}
        isEmpty={found.length === 0}
        emptyText="No match. Carry on to add a new player."
      />
    </div>
  );
}

/** What is known about a player, read only, before adding them. */
export function ExistingPlayerDetails({ player }: { player: FoundPlayer }) {
  return (
    <dl className="m-0 grid grid-cols-2 gap-3 rounded-[16px] bg-[#F7F6FF] p-4">
      {[
        ["Name", player.name],
        ["Grade", player.grade || "Not set"],
        ["Member ID", player.membershipId || "None"],
        ["Rating", player.rating ? String(player.rating) : "Unrated"],
        ["Team", "Not on a team"],
      ].map(([label, value]) => (
        <div key={label} className="min-w-0">
          <dt className="text-xs font-medium text-[#083F92]">{label}</dt>
          <dd className="m-0 text-sm text-[#181818] [overflow-wrap:anywhere]">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
