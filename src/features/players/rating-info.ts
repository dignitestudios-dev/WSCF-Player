/** One place for how a rating is named, so every screen says the same thing. */

export const RATING_HELP_EMAIL = "info@wisconsinscholasticchess.org";

export type RatingStatus = "pending" | "assigned" | "unrated";

export type RatingSource =
  | "previous_year"
  | "new_player"
  | "needs_review"
  | "admin"
  | "tournament"
  | null;

export function formatRating(status?: RatingStatus, rating?: number) {
  if (status === "pending") return "Pending";
  if (status === "unrated") return "Unrated";
  return String(rating ?? 0);
}

/**
 * What a parent should know about where the rating came from, or null when
 * there is nothing to explain.
 */
export function ratingExplanation(source?: RatingSource) {
  if (source === "previous_year") {
    return {
      summary: "From last year's records",
      question: "Not correct?",
    };
  }
  if (source === "new_player" || source === "needs_review") {
    return {
      summary: "Starting as unrated",
      question: "Should there be a rating?",
    };
  }
  return null;
}
