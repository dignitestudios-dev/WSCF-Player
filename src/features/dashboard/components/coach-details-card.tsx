"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import CoachBadge from "@/components/shared/coach-badge";
import {
  ResponsiveDialog,
  ResponsiveDialogContent,
  ResponsiveDialogHeader,
  ResponsiveDialogTitle,
} from "@/components/ui/responsive-dialog";
import {
  useAuthUserQuery,
  useUpdateProfileMutation,
} from "@/features/auth/api/auth.queries";
import { CoachField } from "@/features/auth/components/coach-fields";
import {
  coachDetailsSchema,
  formatPhone,
  type CoachDetailsFormData,
} from "@/features/auth/schemas/coach-signup.schema";
import { showApiErrorToast, showApiSuccessToast } from "@/lib/api-toast";

/** A coach's own details. Their players' details are edited separately. */
export default function CoachDetailsCard() {
  const { data } = useAuthUserQuery();
  const [isEditing, setIsEditing] = useState(false);
  const user = data?.data?.user;
  if (!user) return null;

  const address = [user.address?.streetAddress, user.address?.city, user.address?.zipCode]
    .filter(Boolean)
    .join(", ");

  const rows = [
    { label: "Email", value: user.email },
    { label: "Phone", value: user.phone },
    { label: "Mailing Address", value: address },
    { label: "Club / Team", value: user.coach?.clubName },
  ];

  return (
    <div className="mb-6 rounded-[12px] bg-white p-6">
      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <h2 className="min-w-0 text-[22px] font-bold leading-[30px] text-[#151515] break-words [overflow-wrap:anywhere]">
            {user.name}
          </h2>
          <CoachBadge />
        </div>
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="h-10 shrink-0 cursor-pointer rounded-[6px] border border-[#083F92] px-4 text-sm font-medium text-[#083F92] transition-colors hover:bg-[#083F92]/5"
        >
          Edit my details
        </button>
      </div>

      <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="min-w-0">
            <dt className="text-sm font-medium leading-[19px] text-[#083F92]">{row.label}</dt>
            <dd className="text-lg font-medium leading-6 text-[#292D32] break-words [overflow-wrap:anywhere]">
              {row.value || "Not added"}
            </dd>
          </div>
        ))}
      </dl>

      {isEditing && <CoachDetailsDialog user={user} onClose={() => setIsEditing(false)} />}
    </div>
  );
}

export function CoachDetailsDialog({ user, onClose }: { user: User; onClose: () => void }) {
  const { mutate: updateProfile, isPending } = useUpdateProfileMutation();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CoachDetailsFormData>({
    resolver: zodResolver(coachDetailsSchema),
    defaultValues: {
      name: user.name ?? "",
      phone: user.phone ?? "",
      streetAddress: user.address?.streetAddress ?? "",
      city: user.address?.city ?? "",
      zipCode: String(user.address?.zipCode ?? ""),
      clubName: user.coach?.clubName ?? "",
    },
  });

  function onSubmit(values: CoachDetailsFormData) {
    updateProfile(
      {
        name: values.name,
        phone: values.phone,
        clubName: values.clubName,
        address: {
          streetAddress: values.streetAddress,
          city: values.city,
          zipCode: Number(values.zipCode),
        },
      },
      {
        onSuccess: (response) => {
          showApiSuccessToast(response, "Details updated");
          onClose();
        },
        onError: (error) => showApiErrorToast(error, "Could not save your details."),
      },
    );
  }

  return (
    <ResponsiveDialog open onOpenChange={(open) => { if (!open && !isPending) onClose(); }}>
      <ResponsiveDialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-[480px]">
        <ResponsiveDialogHeader>
          <ResponsiveDialogTitle className="text-xl font-bold text-[#083F92]">
            Edit my details
          </ResponsiveDialogTitle>
        </ResponsiveDialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3">
          <CoachField label="Full Name" required maxLength={60} error={errors.name?.message} {...register("name")} />
          <CoachField
            label="Phone"
            required
            type="tel"
            maxLength={14}
            error={errors.phone?.message}
            {...register("phone", {
              onChange: (event) => {
                event.target.value = formatPhone(event.target.value);
              },
            })}
          />
          <CoachField label="Street Address" required maxLength={50} error={errors.streetAddress?.message} {...register("streetAddress")} />
          <div className="flex gap-3">
            <CoachField label="City" required maxLength={30} error={errors.city?.message} {...register("city")} />
            <CoachField label="Zip Code" required inputMode="numeric" maxLength={5} error={errors.zipCode?.message} {...register("zipCode")} />
          </div>
          <CoachField label="Your Club / Team" maxLength={80} error={errors.clubName?.message} {...register("clubName")} />
          <button
            type="submit"
            disabled={isPending}
            className="mt-2 flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-[24px] bg-[#083F92] text-base font-semibold text-white disabled:opacity-50"
          >
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Save
          </button>
        </form>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
