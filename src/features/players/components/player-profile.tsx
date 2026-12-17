"use client";

import { Suspense } from "react";
import { useRouter } from "next/navigation";
import { usePlayerProfile } from "@/features/players/hooks/use-player-profile";
import { Skeleton } from "@/components/ui/skeleton";
import { PlayerTournamentHistory } from "@/features/players/components/player-tournament-history";
import TeamCouponHint from "@/features/team/components/team-coupon-hint";
import { DASHBOARD_TOURNAMENTS_ROUTE } from "@/config/routes";
import { savePendingCoupon } from "@/features/team/pending-coupon";

function RatingStarIcon({ className }: { className?: string }) {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M10 1.5L12.163 7.26L18.5 7.635L13.75 11.74L15.326 18L10 14.635L4.674 18L6.25 11.74L1.5 7.635L7.837 7.26L10 1.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

function PlayerProfileContent() {
  const router = useRouter();
  const { player, isMine, isLoading, history } = usePlayerProfile();

  if (isLoading) {
    return (
      <div className="relative min-h-dvh overflow-hidden bg-[#F7F6FF]">
        <div className="relative mx-auto w-full max-w-[1240px] px-4 pb-10 pt-4 md:px-6 md:pb-16 md:pt-10 xl:px-0 xl:pt-[43px]">
          <Skeleton className="mb-[42px] h-[30px] w-24 rounded" />
          <Skeleton className="mb-[34px] h-[61px] w-96 rounded" />

          <div className="mb-8 flex flex-col gap-6 rounded-2xl bg-white p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between lg:p-8">
            <div className="flex w-full flex-col items-center gap-3 lg:items-start">
              <Skeleton className="h-[43px] w-64" />
              <Skeleton className="h-[52px] w-full max-w-[460px]" />
            </div>
            <Skeleton className="h-[120px] w-full shrink-0 rounded-2xl lg:w-[280px]" />
          </div>

          <Skeleton className="mb-3 h-[30px] w-56 rounded" />
          <div className="flex flex-col gap-3 rounded-2xl bg-white p-5">
            {[...Array(5)].map((_, i) => (
              <Skeleton key={i} className="h-12 w-full rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const stats = [
    { label: "USER ID", value: player.userId },
    { label: "Grade", value: player.grade },
    { label: "City", value: player.city },
    ...(isMine && player.dateOfBirth
      ? [{ label: "Date Of Birth", value: player.dateOfBirth }]
      : []),
    {
      label: "Team",
      value:
        player.team && player.team !== "-" && player.team !== "N/A"
          ? player.team
          : "Not assigned",
    },
  ];

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#F7F6FF]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(0deg, rgba(61, 55, 117, 0.2) -11.33%, rgba(61, 55, 117, 0) 32.37%)",
        }}
      />

      <div className="relative mx-auto w-full max-w-[1240px] px-4 pb-10 pt-4 md:px-6 md:pb-16 md:pt-10 xl:px-0 xl:pt-[43px]">
        <button
          type="button"
          onClick={() => router.back()}
          className="mb-3 inline-flex min-h-11 items-center gap-2 pr-3 text-base font-medium leading-6 text-[#083F92] transition-opacity hover:opacity-80 md:mb-[42px] md:gap-3 md:text-[22px] md:leading-[30px]"
        >
          <svg width="15" height="27" viewBox="0 0 15 27" fill="none" aria-hidden="true" className="h-5 w-3 md:h-[27px] md:w-[15px]">
            <path
              d="M13 2L2 13.5L13 25"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back
        </button>

        <h1 className="mb-5 text-3xl font-bold leading-10 text-[#083F92] md:mb-[34px] md:text-[45px] md:leading-[61px]">
          Player Rating Lookup
        </h1>

        {isMine && (
          <div className="mb-4 empty:hidden">
            <TeamCouponHint
              playerIds={[player.id]}
              applyLabel="Apply to a tournament"
              onApply={(code) => {
                savePendingCoupon(code);
                router.push(DASHBOARD_TOURNAMENTS_ROUTE);
              }}
            />
          </div>
        )}

        <div className="mb-8 flex flex-col gap-6 rounded-2xl bg-white p-5 shadow-sm md:p-6 lg:flex-row lg:items-center lg:justify-between lg:p-8">
          <div className="flex min-w-0 flex-1 flex-col items-center lg:items-start">
            <h2 className="max-w-full break-words text-center text-2xl font-semibold text-[#292D32] [overflow-wrap:anywhere] lg:text-left lg:text-[32px] lg:leading-[43px]">
              {player.name}
            </h2>

            <dl className="mt-4 grid w-full grid-cols-2 gap-2 lg:flex lg:w-auto lg:flex-wrap lg:gap-x-8 lg:gap-y-3">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className="flex min-w-0 flex-col items-center rounded-xl bg-[#F7F6FF] px-3 py-3 last:odd:col-span-2 lg:max-w-[200px] lg:items-start lg:rounded-none lg:bg-transparent lg:p-0"
                >
                  <dt className="text-sm font-medium leading-[19px] text-[#6B6B78]">{stat.label}</dt>
                  <dd className={`max-w-full break-words text-center text-lg font-semibold leading-8 [overflow-wrap:anywhere] lg:text-left lg:text-xl ${stat.value === "Not assigned" ? "text-gray-400" : "text-[#083F92]"}`}>
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative w-full shrink-0 overflow-hidden rounded-2xl bg-[#083F92] px-6 py-5 text-center text-white lg:w-[280px]">
            <RatingStarIcon className="absolute -bottom-6 -right-4 h-28 w-28 text-white/10" />
            <p className="text-sm font-medium text-white/80">Current Rating</p>
            <p className="mt-1 text-[40px] font-semibold leading-[50px]">
              {player.currentRating}
            </p>
          </div>
        </div>

        <PlayerTournamentHistory
          tournaments={player.tournaments}
          totalItems={history.totalItems}
          hasNextPage={history.hasNextPage}
          isFetchingNextPage={history.isFetchingNextPage}
          isFetchNextPageError={history.isFetchNextPageError}
          fetchNextPage={history.fetchNextPage}
          isError={history.isError}
          onRetry={history.retry}
        />
      </div>
    </div>
  );
}

export default function PlayerProfile() {
  return (
    <Suspense fallback={null}>
      <PlayerProfileContent />
    </Suspense>
  );
}
