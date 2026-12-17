// A code picked on a page with no coupon box, for the next box to apply.
const KEY = "pending-team-coupon";

export const savePendingCoupon = (code: string) => sessionStorage.setItem(KEY, code);
export const readPendingCoupon = () => sessionStorage.getItem(KEY);
export const clearPendingCoupon = () => sessionStorage.removeItem(KEY);
