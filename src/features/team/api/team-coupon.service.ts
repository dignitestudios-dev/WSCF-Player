import axiosInstance from "@/lib/axios";

export interface CoachCoupon {
  status: "none" | "requested" | "issued" | "declined";
  code: string | null;
  /** False when the code is switched off, expired or used up. */
  usable: boolean;
  reason: string | null;
}

export interface PlayerCoupon {
  code: string;
  teamLabel: string;
}

export async function getCoachCoupon(): Promise<CoachCoupon> {
  const { data } = await axiosInstance.get("/team-coupon");
  return data.data;
}

export async function requestCoupon() {
  const { data } = await axiosInstance.post("/team-coupon/request");
  return data;
}

export async function getPlayerCoupon(playerId: string): Promise<PlayerCoupon | null> {
  const { data } = await axiosInstance.get(`/team-coupon/player/${playerId}`);
  return data.data.coupon;
}
