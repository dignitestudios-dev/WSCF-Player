"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  MEMBER_LOGIN_ROUTE,
  MEMBERSHIP_PAYMENT_ROUTE,
  VERIFY_EMAIL_PROMPT_ROUTE,
} from "@/config/routes";
import { useAppDispatch } from "@/store";
import { persistAuthSession } from "@/features/auth/utils/auth-session";
import { useCoachSignupMutation } from "@/features/auth/api/auth.mutations";
import {
  coachSignupSchema,
  type CoachSignupFormData,
} from "@/features/auth/schemas/coach-signup.schema";
import { emptyTeamDraft, toTeamProposal } from "@/features/team/schemas/team-draft.schema";
import { showApiErrorToast, showApiSuccessToast } from "@/lib/api-toast";

// Kept for this tab only, so a refresh does not empty the form. Never the passwords.
const DRAFT_KEY = "wscf_coach_signup_draft";

function readDraft(): Partial<CoachSignupFormData> | null {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "null");
  } catch {
    return null;
  }
}

function writeDraft(values: object) {
  const draft: Record<string, unknown> = { ...values };
  delete draft.password;
  delete draft.confirmPassword;
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {}
}

export function useCoachSignup() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { mutate: registerCoach, isPending, isSuccess } = useCoachSignupMutation();

  const form = useForm<CoachSignupFormData>({
    resolver: zodResolver(coachSignupSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      streetAddress: "",
      city: "",
      zipCode: "",
      clubName: "",
      team: emptyTeamDraft,
      players: [],
      picked: [],
      password: "",
      confirmPassword: "",
      safePlayAccepted: false,
      parentReleaseOnFile: false,
    },
  });

  const [restored, setRestored] = useState(false);
  const { setValue, watch, getValues } = form;

  // After mount, not as defaults: the server has no storage to render from.
  useEffect(() => {
    const draft = readDraft();
    // A draft saved before a field existed must not leave it undefined.
    if (draft?.team) draft.team = { ...emptyTeamDraft, ...draft.team };
    if (draft) {
      // setValue writes into the inputs already on screen.
      for (const [field, value] of Object.entries(draft)) {
        setValue(field as keyof CoachSignupFormData, value as never);
      }
      setRestored(Boolean(draft.name || draft.email));
    }
    const subscription = watch(() => writeDraft(getValues()));
    return () => subscription.unsubscribe();
  }, [setValue, watch, getValues]);

  function onSubmit(data: CoachSignupFormData, onFailed?: () => void) {
    registerCoach(
      {
        name: data.name,
        email: data.email,
        phone: data.phone,
        password: data.password,
        address: {
          streetAddress: data.streetAddress,
          city: data.city,
          zipCode: Number(data.zipCode),
        },
        ...(data.clubName ? { clubName: data.clubName } : {}),
        team: toTeamProposal(data.team),
        players: data.players.map((player) => ({
          firstName: player.firstName,
          lastName: player.lastName,
          gender: player.gender,
          grade: player.grade,
          dob: player.birthDate,
        })),
        pickedPlayerIds: data.picked.map((player) => player._id),
        safePlayAccepted: true,
        parentReleaseOnFile: true,
      },
      {
        onSuccess: (response) => {
          showApiSuccessToast(response, "Coach account created");
          try {
            sessionStorage.removeItem(DRAFT_KEY);
          } catch {}

          if (!response.accessToken || !response.user) {
            router.push(MEMBER_LOGIN_ROUTE);
            return;
          }

          persistAuthSession({
            user: response.user,
            accessToken: response.accessToken,
            dispatch,
          });
          // As for a parent, new players have to be paid for. Verifying the email is optional either way.
          router.push(data.players.length ? MEMBERSHIP_PAYMENT_ROUTE : VERIFY_EMAIL_PROMPT_ROUTE);
        },
        onError: (error) => {
          showApiErrorToast(error, "Registration failed. Please try again.");
          onFailed?.();
        },
      },
    );
  }

  return {
    form,
    onSubmit,
    // Success leaves the page, so stay busy until then.
    isPending: isPending || isSuccess,
    restored,
  };
}
