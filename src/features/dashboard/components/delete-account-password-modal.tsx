"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { setNewPasswordSchema } from "@/features/auth/schemas/set-new-password.schema";
import { useAuth } from "@/hooks/use-auth";
import { ResponsiveDialog, ResponsiveDialogContent } from "@/components/ui/responsive-dialog";
import PasswordInput from "@/components/ui/password-input";

interface DeleteAccountPasswordModalProps {
  onClose: () => void;
}

function PasswordField({
  id,
  label,
  error,
  register,
}: {
  id: keyof SetNewPasswordFields;
  label: string;
  error?: string;
  register: ReturnType<typeof useForm<SetNewPasswordFields>>["register"];
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-sm font-medium capitalize leading-[19px] text-[#181818]">
        {label}
      </label>
      <PasswordInput
        id={id}
        maxLength={50}
        className="h-11 w-full rounded-[24px] border border-[#3D3775] bg-white px-4 text-sm text-[#181818] outline-none focus:ring-2 focus:ring-[#083F92]/15"
        {...register(id)}
      />
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
    </div>
  );
}

export default function DeleteAccountPasswordModal({ onClose }: DeleteAccountPasswordModalProps) {
  const { logout } = useAuth();
  const [setShowPassword] = useState(false);
  const [setShowConfirmPassword] = useState(false);

  const form = useForm<SetNewPasswordFields>({
    resolver: zodResolver(setNewPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  function onSubmit() {
    logout();
  }

  return (
    <ResponsiveDialog open={true} onOpenChange={(open) => { if (!open) onClose(); }}>
      <ResponsiveDialogContent 
        showCloseButton={false}
        className="flex w-full max-w-[515px] flex-col gap-[26px] rounded-[12px] p-[60px] border-none shadow-[0px_4px_4px_rgba(0,0,0,0.25)] !outline-none"
        mobileClassName="gap-5"
        style={{
          background:
            "linear-gradient(0deg, rgba(61, 55, 117, 0.2) -11.33%, rgba(61, 55, 117, 0) 32.37%), #FFFFFF",
        }}
      >
        <h2
          id="delete-account-password-title"
          className="text-center text-2xl sm:text-[32px] font-bold capitalize leading-8 sm:leading-[43px] tracking-[-0.018em] text-[#181818]"
        >
          Add Password
        </h2>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-[33px]">
          <PasswordField
            id="password"
            label="Password"
            error={errors.password?.message}
            register={register}
          />

          <PasswordField
            id="confirmPassword"
            label="Confirm Password"
            error={errors.confirmPassword?.message}
            register={register}
          />

          <button
            type="submit"
            className="h-12 w-full rounded-[24px] bg-[#083F92] text-sm font-semibold capitalize text-white shadow-[0px_4px_4px_rgba(61,55,117,0.25)] transition-colors hover:bg-[#063875]"
          >
            Submit
          </button>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
