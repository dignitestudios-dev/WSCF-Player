import { cn } from "@/lib/utils";
import {
  RATING_HELP_EMAIL,
  ratingExplanation,
  type RatingSource,
} from "@/features/players/rating-info";

/**
 * Where a rating came from and who to write to if it looks wrong. Renders
 * nothing for ratings that need no explaining.
 */
export default function RatingNote({
  source,
  onDark = false,
  className,
}: {
  source?: RatingSource;
  /** For use on the blue panels. */
  onDark?: boolean;
  className?: string;
}) {
  const explanation = ratingExplanation(source);
  if (!explanation) return null;

  return (
    <p
      className={cn(
        "text-[13px] leading-[18px]",
        onDark ? "text-white/80" : "text-[#727272]",
        className,
      )}
    >
      <span className={cn("font-semibold", onDark ? "text-white" : "text-[#083F92]")}>
        {explanation.summary}.
      </span>{" "}
      {explanation.question}{" "}
      <a
        href={`mailto:${RATING_HELP_EMAIL}`}
        className={cn("underline underline-offset-2", onDark ? "text-white" : "text-[#083F92]")}
      >
        Email WSCF
      </a>
    </p>
  );
}
