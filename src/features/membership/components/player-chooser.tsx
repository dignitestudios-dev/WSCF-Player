"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { useRemoveChildMutation } from "@/features/players/api/children.queries";
import type { MembershipQuote } from "@/features/membership/api/membership.service";
import { showApiErrorToast, showApiSuccessToast } from "@/lib/api-toast";

/** Past this many, finding one by eye stops being reasonable. */
const SEARCH_FROM = 8;

type Player = MembershipQuote["players"][number];

/**
 * A coach's unpaid players, to pick whom to pay for. Everyone starts ticked;
 * what is tracked is who was unticked, so a newly added player is included.
 */
export default function PlayerChooser({
  players,
  unitPrice,
  excluded,
  onChange,
  disabled,
}: {
  players: Player[];
  unitPrice: number;
  excluded: string[];
  onChange: (excluded: string[]) => void;
  disabled?: boolean;
}) {
  const queryClient = useQueryClient();
  const { mutate: removeChild, isPending: isRemoving } = useRemoveChildMutation();
  const [search, setSearch] = useState("");
  const [removing, setRemoving] = useState<Player | null>(null);

  const term = search.trim().toLowerCase();
  const shown = term
    ? players.filter((player) => player.name.toLowerCase().includes(term))
    : players;

  const toggle = (id: string) =>
    onChange(excluded.includes(id) ? excluded.filter((item) => item !== id) : [...excluded, id]);

  const confirmRemove = () => {
    if (!removing) return;
    removeChild(removing._id, {
      onSuccess: (response) => {
        showApiSuccessToast(response, "Player removed");
        queryClient.invalidateQueries({ queryKey: ["membership"] });
        setRemoving(null);
      },
      onError: (error) => showApiErrorToast(error, "Could not remove the player."),
    });
  };

  return (
    <div className="flex flex-col gap-3">
      {players.length > SEARCH_FROM && (
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search players"
          aria-label="Search players"
          className="h-10 w-full rounded-[24px] border border-[#3D3775] bg-white px-4 text-sm text-[#181818] outline-none focus:ring-2 focus:ring-[#083F92]/15"
        />
      )}

      <div className="flex gap-4 text-xs font-semibold text-[#083F92]">
        <button type="button" disabled={disabled} onClick={() => onChange([])} className="cursor-pointer underline">
          Select all
        </button>
        <button type="button" disabled={disabled} onClick={() => onChange(players.map((player) => player._id))} className="cursor-pointer underline">
          Select none
        </button>
      </div>

      <ul className="m-0 flex max-h-[320px] list-none flex-col gap-2 overflow-y-auto p-0">
        {shown.map((player) => (
          <li key={player._id} className="flex items-center gap-2">
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 text-sm text-[#181818]">
              <input
                type="checkbox"
                checked={!excluded.includes(player._id)}
                onChange={() => toggle(player._id)}
                disabled={disabled}
                className="h-5 w-5 shrink-0 accent-[#083F92]"
              />
              <span className="min-w-0 flex-1 break-words [overflow-wrap:anywhere]">{player.name}</span>
              <span className="shrink-0">${unitPrice.toFixed(2)}</span>
            </label>
            {player.removable ? (
              <button
                type="button"
                onClick={() => setRemoving(player)}
                disabled={disabled}
                aria-label={`Remove ${player.name}`}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#B42318] hover:bg-[#FDECEA]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            ) : (
              <span className="w-8 shrink-0" />
            )}
          </li>
        ))}
        {shown.length === 0 && <li className="text-sm text-[#565656]">No player matches.</li>}
      </ul>

      {removing && (
        <ConfirmDialog
          title="Remove player"
          description={`Remove ${removing.name} from your account?`}
          confirmText="Remove"
          tone="danger"
          isLoading={isRemoving}
          onConfirm={confirmRemove}
          onCancel={() => setRemoving(null)}
        />
      )}
    </div>
  );
}
