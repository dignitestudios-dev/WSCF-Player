"use client";

import { useState } from "react";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import CopyButton from "@/components/ui/copy-button";
import { Skeleton } from "@/components/ui/skeleton";
import { useRequestCouponMutation } from "@/features/team/api/team-coupon.mutations";
import { useCoachCouponQuery } from "@/features/team/api/team-coupon.queries";
import { showApiErrorToast, showApiSuccessToast } from "@/lib/api-toast";

/** The coach's view of the team code: request it, wait, or read it. */
export default function TeamCouponCard() {
  const { data, isLoading, isError } = useCoachCouponQuery();
  const request = useRequestCouponMutation();
  const [confirming, setConfirming] = useState(false);

  const send = () =>
    request.mutate(undefined, {
      onSuccess: (response) => showApiSuccessToast(response, "Request sent to WSCF"),
      onError: (error) => showApiErrorToast(error, "Could not send the request."),
      onSettled: () => setConfirming(false),
    });

  if (isLoading) return <Skeleton className="h-[120px] w-full rounded-[24px]" />;

  return (
    <section className="rounded-[24px] border border-[#DADADA] bg-white p-6">
      <h2 className="text-xl font-semibold text-[#083F92]">Team coupon code</h2>

      {isError || !data ? (
        <p className="mt-2 text-sm text-[#565656]">Could not load the code. Refresh the page to try again.</p>
      ) : data.status === "issued" ? (
        <>
          <div className="mt-2 flex items-center gap-3">
            <p className="select-all font-mono text-2xl font-semibold tracking-widest text-[#181818]">{data.code}</p>
            {data.code && <CopyButton value={data.code} label="Copy team coupon code" />}
          </div>
          <p className="mt-1 text-sm text-[#565656]">
            {data.usable
              ? "Your players see this code when they register and pay. It works only for players on your team."
              : "This code is not active at the moment. Contact WSCF."}
          </p>
        </>
      ) : data.status === "requested" ? (
        <p className="mt-2 text-sm text-[#565656]">Your request is waiting for WSCF.</p>
      ) : (
        <>
          {data.status === "declined" && (
            <p className="mt-2 rounded-[16px] bg-[#FDECEA] p-4 text-sm text-[#181818] [overflow-wrap:anywhere]">
              <span className="font-semibold">Declined: </span>
              {data.reason}
            </p>
          )}
          <p className="mt-2 text-sm text-[#565656]">Ask WSCF for a code your team&apos;s players can use.</p>
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={request.isPending}
            className="mt-3 cursor-pointer rounded-full bg-[#083F92] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {request.isPending ? "Sending..." : "Request coupon code"}
          </button>
        </>
      )}
      {confirming && (
        <ConfirmDialog
          title="Request a coupon code?"
          description="WSCF will review your request and issue a code that only your team's players can use. You will be emailed the decision."
          confirmText="Send request"
          isLoading={request.isPending}
          onConfirm={send}
          onCancel={() => setConfirming(false)}
        />
      )}
    </section>
  );
}
