"use client";

import { useMyTeamRequestQuery } from "@/features/team/api/team-request.queries";
import TeamCouponCard from "@/features/team/components/team-coupon-card";

/** The coach's team code, on the dashboard, once WSCF has approved the team. */
export default function CoachCouponCard() {
  const { data } = useMyTeamRequestQuery(true);
  // Asking before approval would only be refused.
  if (data?.status !== "approved") return null;

  return (
    <div className="mb-8 max-w-[736px]">
      <TeamCouponCard />
    </div>
  );
}
