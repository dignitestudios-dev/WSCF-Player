"use client";

import { useState } from "react";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import Link from "next/link";
import { Controller, type FieldErrors, type FieldPath } from "react-hook-form";
import CoachPlayersFields from "@/features/auth/components/coach-players-fields";
import TeamFields from "@/features/team/components/team-fields";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";
import { AUTH_REDIRECT, MEMBER_LOGIN_ROUTE } from "@/config/routes";
import LoginBackButton from "@/features/auth/components/login-back-button";
import { SAFE_PLAY_POLICY_URL } from "@/config/links";
import { useCoachSignup } from "@/features/auth/hooks/use-coach-signup";
import { CoachField } from "@/features/auth/components/coach-fields";
import { formatPhone, type CoachSignupFormData } from "@/features/auth/schemas/coach-signup.schema";

type Field = FieldPath<CoachSignupFormData>;

/** Each step and the fields it has to get right before moving on. */
const STEPS: { title: string; fields: Field[] }[] = [
  { title: "Your details", fields: ["name", "email", "phone", "streetAddress", "city", "zipCode", "clubName", "password", "confirmPassword"] },
  { title: "Your team", fields: ["team"] },
  { title: "Players", fields: ["safePlayAccepted", "parentReleaseOnFile"] },
];
const LAST = STEPS.length - 1;

function Stepper({ step, onSelect }: { step: number; onSelect: (step: number) => void }) {
  return (
    <ol className="m-0 mb-6 flex w-full max-w-[640px] list-none items-start p-0">
      {STEPS.map(({ title }, index) => (
        <li key={title} className="relative flex flex-1 flex-col items-center">
          {index > 0 && (
            <span className={cn("absolute left-[calc(-50%+1.5rem)] right-[calc(50%+1.5rem)] top-[15px] h-0.5", index <= step ? "bg-[#083F92]" : "bg-[#DADADA]")} />
          )}
          <button
            type="button"
            // Only back: going forward has to pass the checks.
            disabled={index >= step}
            onClick={() => onSelect(index)}
            aria-current={index === step ? "step" : undefined}
            className="relative flex flex-col items-center gap-1 enabled:cursor-pointer"
          >
            <span
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border-2 text-sm font-semibold",
                index <= step ? "border-[#083F92] bg-[#083F92] text-white" : "border-[#DADADA] bg-white text-[#565656]",
              )}
            >
              {index < step ? <Check className="h-4 w-4" /> : index + 1}
            </span>
            <span className={cn("text-center text-xs font-semibold", index === step ? "text-[#083F92]" : "text-[#565656]")}>
              {title}
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

const stepClass = (active: boolean) => (active ? "flex flex-col gap-4" : "hidden");

export default function CoachSignupForm() {
  const { form, onSubmit, isPending, restored } = useCoachSignup();
  const {
    register,
    handleSubmit,
    control,
    trigger,
    formState: { errors },
  } = form;
  const [step, setStep] = useState(0);
  const [confirming, setConfirming] = useState<CoachSignupFormData | null>(null);

  const goTo = (next: number) => {
    setStep(next);
    window.scrollTo({ top: 0 });
    document.getElementById("coach-signup")?.scrollIntoView({ block: "start" });
  };

  // An error on an earlier step is hidden, so go back to where it is.
  const showFirstError = (invalid: FieldErrors<CoachSignupFormData>) => {
    const index = STEPS.findIndex(({ fields }) => fields.some((field) => field in invalid));
    if (index >= 0) goTo(index);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (step === LAST) return handleSubmit(setConfirming, showFirstError)(event);
    if (await trigger(STEPS[step].fields, { shouldFocus: true })) goTo(step + 1);
  };

  return (
    <div id="coach-signup" className="flex w-full flex-col items-center">
      <div className="mb-2 w-full">
        {step > 0 ? (
          <LoginBackButton onClick={() => goTo(step - 1)} />
        ) : (
          <LoginBackButton href={AUTH_REDIRECT} label="Main page" />
        )}
      </div>

      <div className="mb-6 flex w-full max-w-[520px] flex-col items-center gap-3 text-center">
        <h1 className="text-[28px] font-semibold leading-[38px] text-[#083F92]">
          Become a WSCF Coach / Chess Club Leader
        </h1>
        <p className="text-base font-medium leading-[22px] text-[#565656]">
          Create your coach account, choose your team and add your players.
        </p>
      </div>

      <Stepper step={step} onSelect={goTo} />

      {restored && step === 0 && (
        <p className="mb-4 w-full max-w-[640px] rounded-[16px] bg-[#083F92]/10 px-4 py-3 text-sm text-[#083F92]">
          Your details were kept. For your security, enter your password again.
        </p>
      )}

      <form onSubmit={submit} className="w-full max-w-[640px]" noValidate>
        <fieldset disabled={isPending} className="m-0 flex w-full flex-col gap-4 border-0 p-0">
          <div className={stepClass(step === 0)}>
          <h2 className="text-lg font-semibold leading-6 text-[#181818]">Your Details</h2>

          <CoachField label="Full Name" placeholder="John Doe" required maxLength={60} autoComplete="name" error={errors.name?.message} {...register("name")} />

          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3 sm:gap-x-[22px]">
            <CoachField label="Email Address" placeholder="john.doe@example.com" required type="email" maxLength={254} autoComplete="email" error={errors.email?.message} {...register("email")} />
            <CoachField
              label="Phone"
              required
              type="tel"
              maxLength={14}
              placeholder="(123) 456-7890"
              autoComplete="tel"
              error={errors.phone?.message}
              {...register("phone", {
                onChange: (event) => {
                  event.target.value = formatPhone(event.target.value);
                },
              })}
            />
          </div>

          <h2 className="text-lg font-semibold leading-6 text-[#181818]">Mailing Address</h2>

          <CoachField label="Street Address" placeholder="123 Main Street" required maxLength={50} autoComplete="street-address" error={errors.streetAddress?.message} {...register("streetAddress")} />

          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3 sm:gap-x-[22px]">
            <CoachField label="City" placeholder="Milwaukee" required maxLength={30} autoComplete="address-level2" error={errors.city?.message} {...register("city")} />
            <CoachField label="Zip Code" placeholder="53202" required inputMode="numeric" maxLength={5} autoComplete="postal-code" error={errors.zipCode?.message} {...register("zipCode")} />
          </div>

          <CoachField label="Your Club / Team" placeholder="e.g. Lincoln Chess Club" maxLength={80} error={errors.clubName?.message} {...register("clubName")} />


          <h2 className="text-lg font-semibold leading-6 text-[#181818]">Password</h2>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3 sm:gap-x-[22px]">
            <CoachField label="Password" placeholder="Enter a password" required type="password" maxLength={50} autoComplete="new-password" error={errors.password?.message} {...register("password")} />
            <CoachField label="Confirm Password" placeholder="Enter the password again" required type="password" maxLength={50} autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
          </div>
          </div>

          <div className={stepClass(step === 1)}>
          <h2 className="text-lg font-semibold leading-6 text-[#181818]">Your Team</h2>

          <Controller
            control={control}
            name="team"
            render={({ field }) => (
              <TeamFields value={field.value} onChange={field.onChange} errors={errors.team} />
            )}
          />

          </div>

          <div className={stepClass(step === 2)}>
          <h2 className="text-lg font-semibold leading-6 text-[#181818]">Your Players</h2>
          <Controller
            control={control}
            name="players"
            render={({ field: players }) => (
              <Controller
                control={control}
                name="picked"
                render={({ field: picked }) => (
                  <CoachPlayersFields
                    players={players.value}
                    onPlayersChange={players.onChange}
                    picked={picked.value}
                    onPickedChange={picked.onChange}
                  />
                )}
              />
            )}
          />

          </div>

          <div className={stepClass(step === LAST)}>
          <label className="flex cursor-pointer items-start gap-3 text-sm leading-[20px] text-[#181818]">
            <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#083F92]" {...register("safePlayAccepted")} />
            <span>
              I have read the{" "}
              <a
                href={SAFE_PLAY_POLICY_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#083F92] underline"
              >
                US Chess Safe Play Policy
              </a>
              <span className="text-red-500">{" *"}</span>
            </span>
          </label>
          {errors.safePlayAccepted && (
            <p className="text-xs text-red-600">{errors.safePlayAccepted.message}</p>
          )}

          <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm leading-[20px] text-[#181818]">
            <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-[#083F92]" {...register("parentReleaseOnFile")} />
            <span>
              Parent release on file
              <span className="text-red-500">{" *"}</span>
            </span>
          </label>
          {errors.parentReleaseOnFile && (
            <p className="text-xs text-red-600">{errors.parentReleaseOnFile.message}</p>
          )}

          </div>

          <div className="mt-2 flex gap-3">
            {step > 0 && (
              <button
                type="button"
                onClick={() => goTo(step - 1)}
                className="h-12 flex-1 cursor-pointer rounded-[24px] border border-[#3D3775] bg-white text-base font-semibold text-[#3D3775] hover:bg-[#F7F6FF]"
              >
                Back
              </button>
            )}
            <button
              type="submit"
              disabled={isPending}
              className="flex h-12 flex-[2] cursor-pointer items-center justify-center gap-2 rounded-[24px] bg-[#083F92] text-base font-semibold text-white transition hover:bg-[#063275] disabled:opacity-50"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {step === LAST ? "Create coach account" : "Continue"}
            </button>
          </div>

          <Link href={AUTH_REDIRECT} className="self-center text-sm font-semibold text-[#083F92] underline">
            Back to main page
          </Link>

          <p className="text-center text-sm text-[#565656]">
            Already have an account?{" "}
            <Link href={MEMBER_LOGIN_ROUTE} className="font-semibold text-[#083F92] underline">
              Sign in
            </Link>
          </p>
        </fieldset>
      </form>

      {confirming && (
        <ConfirmDialog
          title="Create coach account?"
          description={[
            `Your account is created and ${confirming.team.mode === "find" ? confirming.team.teamLabel : confirming.team.name.trim()} is sent to WSCF for approval.`,
            confirming.players.length
              ? `Next you pay the membership for ${confirming.players.length} new ${confirming.players.length === 1 ? "player" : "players"}.`
              : "",
          ].join(" ")}
          confirmText="Create account"
          isLoading={isPending}
          onConfirm={() => onSubmit(confirming, () => setConfirming(null))}
          onCancel={() => setConfirming(null)}
        />
      )}
    </div>
  );
}
