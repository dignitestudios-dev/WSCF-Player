"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MY_TEAM_ROUTE } from "@/config/routes";
import { useMyTeamRequestQuery } from "@/features/team/api/team-request.queries";
import { TEAM_STATUS } from "@/features/team/team-status";
import { useActivePlayer } from "@/features/players/use-active-player";

/** Reminds a coach, on every dashboard page, that their team is not approved. */
export default function TeamStatusBanner() {
  const pathname = usePathname();
  const { isCoach } = useActivePlayer();
  const { data } = useMyTeamRequestQuery(isCoach);

  if (!isCoach || !data || data.status === "approved" || pathname === MY_TEAM_ROUTE) return null;
  const status = TEAM_STATUS[data.status];

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 pt-3 md:px-6 lg:px-0">
      <Link href={MY_TEAM_ROUTE} className={`flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[16px] px-4 py-3 text-sm ${status.badge}`}>
        <span className="font-semibold">{status.label}</span>
        <span className="min-w-0 flex-1">{status.message}</span>
        <span className="font-semibold underline">View</span>
      </Link>
    </div>
  );
}
