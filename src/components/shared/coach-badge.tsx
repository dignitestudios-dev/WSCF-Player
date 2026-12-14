import { cn } from "@/utils/cn";

/** Marks a coach's account wherever its name is shown. */
export default function CoachBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center rounded-full bg-[#083F92]/10 px-2 py-0.5 text-[11px] font-semibold uppercase leading-4 tracking-wide text-[#083F92]",
        className,
      )}
    >
      Coach
    </span>
  );
}
