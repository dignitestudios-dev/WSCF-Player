"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

/** A password box with the eye that shows what was typed. */
export default function PasswordInput({
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type">) {
  const [isVisible, setIsVisible] = useState(false);
  const Icon = isVisible ? Eye : EyeOff;

  return (
    <div className="relative w-full">
      <input {...props} type={isVisible ? "text" : "password"} className={`${className} pr-12`} />
      <button
        type="button"
        onClick={() => setIsVisible((value) => !value)}
        aria-label={isVisible ? "Hide password" : "Show password"}
        className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center text-[#181818]/40 transition-colors hover:text-[#181818]/70"
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}
