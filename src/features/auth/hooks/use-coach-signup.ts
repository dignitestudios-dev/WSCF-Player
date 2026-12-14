"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { MEMBER_LOGIN_ROUTE, VERIFY_EMAIL_PROMPT_ROUTE } from "@/config/routes";
import { useAppDispatch } from "@/store";
import { persistAuthSession } from "@/features/auth/utils/auth-session";
import { useCoachSignupMutation } from "@/features/auth/api/auth.mutations";
import {
  coachSignupSchema,
  type CoachSignupFormData,
} from "@/features/auth/schemas/coach-signup.schema";
import { showApiErrorToast, showApiSuccessToast } from "@/lib/api-toast";

export function useCoachSignup() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { mutate: registerCoach, isPending } = useCoachSignupMutation();
  const [showPassword, setShowPassword] = useState(false);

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
          // Verifying is optional; that screen leads on to the dashboard.
          router.push(VERIFY_EMAIL_PROMPT_ROUTE);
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
    showPassword,
    togglePassword: () => setShowPassword((value) => !value),
  };
}
