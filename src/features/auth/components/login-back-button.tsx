"use client";

import Link from "next/link";
import { AUTH_REDIRECT } from "@/config/routes";

interface LoginBackButtonProps {
  href?: string;
  /** Stays on the page, for going back a step. */
  onClick?: () => void;
  label?: string;
}

export default function LoginBackButton({
  href = AUTH_REDIRECT,
  onClick,
  label = "Back",
}: LoginBackButtonProps) {
  // 44px high so a thumb can hit it; the desktop look is unchanged.
  const className =
    "inline-flex min-h-11 cursor-pointer items-center gap-2 pr-3 text-base font-medium text-[#083F92] transition-opacity hover:opacity-80 md:gap-3 md:pr-0 md:text-lg";
  const content = (
    <>
      <svg width="15" height="27" viewBox="0 0 15 27" fill="none" aria-hidden="true" className="h-5 w-3 md:h-[27px] md:w-[15px]">
        <path
          d="M13 2L2 13.5L13 25"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {label}
    </>
  );

  return onClick ? (
    <button type="button" onClick={onClick} className={className}>
      {content}
    </button>
  ) : (
    <Link href={href} className={className}>
      {content}
    </Link>
  );
}
