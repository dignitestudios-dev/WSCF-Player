/** A search box for a long roster; a family's short list does not get one. */
const SEARCH_FROM = 8;

export function filterPlayers<T extends { firstName?: string; lastName?: string; name?: string }>(
  players: T[],
  search: string,
) {
  const term = search.trim().toLowerCase();
  if (!term) return players;
  return players.filter((player) =>
    (player.name || `${player.firstName ?? ""} ${player.lastName ?? ""}`).toLowerCase().includes(term),
  );
}

export default function PlayerSearch({
  count,
  value,
  onChange,
}: {
  count: number;
  value: string;
  onChange: (value: string) => void;
}) {
  if (count <= SEARCH_FROM) return null;

  return (
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="Search players"
      aria-label="Search players"
      className="mb-3 h-11 w-full shrink-0 rounded-[24px] border border-[#3D3775] bg-white px-4 text-sm text-[#181818] outline-none focus:ring-2 focus:ring-[#083F92]/15"
    />
  );
}
