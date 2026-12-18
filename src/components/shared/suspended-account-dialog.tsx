"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import {
  SUSPENDED_EVENT,
  clearSuspension,
  readSuspension,
  type SuspensionInfo,
} from "@/lib/suspension";

/**
 * Shown when an admin has suspended the account, whether the person was just
 * refused at sign-in or was already signed in. It states the reason and who to
 * write to.
 */
export default function SuspendedAccountDialog() {
  const [info, setInfo] = useState<SuspensionInfo | null>(null);

  useEffect(() => {
    // Read after mount: session storage does not exist on the server.
    setInfo(readSuspension());

    const onSuspended = (event: Event) =>
      setInfo((event as CustomEvent<SuspensionInfo>).detail);
    window.addEventListener(SUSPENDED_EVENT, onSuspended);
    return () => window.removeEventListener(SUSPENDED_EVENT, onSuspended);
  }, []);

  function close() {
    clearSuspension();
    setInfo(null);
  }

  return (
    <ResponsiveDialog open={Boolean(info)} onOpenChange={(open) => !open && close()}>
      {/* min-w-0 on every child: a grid child never shrinks below its longest word,
          so one long unbroken reason would stretch the whole dialog. */}
      <ResponsiveDialogContent
        className="overflow-x-hidden sm:max-w-[460px] [&>*]:min-w-0"
        mobileClassName="pt-1 overflow-x-hidden [&>*]:min-w-0"
      >
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle className="text-xl font-bold text-[#B42318]">
            Your account is suspended
          </ResponsiveDialogTitle>
          <ResponsiveDialogDescription className="mt-2 text-base text-[#181818]">
            A WSCF administrator has suspended this account, so you cannot use it for now.
          </ResponsiveDialogDescription>
        </ResponsiveDialogHeader>

        <div className="mt-2 max-h-[40vh] min-w-0 overflow-y-auto rounded-[16px] bg-[#FDECEA] p-4 text-sm leading-[22px] text-[#181818]">
          <p className="font-semibold">Reason</p>
          <p className="mt-1 whitespace-pre-wrap break-words [overflow-wrap:anywhere] [word-break:break-word]">
            {info?.reason || "No reason was recorded."}
          </p>
        </div>

        <p className="mt-3 break-words text-sm leading-[22px] text-[#181818] [overflow-wrap:anywhere]">
          To have access restored, write to{" "}
          <a
            href={`mailto:${info?.supportEmail ?? ""}`}
            className="font-semibold text-[#083F92] underline"
          >
            {info?.supportEmail}
          </a>
          .
        </p>

        <button
          type="button"
          onClick={close}
          className="mt-4 h-12 w-full cursor-pointer rounded-[24px] bg-[#083F92] text-base font-semibold text-white transition hover:bg-[#063275]"
        >
          Close
        </button>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
