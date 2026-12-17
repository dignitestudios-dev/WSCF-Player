"use client";

import {
  ExistingPlayerDetails,
  ExistingPlayerMatches,
  type ExistingPlayers,
} from "@/features/team/components/existing-players";
import type { FoundPlayer } from "@/features/team/api/team-roster.service";
import { useState } from "react";
import { useForm, useWatch, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  childSchema,
  type ChildFormData,
} from "@/features/auth/schemas/child.schema";
import {
  parseCalendarDate,
  toCalendarDateString,
} from "@/lib/calendar-date";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogDescription,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import { useTeamOptionsQuery } from "@/features/team/api/team-roster.queries";

const inputClassName =
  "h-11 w-full rounded-[24px] border border-[#3D3775] bg-white px-4 text-sm text-[#181818] outline-none placeholder:text-[#181818]/60 focus:ring-2 focus:ring-[#083F92]/15";

function RequiredMark() {
  return <span className="text-red-500">{" *"}</span>;
}

/**
 * The window a player's birth date can fall in: at least 4 years old, at most
 * 21. Shared by the picker and the schema so they cannot disagree.
 */
const YEAR_RANGE = (() => {
  const latest = new Date();
  latest.setFullYear(latest.getFullYear() - 4);

  const earliest = new Date();
  earliest.setFullYear(earliest.getFullYear() - 21);

  return { earliest, latest };
})();

const EMPTY_CHILD: ChildFormData = {
  firstName: "",
  lastName: "",
  gender: "" as ChildFormData["gender"],
  birthDate: "",
  grade: "",
  teamId: "",
};

// Base UI needs a real value for "none"; it is stored as an empty string.
const NO_TEAM = "none";

/**
 * Adds or edits one player on the account. `initialValue` set means editing.
 *
 * Mounted only while it is open — the caller renders it conditionally.
 *
 * That is what keeps the form honest. Holding it mounted and resetting on an
 * `open` prop meant the reset re-ran whenever `initialValue` arrived as a new
 * object, which it does on every render when it comes from a watched array —
 * wiping whatever had just been typed and reporting the fields as empty.
 * Mounting fresh gives each open its own state with nothing to re-sync.
 */
export default function ChildProfileDialog({
  onClose,
  onSubmit,
  initialValue,
  isSaving = false,
  showTeam = true,
  existing,
}: {
  onClose: () => void;
  onSubmit: (child: ChildFormData) => void;
  initialValue?: ChildFormData | null;
  isSaving?: boolean;
  showTeam?: boolean;
  /** A coach's form also finds players already in WSCF. */
  existing?: ExistingPlayers;
}) {
  const [isDateOpen, setIsDateOpen] = useState(false);
  const { data: teams = [] } = useTeamOptionsQuery(showTeam);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<ChildFormData>({
    resolver: zodResolver(childSchema),
    defaultValues: initialValue || EMPTY_CHILD,
  });

  const [viewing, setViewing] = useState<FoundPlayer | null>(null);
  const [firstName, lastName] = useWatch({ control, name: ["firstName", "lastName"] });
  const nameTyped = [firstName, lastName].map((part) => part?.trim()).filter(Boolean).join(" ");

  const submit = (data: ChildFormData) => {
    onSubmit(data);
    onClose();
  };

  return (
    // Mounted by its parent only while open. It is drawn in a portal, so it is
    // not inside the signup <form> in the DOM: Enter in a field cannot submit
    // the outer form, which is what the "div, not a form" note below guards.
    <ResponsiveDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <ResponsiveDialogContent
        className="flex max-w-[560px] flex-col gap-0 rounded-[24px] bg-white p-6 sm:p-8"
        mobileClassName="pt-1"
      >
        <div className="mb-6 flex flex-col gap-1">
          <ResponsiveDialogTitle className="text-xl font-semibold leading-7 text-[#083F92]">
            {initialValue ? "Edit Player" : "Add Player Profile"}
          </ResponsiveDialogTitle>
          <ResponsiveDialogDescription className="text-sm leading-5 text-[#565656]">
            {existing
              ? "Start typing the name. If the player is already in WSCF, select them; otherwise fill in their details."
              : "Enter your child's details. Each player gets their own membership."}
          </ResponsiveDialogDescription>
        </div>

        {viewing && existing ? (
          <div className="flex flex-col gap-4">
            <ExistingPlayerDetails player={viewing} />
            {!existing.onPick && <p className="text-sm text-[#92400E]">{existing.unavailableNote}</p>}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="h-12 w-full cursor-pointer rounded-[24px] border border-[#3D3775] bg-white text-sm font-semibold text-[#3D3775] hover:bg-[#F7F6FF]"
              >
                Back
              </button>
              {existing.onPick && (
                <button
                  type="button"
                  onClick={() => {
                    existing.onPick?.(viewing);
                    onClose();
                  }}
                  className="h-12 w-full cursor-pointer rounded-[24px] bg-[#083F92] text-sm font-semibold text-white hover:bg-[#063875]"
                >
                  Add this player
                </button>
              )}
            </div>
          </div>
        ) : null}

        {/* Nested inside the signup form, so this is a div, not a <form>:
            a form inside a form submits the outer one. Hidden rather than
            removed while viewing, so what was typed is still there. */}
        <div className={viewing ? "hidden" : "flex flex-col gap-4"}>
          <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
            <div className="flex w-full flex-col gap-1.5">
              <label
                htmlFor="child-firstName"
                className="text-sm font-medium capitalize leading-[19px] text-[#181818]"
              >
                First Name
                <RequiredMark />
              </label>
              <input
                id="child-firstName"
                placeholder="John"
                maxLength={30}
                className={inputClassName}
                {...register("firstName")}
              />
              {errors.firstName && (
                <p className="mt-0.5 text-xs text-red-600">
                  {errors.firstName.message}
                </p>
              )}
            </div>

            <div className="flex w-full flex-col gap-1.5">
              <label
                htmlFor="child-lastName"
                className="text-sm font-medium capitalize leading-[19px] text-[#181818]"
              >
                Last Name
                <RequiredMark />
              </label>
              <input
                id="child-lastName"
                placeholder="Doe"
                maxLength={30}
                className={inputClassName}
                {...register("lastName")}
              />
              {errors.lastName && (
                <p className="mt-0.5 text-xs text-red-600">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          {existing && !initialValue && (
            <ExistingPlayerMatches term={nameTyped} existing={existing} onView={setViewing} />
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
            <div className="flex w-full flex-col gap-1.5">
              <label
                htmlFor="child-gender"
                className="text-sm font-medium capitalize leading-[19px] text-[#181818]"
              >
                Gender
                <RequiredMark />
              </label>
              <Controller
                control={control}
                name="gender"
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || ""}
                  >
                    <SelectTrigger id="child-gender" className={inputClassName}>
                      <SelectValue placeholder="Select Gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.gender && (
                <p className="mt-0.5 text-xs text-red-600">
                  {errors.gender.message as string}
                </p>
              )}
            </div>

            <div className="flex w-full flex-col gap-1.5">
              <label
                htmlFor="child-grade"
                className="text-sm font-medium capitalize leading-[19px] text-[#181818]"
              >
                Grade
                <RequiredMark />
              </label>
              <Controller
                control={control}
                name="grade"
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value || ""}
                  >
                    <SelectTrigger id="child-grade" className={inputClassName}>
                      <SelectValue placeholder="Select Grade" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="K">K</SelectItem>
                      {Array.from({ length: 12 }, (_, i) => String(i + 1)).map(
                        (g) => (
                          <SelectItem key={g} value={g}>
                            {g}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.grade && (
                <p className="mt-0.5 text-xs text-red-600">
                  {errors.grade.message as string}
                </p>
              )}
            </div>
          </div>

          <div className="flex w-full flex-col gap-1.5">
            <label
              htmlFor="child-birthDate"
              className="text-sm font-medium capitalize leading-[19px] text-[#181818]"
            >
              Birth Date
              <RequiredMark />
            </label>
            <Controller
              name="birthDate"
              control={control}
              render={({ field }) => (
                <Popover open={isDateOpen} onOpenChange={setIsDateOpen}>
                  <PopoverTrigger
                    onClick={() => setIsDateOpen(true)}
                    className={cn(
                      inputClassName,
                      "flex items-center justify-between text-left",
                      !field.value && "text-[#181818]/60",
                    )}
                  >
                    {field.value
                      ? format(parseCalendarDate(field.value)!, "PPP")
                      : "Select birth date"}
                    <CalendarIcon className="h-4 w-4 opacity-60" />
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    {/* Players are 4 to 21, so the year dropdown offers only
                        those years — the current year is never a valid birth
                        year for a player. */}
                    <Calendar
                      mode="single"
                      captionLayout="dropdown"
                      startMonth={YEAR_RANGE.earliest}
                      endMonth={YEAR_RANGE.latest}
                      defaultMonth={
                        parseCalendarDate(field.value) ?? YEAR_RANGE.latest
                      }
                      selected={parseCalendarDate(field.value) ?? undefined}
                      onSelect={(date) => {
                        field.onChange(toCalendarDateString(date));
                        setIsDateOpen(false);
                      }}
                      disabled={(date) =>
                        date > YEAR_RANGE.latest || date < YEAR_RANGE.earliest
                      }
                    />
                  </PopoverContent>
                </Popover>
              )}
            />
            {errors.birthDate && (
              <p className="mt-0.5 text-xs text-red-600">{errors.birthDate.message}</p>
            )}
          </div>

          {showTeam && teams.length > 0 && (
            <div className="flex w-full flex-col gap-1.5">
              <label htmlFor="child-team" className="text-sm font-medium leading-[19px] text-[#181818]">
                Team (optional)
              </label>
              <Controller
                control={control}
                name="teamId"
                render={({ field }) => (
                  <Select
                    onValueChange={(value) => field.onChange(value === NO_TEAM ? "" : value)}
                    value={field.value || NO_TEAM}
                  >
                    <SelectTrigger id="child-team" className={inputClassName}>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={NO_TEAM}>No team</SelectItem>
                      {teams.map((team) => (
                        <SelectItem key={team._id} value={team._id}>
                          {team.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              <p className="text-xs text-[#565656]">They join the team once their membership is paid.</p>
            </div>
          )}

          <div className="mt-2 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={onClose}
              className="h-12 w-full rounded-[24px] border border-[#3D3775] bg-white text-sm font-semibold capitalize text-[#3D3775] transition-colors hover:bg-[#F7F6FF]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isSaving}
              onClick={handleSubmit(submit)}
              className="h-12 w-full rounded-[24px] bg-[#083F92] text-sm font-semibold capitalize text-white shadow-[0px_4px_4px_rgba(61,55,117,0.25)] transition-colors hover:bg-[#063875] disabled:opacity-60"
            >
              {isSaving
                ? "Saving..."
                : initialValue
                  ? "Save Player"
                  : "Add Player"}
            </button>
          </div>
        </div>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
