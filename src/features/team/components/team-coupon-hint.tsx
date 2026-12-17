"use client";

import { TicketPercent } from "lucide-react";
import CopyButton from "@/components/ui/copy-button";
import { usePlayerCoupons } from "@/features/team/api/team-coupon.queries";

/** Shows the team's coupon code to a player on that team. They type it in themselves. */
export default function TeamCouponHint({ playerIds }: { playerIds: string[] }) {
  const coupons = usePlayerCoupons(playerIds);
  if (coupons.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {coupons.map((coupon) => (
        <p
          key={coupon.code}
          className="flex items-center gap-2 rounded-[16px] bg-[#EDF9F2] px-4 py-3 text-sm text-[#0F5132]"
        >
          <TicketPercent className="h-4 w-4 shrink-0" />
          <span className="min-w-0 [overflow-wrap:anywhere]">
            Team code for {coupon.teamLabel}:{" "}
            <span className="select-all font-mono text-base font-semibold">{coupon.code}</span>
          </span>
          <CopyButton value={coupon.code} label={`Copy code for ${coupon.teamLabel}`} className="ml-auto" />
        </p>
      ))}
    </div>
  );
}
