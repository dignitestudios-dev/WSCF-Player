"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSetNewPasswordMutation } from "@/features/auth/api/auth.mutations";
import { setNewPasswordSchema } from "@/features/auth/schemas/set-new-password.schema";
import { AUTH_REDIRECT } from "@/config/routes";

export function useSetNewPassword() {
  const router = useRouter();
  const searchParams = useSearchParams();
  // The link in the reset email carries everything: the token is the proof,
  // so there is no email to pass along and no login to hold.
  const token = searchParams.get("token") ?? "";
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);

  const { mutate: updatePassword, isPending, error } = useSetNewPasswordMutation();

  const form = useForm<SetNewPasswordFields>({
    resolver: zodResolver(setNewPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  function onSubmit(data: SetNewPasswordFields) {
    if (!token) return;

    updatePassword(
      { password: data.password, confirmPassword: data.confirmPassword, token },
      {
        onSuccess: () => {
          setIsSuccessModalOpen(true);
        },
      }
    );
  }

  function closeSuccessModal() {
    setIsSuccessModalOpen(false);
  }

  function handleSuccessContinue() {
    setIsSuccessModalOpen(false);
    router.push(AUTH_REDIRECT);
  }

  return {
    form,
    onSubmit,
    isPending,
    hasToken: Boolean(token),
    error: error?.message ?? null,
    isSuccessModalOpen,
    closeSuccessModal,
    handleSuccessContinue,
  };
}
