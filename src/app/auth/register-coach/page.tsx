import type { Metadata } from "next";
import { createPageMetadata } from "@/config/site-metadata";
import CoachSignupForm from "@/features/auth/components/coach-signup-form";
import LoginShell from "@/features/auth/components/login-shell";

export const metadata: Metadata = createPageMetadata("registerCoach");

export default function RegisterCoachPage() {
  return (
    <LoginShell
      contentMaxWidth="max-w-[640px]"
      contentClassName="justify-start pt-4 lg:pt-0"
      hideLogo
    >
      <CoachSignupForm />
    </LoginShell>
  );
}
