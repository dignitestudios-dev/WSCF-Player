"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import PlayerCard from "@/features/players/components/player-card";
import { useActivePlayer } from "@/features/players/use-active-player";
import PlayerSearch, { filterPlayers } from "@/features/players/components/player-search";
import { DEFAULT_REDIRECT } from "@/config/routes";
import { ADD_PLAYER_ROUTE } from "@/features/players/routes";
import { MAX_PLAYERS_PER_ACCOUNT } from "@/config/limits";

/**
 * Which of your children am I opening?
 *
 * Shown after signing in and after paying, but only when there is a genuine
 * choice: with one child the app selects them and moves straight on, so this
 * screen never appears.
 */
export default function SelectPlayerContent() {
  const router = useRouter();
  const {
    children,
    selectablePlayers,
    activePlayer,
    hasMultiplePlayers,
    isLoading,
    switchTo,
    isCoach,
  } = useActivePlayer();
  const [search, setSearch] = useState("");

  // Past the ceiling the tile is not offered, rather than leading to a refusal.
  const isAtPlayerLimit = !isCoach && children.length >= MAX_PLAYERS_PER_ACCOUNT;

  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Handing over is one-way and happens once.
  const hasHandedOver = useRef(false);

  useEffect(() => {
    if (activePlayer?._id) setSelectedId(activePlayer._id);
  }, [activePlayer?._id]);

  // With nothing to choose between there is no decision to make, so the only
  // child is selected and the screen hands straight over.
  //
  // It deliberately does NOT send anyone back to the record lookup. Both
  // screens redirecting at each other made them bounce: this one reads the
  // account while the lookup screen reads the child list, and until both
  // caches agree each is convinced the other should be showing. Ordering is
  // enforced in one place — the dashboard's guard — so every redirect here
  // only ever moves forward.
  useEffect(() => {
    if (isLoading || hasHandedOver.current) return;

    // Only one player they can actually open: nothing to choose, so open it.
    if (selectablePlayers.length === 1) {
      hasHandedOver.current = true;
      switchTo(selectablePlayers[0]._id);
      router.replace(DEFAULT_REDIRECT);
    }
  }, [isLoading, selectablePlayers, router, switchTo]);

  if (isLoading) {
    return (
      <div className="flex w-full flex-col gap-3">
        {[0, 1].map((key) => (
          <div
            key={key}
            className="h-[84px] w-full animate-pulse rounded-[24px] bg-[#F2F2F2]"
          />
        ))}
      </div>
    );
  }

  if (!hasMultiplePlayers) return null;

  const openDashboard = () => {
    if (!selectedId) return;
    switchTo(selectedId);
    router.replace(DEFAULT_REDIRECT);
  };

  return (
    <div className="flex w-full flex-col items-center">
      <div className="mb-6 flex w-full flex-col items-center gap-2 text-center">
        <h1 className="text-[28px] font-semibold leading-9 text-[#083F92]">
          Who are we opening?
        </h1>
        <p className="text-sm font-medium leading-5 text-[#565656]">
          Pick a player to continue. You can switch players at any time from
          the menu.
        </p>
      </div>

      <PlayerSearch count={children.length} value={search} onChange={setSearch} />

      <div className="flex w-full flex-col gap-3">
        {filterPlayers(children, search).map((player) => (
          <PlayerCard
            key={player._id}
            player={player}
            selected={player._id === selectedId}
            onSelect={() => setSelectedId(player._id)}
          />
        ))}
      </div>

      {/* Sticky so adding a player and Continue both stay in view however many
          players the list has. The dashed tile matches the switch-player dialog,
          and keeps this screen from being a dead end when a child is missing. */}
      <div className="sticky bottom-0 mt-4 flex w-full flex-col gap-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {!isAtPlayerLimit && (
          <button
            type="button"
            onClick={() => router.push(ADD_PLAYER_ROUTE)}
            className="flex w-full items-center justify-center gap-2 rounded-[24px] border border-dashed border-[#3D3775]/40 bg-[#F7F6FF] px-4 py-4 text-sm font-semibold text-[#083F92] transition-colors hover:border-[#3D3775] hover:bg-[#ECEAFF]"
          >
            <UserPlus className="h-4 w-4" />
            Add another player
          </button>
        )}
        <button
          type="button"
          onClick={openDashboard}
          disabled={!selectedId}
          className="h-12 w-full rounded-[24px] bg-[#083F92] text-sm font-semibold capitalize text-white shadow-[0px_4px_4px_rgba(61,55,117,0.25)] transition-colors hover:bg-[#063875] disabled:opacity-50"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
