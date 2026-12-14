import Link from "next/link";
import { UserPlus } from "lucide-react";
import { ADD_PLAYER_ROUTE } from "@/config/routes";

/** What a coach sees instead of a player's cards until they have a player. */
export default function CoachGettingStarted() {
  return (
    <div className="mb-8 flex flex-col items-start gap-4 rounded-[12px] bg-[#083F92] p-6 text-white md:flex-row md:items-center md:justify-between">
      <div className="min-w-0">
        <h2 className="text-[22px] font-semibold leading-[30px]">Add your first player</h2>
        <p className="mt-1 max-w-[620px] text-base leading-6 text-[#DFEBF9]">
          Your players&apos; memberships, ratings and tournaments appear here once you add them.
        </p>
      </div>
      <Link
        href={ADD_PLAYER_ROUTE}
        className="flex h-12 shrink-0 items-center gap-2 rounded-[24px] bg-white px-6 text-base font-semibold text-[#083F92] transition hover:bg-[#F7F6FF]"
      >
        <UserPlus className="h-5 w-5" aria-hidden />
        Add Player
      </Link>
    </div>
  );
}
