"use client";

import { TicketPercent } from "lucide-react";
import CopyButton from "@/components/ui/copy-button";
import { usePlayerCoupons } from "@/features/team/api/team-coupon.queries";

/** Shows the team's coupon code to a player on that team, with a button to use it. */
export default function TeamCouponHint({
  playerIds,
  onApply,
  applyLabel = "Apply",
  disabled = false,
}: {
  playerIds: string[];
  onApply: (code: string) => void;
  applyLabel?: string;
  disabled?: boolean;
}) {
  const coupons = usePlayerCoupons(playerIds);
  if (coupons.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {coupons.map((coupon) => (
        <p
          key={coupon.code}
          className="flex flex-wrap items-center gap-2 rounded-[16px] bg-[#EDF9F2] px-4 py-3 text-sm text-[#0F5132]"
        >
          <TicketPercent className="h-4 w-4 shrink-0" />
          <span className="min-w-0 [overflow-wrap:anywhere]">
            Team code for {coupon.teamLabel}:{" "}
            <span className="select-all font-mono text-base font-semibold">{coupon.code}</span>
          </span>
          <CopyButton value={coupon.code} label={`Copy code for ${coupon.teamLabel}`} className="ml-auto" />
          <button
            type="button"
            onClick={() => onApply(coupon.code)}
            disabled={disabled}
            className="shrink-0 cursor-pointer rounded-full bg-[#0F8B4C] px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {applyLabel}
          </button>
        </p>
      ))}
    </div>
  );
}
