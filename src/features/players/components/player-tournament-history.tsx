import { Trophy } from "lucide-react";
import { Card } from "@/components/ui/card";
import {
  InfiniteScrollFooter,
  type InfiniteScrollFooterProps,
} from "@/components/ui/infinite-scroll-footer";
import { ResultDocumentLinks } from "@/features/tournaments/components/result-document-links";

export interface PlayerTournamentRow {
  id: string;
  name: string;
  division: string;
  date: string;
  rating: number | string;
  ratingChange: number | null;
  place: number | string | null;
  hasResult: boolean;
  resultDocumentId: string | null;
}

function RatingChange({ change }: { change: number | null }) {
  if (change === null) return null;

  const tone =
    change > 0
      ? "bg-[#0F8B4C]/10 text-[#0B6E3C]"
      : change < 0
        ? "bg-[#B42318]/10 text-[#B42318]"
        : "bg-[#636363]/10 text-[#636363]";

  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone}`}>
      {change > 0 ? "+" : ""}
      {change}
    </span>
  );
}

function AwaitingResults() {
  return (
    <span className="inline-block whitespace-nowrap rounded-full bg-[#F1F1F6] px-3 py-1 text-xs font-semibold text-[#5C5C6B]">
      Awaiting results
    </span>
  );
}

/** What stands in the Results place when there is no document to open. */
function NoDocument({ hasResult }: { hasResult: boolean }) {
  return hasResult ? (
    <span className="text-[#8C8C8C]">-</span>
  ) : (
    <AwaitingResults />
  );
}

/**
 * A player's completed tournaments: a full-width table from md up, one card per
 * tournament on a phone.
 */
export function PlayerTournamentHistory({
  tournaments,
  totalItems,
  isError,
  onRetry,
  hasNextPage,
  isFetchingNextPage,
  isFetchNextPageError,
  fetchNextPage,
}: {
  tournaments: PlayerTournamentRow[];
  totalItems: number;
  isError: boolean;
  onRetry: () => void;
} & Pick<
  InfiniteScrollFooterProps,
  "hasNextPage" | "isFetchingNextPage" | "isFetchNextPageError" | "fetchNextPage"
>) {
  const isEmpty = !isError && tournaments.length === 0;

  return (
    <section aria-labelledby="tournament-history-heading">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3
          id="tournament-history-heading"
          className="text-[22px] font-bold leading-[30px] text-[#3D3775]"
        >
          Tournament History
        </h3>
        {totalItems > 0 ? (
          <p className="text-sm font-medium text-[#5C5C6B]">
            {totalItems} completed{" "}
            {totalItems === 1 ? "tournament" : "tournaments"}
          </p>
        ) : null}
      </div>

      {isError ? (
        <div role="alert" className="rounded-2xl bg-white px-5 py-10 text-center shadow-sm">
          <p className="text-sm text-[#4B4B5A]">
            The tournament history could not be loaded.
          </p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 inline-flex min-h-11 cursor-pointer items-center rounded-xl bg-[#083F92] px-5 text-sm font-semibold text-white"
          >
            Try again
          </button>
        </div>
      ) : null}

      {isEmpty ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl bg-white px-5 py-12 text-center shadow-sm">
          <Trophy aria-hidden="true" className="h-8 w-8 text-[#083F92]/40" />
          <p className="text-base font-semibold text-[#292D32]">
            No completed tournaments yet
          </p>
          <p className="text-sm text-[#6B6B78]">
            Tournaments appear here once they are completed.
          </p>
        </div>
      ) : null}

      {!isError && !isEmpty ? (
        <div>
          <div className="hidden overflow-x-auto rounded-2xl bg-white shadow-sm md:block">
            <table className="w-full border-collapse text-left text-[15px] text-[#151515]">
              <thead className="bg-[#083F92] text-sm text-white">
                <tr>
                  <th scope="col" className="px-5 py-3.5 font-semibold">Tournament</th>
                  <th scope="col" className="px-3 py-3.5 font-semibold">Division</th>
                  <th scope="col" className="px-3 py-3.5 font-semibold">Date</th>
                  <th scope="col" className="px-3 py-3.5 font-semibold">Rating</th>
                  <th scope="col" className="px-3 py-3.5 text-center font-semibold">Place</th>
                  <th scope="col" className="px-5 py-3.5 text-right font-semibold">Results</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6E6EF]">
                {tournaments.map((tournament) => (
                  <tr key={tournament.id} className="transition-colors hover:bg-[#F7F6FF]">
                    <th scope="row" className="w-full px-5 py-4 font-semibold">
                      <span className="line-clamp-2 break-words [overflow-wrap:anywhere]">
                        {tournament.name}
                      </span>
                    </th>
                    <td className="px-3 py-4 text-[#4B4B5A]">
                      <span className="block min-w-[120px] max-w-[220px] break-words [overflow-wrap:anywhere]">
                        {tournament.division}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-3 py-4 text-[#4B4B5A]">
                      {tournament.date}
                    </td>
                    <td className="whitespace-nowrap px-3 py-4">
                      <span className="flex items-center gap-2 font-semibold">
                        {tournament.rating}
                        <RatingChange change={tournament.ratingChange} />
                      </span>
                    </td>
                    <td className="px-3 py-4 text-center">{tournament.place ?? "-"}</td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end">
                        {tournament.resultDocumentId ? (
                          <ResultDocumentLinks
                            variant="row"
                            tournamentId={tournament.resultDocumentId}
                            tournamentName={tournament.name}
                          />
                        ) : (
                          <NoDocument hasResult={tournament.hasResult} />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="flex flex-col gap-3 md:hidden">
            {tournaments.map((tournament) => (
              <li key={tournament.id}>
                <Card className="rounded-2xl border-[#E4E4EC] bg-white p-4 shadow-none">
                  <p className="break-words text-base font-semibold leading-5 text-[#181818] [overflow-wrap:anywhere]">
                    {tournament.name}
                  </p>
                  <p className="mt-1 text-xs text-[#636363]">{tournament.date}</p>
                  <p className="mt-1 break-words text-xs text-[#636363] [overflow-wrap:anywhere]">
                    Division: <span className="font-semibold text-[#181818]">{tournament.division}</span>
                  </p>
                  <dl className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-[#F7F6FF] px-3 py-3 text-center">
                    <div>
                      <dt className="text-[11px] text-[#636363]">Rating</dt>
                      <dd className="flex flex-wrap items-center justify-center gap-1 text-sm font-semibold text-[#083F92]">
                        {tournament.rating}
                        <RatingChange change={tournament.ratingChange} />
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[11px] text-[#636363]">Place</dt>
                      <dd className="text-sm font-semibold text-[#083F92]">{tournament.place ?? "-"}</dd>
                    </div>
                  </dl>
                  {tournament.resultDocumentId ? (
                    <ResultDocumentLinks
                      variant="button"
                      className="mt-3"
                      tournamentId={tournament.resultDocumentId}
                      tournamentName={tournament.name}
                    />
                  ) : tournament.hasResult ? null : (
                    <div className="mt-3 text-center">
                      <AwaitingResults />
                    </div>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {!isError && (
        <InfiniteScrollFooter
          hasNextPage={hasNextPage}
          isFetchingNextPage={isFetchingNextPage}
          isFetchNextPageError={isFetchNextPageError}
          fetchNextPage={fetchNextPage}
          itemCount={tournaments.length}
          label="tournament"
        />
      )}
    </section>
  );
}
