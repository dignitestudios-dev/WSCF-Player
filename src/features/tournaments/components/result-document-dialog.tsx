"use client";

import dynamic from "next/dynamic";
import { Component } from "react";
import { Download, XIcon } from "lucide-react";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import {
  getResultDocumentContentUrl,
  getResultDocumentUrl,
} from "@/features/tournaments/result-document";

const ResultDocumentPages = dynamic(() => import("./result-document-pages"), {
  ssr: false,
  loading: () => <Skeleton className="mx-auto h-[70dvh] w-full max-w-[880px]" />,
});

/** A browser too old for the viewer should still be able to get the file. */
function Failure({ tournamentId }: { tournamentId: string }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
      <p className="text-sm text-[#4B4B5A]">
        The results could not be shown here.
      </p>
      <a
        href={getResultDocumentUrl(tournamentId, { download: true })}
        className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#083F92] px-5 text-sm font-semibold text-white"
      >
        <Download aria-hidden="true" className="h-4 w-4" />
        Download the PDF
      </a>
    </div>
  );
}

/** Catches the viewer's code failing to load or run, not just a bad file. */
class ViewerBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export function ResultDocumentDialog({
  open,
  onOpenChange,
  tournamentId,
  tournamentName,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tournamentId: string;
  tournamentName: string;
}) {
  const failure = <Failure tournamentId={tournamentId} />;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {/* The whole screen on a phone, a tall panel from md up. */}
      <DialogContent
        showCloseButton={false}
        className="flex h-dvh w-screen max-w-none flex-col gap-0 overflow-hidden rounded-none p-0 md:h-[92dvh] md:w-[min(960px,92vw)] md:max-w-none md:rounded-2xl"
      >
        <div className="flex shrink-0 items-center gap-2 border-b border-[#E4E4EC] bg-white px-3 pb-2 pt-[max(0.5rem,env(safe-area-inset-top))] md:px-5 md:py-3">
          <DialogTitle className="min-w-0 flex-1 truncate text-base font-semibold leading-6 text-[#083F92]">
            {tournamentName} results
          </DialogTitle>
          <a
            href={getResultDocumentUrl(tournamentId, { download: true })}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#083F92]/25 px-3 text-sm font-semibold text-[#083F92] hover:bg-[#083F92]/10"
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">Download</span>
          </a>
          <DialogClose
            aria-label="Close results"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#083F92] hover:bg-[#083F92]/10"
          >
            <XIcon aria-hidden="true" className="h-5 w-5" />
          </DialogClose>
        </div>

        <div
          data-pdf-scroll
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#F1F1F6] p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:p-5"
        >
          <ViewerBoundary fallback={failure}>
            <ResultDocumentPages
              url={getResultDocumentContentUrl(tournamentId)}
              failure={failure}
            />
          </ViewerBoundary>
        </div>
      </DialogContent>
    </Dialog>
  );
}
