import { useQueries, useQuery } from "@tanstack/react-query";
import {
  getCoachCoupon,
  getPlayerCoupon,
  type PlayerCoupon,
} from "@/features/team/api/team-coupon.service";

export function useCoachCouponQuery() {
  return useQuery({ queryKey: ["teamCoupon", "coach"], queryFn: getCoachCoupon, staleTime: 0 });
}

/** The team codes these players may use, each listed once. */
export function usePlayerCoupons(playerIds: string[]): PlayerCoupon[] {
  const results = useQueries({
    queries: playerIds.map((id) => ({
      queryKey: ["teamCoupon", "player", id],
      queryFn: () => getPlayerCoupon(id),
      staleTime: 0,
    })),
  });
  const coupons = results.flatMap((result) => (result.data ? [result.data] : []));
  return [...new Map(coupons.map((coupon) => [coupon.code, coupon])).values()];
}
