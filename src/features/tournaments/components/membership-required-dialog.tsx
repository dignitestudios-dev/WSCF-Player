"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ADD_PLAYER_ROUTE, MEMBERSHIP_PAYMENT_ROUTE } from "@/config/routes";
import { useActivePlayer } from "@/features/players/use-active-player";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";

interface MembershipRequiredDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function MembershipRequiredDialog({
  open,
  onOpenChange,
}: MembershipRequiredDialogProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);
  // A coach with nobody yet has no membership to buy: they need a player first.
  const { hasPlayers } = useActivePlayer();

  // The payment page shows the combined bill and takes a coupon code.
  function handleConfirm() {
    setIsPending(true);
    router.push(hasPlayers ? MEMBERSHIP_PAYMENT_ROUTE : ADD_PLAYER_ROUTE);
  }

  return (
    <ResponsiveDialog open={open} onOpenChange={onOpenChange}>
      <ResponsiveDialogContent className="sm:max-w-[425px]" mobileClassName="pt-1">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle className="text-xl font-bold text-[#083F92]">
            {hasPlayers ? "Membership Required" : "Add a Player First"}
          </ResponsiveDialogTitle>
          <ResponsiveDialogDescription className="text-base text-[#181818] opacity-70 mt-2">
            {hasPlayers
              ? "Please buy or renew your membership to register for tournaments."
              : "Add a player to your account to register for tournaments."}
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>
        <div className="flex gap-3 mt-4">
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className="h-12 flex-1 rounded-[24px] bg-[#E7E7E8] text-base font-semibold capitalize leading-[22px] text-[#181818] disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isPending}
            className="h-12 flex-1 rounded-[24px] bg-[#083F92] text-base font-semibold capitalize leading-[22px] text-white shadow-[0px_4px_4px_rgba(61,55,117,0.25)] transition hover:bg-[#063275] disabled:opacity-50"
          >
            {isPending ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading
              </span>
            ) : (
              hasPlayers ? "Buy / Renew" : "Add Player"
            )}
          </button>
        </div>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
