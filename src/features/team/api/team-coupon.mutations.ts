import { useMutation, useQueryClient } from "@tanstack/react-query";
import { requestCoupon } from "@/features/team/api/team-coupon.service";

export function useRequestCouponMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: requestCoupon,
    onSettled: () => queryClient.invalidateQueries({ queryKey: ["teamCoupon"] }),
  });
}
