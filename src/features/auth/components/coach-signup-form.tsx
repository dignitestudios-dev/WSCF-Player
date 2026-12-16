"use client";

import Link from "next/link";
import { Controller } from "react-hook-form";
import CoachPlayersFields from "@/features/auth/components/coach-players-fields";
import TeamFields from "@/features/team/components/team-fields";
import { Loader2 } from "lucide-react";
import { MEMBER_LOGIN_ROUTE } from "@/config/routes";
import { SAFE_PLAY_POLICY_URL } from "@/config/links";
import { useCoachSignup } from "@/features/auth/hooks/use-coach-signup";
import { CoachField } from "@/features/auth/components/coach-fields";
import { formatPhone } from "@/features/auth/schemas/coach-signup.schema";

export default function CoachSignupForm() {
  const { form, onSubmit, isPending } = useCoachSignup();
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = form;

  return (
    <div className="flex w-full flex-col items-center">
      <div className="mb-6 flex w-full max-w-[520px] flex-col items-center gap-3 text-center">
        <h1 className="text-[28px] font-semibold leading-[38px] text-[#083F92]">
          Become a WSCF Coach / Chess Club Leader
        </h1>
        <p className="text-base font-medium leading-[22px] text-[#565656]">
          Create your coach account, choose your team and add your players.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="w-full max-w-[640px]" noValidate>
        <fieldset disabled={isPending} className="m-0 flex w-full flex-col gap-4 border-0 p-0">
          <h2 className="text-lg font-semibold leading-6 text-[#181818]">Your Details</h2>

          <CoachField label="Full Name" required maxLength={60} autoComplete="name" error={errors.name?.message} {...register("name")} />

          <div className="flex flex-col gap-3 sm:flex-row sm:gap-[22px]">
            <CoachField label="Email Address" required type="email" maxLength={254} autoComplete="email" error={errors.email?.message} {...register("email")} />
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

          <CoachField label="Street Address" required maxLength={50} autoComplete="street-address" error={errors.streetAddress?.message} {...register("streetAddress")} />

          <div className="flex flex-col gap-3 sm:flex-row sm:gap-[22px]">
            <CoachField label="City" required maxLength={30} autoComplete="address-level2" error={errors.city?.message} {...register("city")} />
            <CoachField label="Zip Code" required inputMode="numeric" maxLength={5} autoComplete="postal-code" error={errors.zipCode?.message} {...register("zipCode")} />
          </div>

          <CoachField label="Your Club / Team" maxLength={80} error={errors.clubName?.message} {...register("clubName")} />

          <h2 className="text-lg font-semibold leading-6 text-[#181818]">Your Team</h2>

          <Controller
            control={control}
            name="team"
            render={({ field }) => (
              <TeamFields value={field.value} onChange={field.onChange} errors={errors.team} />
            )}
          />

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

          <h2 className="text-lg font-semibold leading-6 text-[#181818]">Password</h2>

          <div className="flex flex-col gap-3 sm:flex-row sm:gap-[22px]">
            <CoachField label="Password" required type="password" maxLength={50} autoComplete="new-password" error={errors.password?.message} {...register("password")} />
            <CoachField label="Confirm Password" required type="password" maxLength={50} autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
          </div>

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

          <button
            type="submit"
            disabled={isPending}
            className="mt-2 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[24px] bg-[#083F92] text-base font-semibold text-white transition hover:bg-[#063275] disabled:opacity-50"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Create coach account
          </button>

          <p className="text-center text-sm text-[#565656]">
            Already have an account?{" "}
            <Link href={MEMBER_LOGIN_ROUTE} className="font-semibold text-[#083F92] underline">
              Sign in
            </Link>
          </p>
        </fieldset>
      </form>
    </div>
  );
}
