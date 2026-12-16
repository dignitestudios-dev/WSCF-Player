import type { InputHTMLAttributes } from "react";
import PasswordInput from "@/components/ui/password-input";

export const coachInputClassName =
  "h-11 w-full rounded-[24px] border border-[#3D3775] bg-white px-4 text-sm text-[#181818] outline-none placeholder:text-[#181818]/60 focus:ring-2 focus:ring-[#083F92]/15";

/** A labelled input, used by coach signup and by editing a coach's details. */
export function CoachField({
  label,
  error,
  required,
  className,
  ...input
}: InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  required?: boolean;
}) {
  return (
    <label className={`flex w-full min-w-0 flex-col gap-1.5 ${className ?? ""}`}>
      <span className="text-sm font-medium leading-[19px] text-[#181818]">
        {label}
        {required && <span className="text-red-500">{" *"}</span>}
      </span>
      {input.type === "password" ? (
        <PasswordInput className={coachInputClassName} {...input} />
      ) : (
        <input className={coachInputClassName} {...input} />
      )}
      {error && <span className="text-xs text-red-600">{error}</span>}
    </label>
  );
}
