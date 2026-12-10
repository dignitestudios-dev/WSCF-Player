"use client";

import { useState } from "react";
import { Download, Eye } from "lucide-react";
import { ResultDocumentDialog } from "@/features/tournaments/components/result-document-dialog";
import { getResultDocumentUrl } from "@/features/tournaments/result-document";
import { cn } from "@/lib/utils";

const VARIANTS = {
  // A wide table row: labelled buttons, icons alone where the table is narrow.
  row: {
    list: "flex items-center gap-2",
    link: "inline-flex h-9 min-w-9 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#083F92]/25 bg-white px-2.5 text-sm font-semibold text-[#083F92] transition-colors hover:bg-[#083F92]/10",
    label: "sr-only lg:not-sr-only",
  },
  // A table column of its own.
  icon: {
    list: "flex items-center gap-2",
    link: "inline-flex cursor-pointer h-9 w-9 items-center justify-center rounded-lg border border-[#083F92]/25 text-[#083F92] transition-colors hover:bg-[#083F92]/10",
    label: "sr-only",
  },
  // A phone card: full width, thumb-sized.
  button: {
    list: "grid grid-cols-2 gap-2",
    link: "inline-flex cursor-pointer min-h-11 items-center justify-center gap-2 rounded-xl border border-[#083F92]/25 text-sm font-semibold text-[#083F92] active:bg-[#083F92]/10",
    label: "",
  },
};

export function ResultDocumentLinks({
  tournamentId,
  tournamentName,
  variant,
  className,
}: {
  tournamentId: string;
  tournamentName: string;
  variant: keyof typeof VARIANTS;
  className?: string;
}) {
  const styles = VARIANTS[variant];
  const [isViewing, setIsViewing] = useState(false);

  return (
    <div className={cn(styles.list, className)}>
      <button
        type="button"
        onClick={() => setIsViewing(true)}
        aria-label={`View results for ${tournamentName}`}
        title="View results"
        className={styles.link}
      >
        <Eye aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        <span className={styles.label}>
          {variant === "row" ? "View" : "View results"}
        </span>
      </button>
      <a
        href={getResultDocumentUrl(tournamentId, { download: true })}
        aria-label={`Download results for ${tournamentName}`}
        title="Download results"
        className={styles.link}
      >
        <Download aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        <span className={styles.label}>Download</span>
      </a>
      {/* Mounted only once asked for, so a list of rows is not a list of dialogs. */}
      {isViewing ? (
        <ResultDocumentDialog
          open
          onOpenChange={setIsViewing}
          tournamentId={tournamentId}
          tournamentName={tournamentName}
        />
      ) : null}
    </div>
  );
}
