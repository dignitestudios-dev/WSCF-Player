"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { useRemoveChildMutation } from "@/features/players/api/children.queries";
import type { MembershipQuote } from "@/features/membership/api/membership.service";
import { showApiErrorToast, showApiSuccessToast } from "@/lib/api-toast";

type Player = MembershipQuote["players"][number];

/**
 * Every player being billed, one line each. All of them are paid for together;
 * one added by mistake can be taken off if the API marks it removable.
 */
export default function UnpaidPlayers({
  players,
  unitPrice,
  disabled,
  onRemoved,
}: {
  players: Player[];
  unitPrice: number;
  disabled?: boolean;
  onRemoved: () => void;
}) {
  const { mutate: removeChild, isPending } = useRemoveChildMutation();
  const [removing, setRemoving] = useState<Player | null>(null);

  const confirmRemove = () => {
    if (!removing) return;
    removeChild(removing._id, {
      onSuccess: (response) => {
        showApiSuccessToast(response, "Player removed");
        setRemoving(null);
        onRemoved();
      },
      onError: (error) => showApiErrorToast(error, "Could not remove the player."),
    });
  };

  return (
    <>
      <ul className="m-0 flex max-h-[320px] list-none flex-col gap-2 overflow-y-auto p-0">
        {players.map((player) => (
          <li key={player._id} className="flex items-center gap-2 text-xs text-[#181818]">
            <span className="min-w-0 flex-1 font-medium [overflow-wrap:anywhere]">{player.name}</span>
            <span className="shrink-0">${unitPrice.toFixed(2)}</span>
            {player.removable && (
              <button
                type="button"
                onClick={() => setRemoving(player)}
                disabled={disabled}
                aria-label={`Remove ${player.name}`}
                className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#B42318] hover:bg-[#FDECEA]"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </li>
        ))}
      </ul>

      {removing && (
        <ConfirmDialog
          title="Remove player"
          description={`Remove ${removing.name} from your account? Their profile is deleted and this cannot be undone.`}
          confirmText="Remove"
          tone="danger"
          isLoading={isPending}
          onConfirm={confirmRemove}
          onCancel={() => setRemoving(null)}
        />
      )}
    </>
  );
}
