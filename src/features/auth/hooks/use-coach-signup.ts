"use client";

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

export function useCoachSignup() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { mutate: registerCoach, isPending } = useCoachSignupMutation();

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
    },
  });

  function onSubmit(data: CoachSignupFormData) {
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
      },
      {
        onSuccess: (response) => {
          showApiSuccessToast(response, "Coach account created");

          if (!response.accessToken || !response.user) {
            router.push(MEMBER_LOGIN_ROUTE);
            return;
          }

          persistAuthSession({
            user: response.user,
            accessToken: response.accessToken,
            dispatch,
          });
          // As for a parent, new players lead to payment, which a coach may
          // leave for later. Verifying the email is optional either way.
          router.push(data.players.length ? MEMBERSHIP_PAYMENT_ROUTE : VERIFY_EMAIL_PROMPT_ROUTE);
        },
        onError: (error) => {
          showApiErrorToast(error, "Registration failed. Please try again.");
        },
      },
    );
  }

  return {
    form,
    onSubmit,
    isPending,
  };
}
