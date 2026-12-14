"use client";

import { useState } from "react";
import type { UseFormRegister } from "react-hook-form";
import { Controller } from "react-hook-form";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { parseCalendarDate, toCalendarDateString } from "@/lib/calendar-date";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useEditProfile } from "@/features/dashboard/hooks/use-edit-profile";
import { ResponsiveDialog, ResponsiveDialogContent } from "@/components/ui/responsive-dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface EditProfileModalProps {
  profile: MyProfile;
  onClose: () => void;
  onSave: (values: EditProfileFields) => void;
  isUpdating?: boolean;
}

const inputClassName =
  "h-11 w-full rounded-[24px] border border-[#3D3775] bg-white px-4 text-sm text-[#181818] outline-none placeholder:text-[#181818]/60 focus:ring-2 focus:ring-[#083F92]/15";

/**
 * The birth dates the picker offers: a player is at least 4 and not yet 21, so
 * the year dropdown never lists a year nobody could have been born in. The
 * schema is what actually decides; this only keeps the picker honest.
 */
function getBirthDateRange() {
  const latest = new Date();
  latest.setFullYear(latest.getFullYear() - 4);

  const earliest = new Date();
  earliest.setFullYear(earliest.getFullYear() - 21);

  return { earliest, latest };
}

function CloseIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6 6L18 18M18 6L6 18"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function FormField({
  id,
  label,
  type = "text",
  error,
  disabled,
  readOnly,
  required,
  badge,
  helperText,
  register,
  onChange,
  maxLength,
}: {
  id: keyof EditProfileFields;
  label: string;
  type?: string;
  error?: string;
  disabled?: boolean;
  readOnly?: boolean;
  required?: boolean;
  badge?: React.ReactNode;
  helperText?: string;
  register: UseFormRegister<EditProfileFields>;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  maxLength?: number;
}) {
  const registered = register(id);
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-2">
      <label
        htmlFor={id}
        className={`text-sm font-medium capitalize leading-[19px] text-[#181818] flex items-center flex-wrap gap-1 ${
          disabled || readOnly ? "opacity-80" : ""
        }`}
      >
        <span>{label}</span>
        {required && <span className="text-red-500 font-bold">*</span>}
        {badge}
      </label>
      <input
        id={id}
        type={type}
        disabled={disabled}
        readOnly={readOnly}
        maxLength={maxLength}
        className={`${inputClassName} ${
          readOnly
            ? "cursor-not-allowed bg-[#F2F2F2] text-[#636363] border-gray-300 focus:ring-0"
            : "disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-50"
        }`}
        {...registered}
        onChange={(e) => {
          if (onChange) onChange(e);
          registered.onChange(e);
        }}
      />
      {helperText && <p className="text-[11px] text-[#636363]">{helperText}</p>}
      {error ? <p className="text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

function FormSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex w-full flex-col gap-4">
      <h3 className="text-base font-bold capitalize leading-[19px] tracking-[-0.018em] text-[#181818]">
        {title}
      </h3>
      <div className="flex flex-col gap-[23px]">{children}</div>
    </div>
  );
}

function FormRow({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-[23px] sm:flex-row sm:gap-10">{children}</div>;
}

export default function EditProfileModal({ profile, isUpdating, onClose, onSave }: EditProfileModalProps) {
  const { form, onSubmit } = useEditProfile({ profile, onSave, onClose });
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = form;

  const isMotherPrimary = Boolean(profile.parents?.mother?.isPrimary);
  const isFatherPrimary = !isMotherPrimary;

  const [isDobOpen, setIsDobOpen] = useState(false);
  const birthDateRange = getBirthDateRange();

  return (
    <ResponsiveDialog open={true} onOpenChange={(open) => { if (!open && !isUpdating) onClose(); }}>
      <ResponsiveDialogContent
        mobileClassName="pt-8"
        showCloseButton={false}
        className="flex max-h-[90dvh] w-full max-w-[759px] flex-col overflow-y-auto rounded-[12px] px-6 py-[60px] sm:px-10 border-none shadow-[0px_4px_4px_rgba(0,0,0,0.25)] !outline-none"
        style={{
          background:
            "linear-gradient(0deg, rgba(61, 55, 117, 0.2) -11.33%, rgba(61, 55, 117, 0) 32.37%), #F7F6FF",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isUpdating}
          className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center text-[#181818] disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Close"
        >
          <CloseIcon />
        </button>

        <div className="mx-auto flex w-full max-w-[674px] flex-col items-center gap-[26px]">
          <div className="flex flex-col items-center gap-[23px]">
            <h2
              id="edit-profile-title"
              className="text-center text-2xl sm:text-[32px] font-bold capitalize leading-8 sm:leading-[43px] tracking-[-0.018em] text-[#181818]"
            >
              Edit Profile
            </h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit as any)} className="flex w-full flex-col gap-[43px]">
            <fieldset disabled={isUpdating} className="contents">
              <div className="flex flex-col gap-6">
                <FormSection title="Personal Information">
                  <FormRow>
                    <FormField
                      id="firstName"
                      label="First Name"
                      required
                      error={errors.firstName?.message}
                      disabled={isUpdating}
                      register={register}
                      maxLength={30}
                    />
                    <FormField
                      id="lastName"
                      label="Last Name"
                      required
                      error={errors.lastName?.message}
                      disabled={isUpdating}
                      register={register}
                      maxLength={30}
                    />
                  </FormRow>
                  <FormRow>
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <label htmlFor="gender" className={`text-sm font-medium capitalize leading-[19px] text-[#181818] flex items-center gap-1 ${isUpdating ? "opacity-50" : ""}`}>
                        <span>Gender</span>
                        <span className="text-red-500 font-bold">*</span>
                      </label>
                      <Controller
                        control={control}
                        name="gender"
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value || ""} disabled={isUpdating}>
                            <SelectTrigger id="gender" className={`${inputClassName} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-50`}>
                              <SelectValue placeholder="Select Gender" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="male">Male</SelectItem>
                              <SelectItem value="female">Female</SelectItem>
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.gender && <p className="text-xs text-red-600">{errors.gender.message as string}</p>}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      <label htmlFor="dob" className={`text-sm font-medium capitalize leading-[19px] text-[#181818] flex items-center gap-1 ${isUpdating ? "opacity-50" : ""}`}>
                        <span>Birth Date</span>
                        {profile.birthDate && <span className="text-red-500 font-bold">*</span>}
                      </label>
                      <Controller
                        control={control}
                        name="dob"
                        render={({ field }) => (
                          <Popover open={isDobOpen} onOpenChange={setIsDobOpen}>
                            <PopoverTrigger
                              id="dob"
                              disabled={isUpdating}
                              className={cn(
                                inputClassName,
                                "flex items-center justify-between text-left disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-50",
                                !field.value && "text-[#181818]/60",
                              )}
                            >
                              {field.value
                                ? format(parseCalendarDate(field.value)!, "PPP")
                                : "Select birth date"}
                              <CalendarIcon className="h-4 w-4 opacity-60" />
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                              <Calendar
                                mode="single"
                                captionLayout="dropdown"
                                startMonth={birthDateRange.earliest}
                                endMonth={birthDateRange.latest}
                                defaultMonth={parseCalendarDate(field.value) ?? birthDateRange.latest}
                                selected={parseCalendarDate(field.value) ?? undefined}
                                onSelect={(date) => {
                                  field.onChange(toCalendarDateString(date));
                                  setIsDobOpen(false);
                                }}
                                disabled={(date) =>
                                  date > birthDateRange.latest || date < birthDateRange.earliest
                                }
                              />
                            </PopoverContent>
                          </Popover>
                        )}
                      />
                      {errors.dob && <p className="text-xs text-red-600">{errors.dob.message as string}</p>}
                    </div>
                  </FormRow>
                  <FormRow>
                    <FormField
                      id="email"
                      label="Email (Primary)"
                      type="email"
                      readOnly={true}
                      helperText="Primary email cannot be changed"
                      error={errors.email?.message}
                      disabled={isUpdating}
                      register={register}
                      maxLength={254}
                    />
                    <div className="flex w-full flex-col gap-2 sm:w-[309px]">
                      <label htmlFor="grade" className={`text-sm font-medium capitalize leading-[19px] text-[#181818] flex items-center gap-1 ${isUpdating ? "opacity-50" : ""}`}>
                        <span>Grade</span>
                        <span className="text-red-500 font-bold">*</span>
                      </label>
                      <Controller
                        control={control}
                        name="grade"
                        render={({ field }) => (
                          <Select onValueChange={field.onChange} value={field.value || ""} disabled={isUpdating}>
                            <SelectTrigger id="grade" className={`${inputClassName} disabled:cursor-not-allowed disabled:bg-gray-100 disabled:opacity-50`}>
                              <SelectValue placeholder="Select Grade" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="K">K</SelectItem>
                              {Array.from({ length: 12 }, (_, i) => String(i + 1)).map((g) => (
                                <SelectItem key={g} value={g}>{g}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                      {errors.grade && <p className="text-xs text-red-600">{errors.grade.message as string}</p>}
                    </div>
                  </FormRow>
                </FormSection>

                {!profile.isCoach && (
                  <>
                <FormSection title="Address">
                  <FormRow>
                    <FormField
                      id="city"
                      label="City"
                      error={errors.city?.message}
                      disabled={isUpdating}
                      register={register}
                      maxLength={30}
                    />
                  </FormRow>
                </FormSection>

                <FormSection title="Parent Information">
                  <FormRow>
                    <FormField
                      id="fatherName"
                      label="Father's Full Name"
                      required={isFatherPrimary}
                      badge={
                        isFatherPrimary ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#EBF3FC] text-[#083F92] border border-[#C9DFF8]">
                            Primary Parent
                          </span>
                        ) : undefined
                      }
                      error={errors.fatherName?.message}
                      disabled={isUpdating}
                      register={register}
                      maxLength={30}
                    />
                    <FormField
                      id="motherName"
                      label="Mother's Full Name"
                      required={isMotherPrimary}
                      badge={
                        isMotherPrimary ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#EBF3FC] text-[#083F92] border border-[#C9DFF8]">
                            Primary Parent
                          </span>
                        ) : undefined
                      }
                      error={errors?.motherName?.message}
                      disabled={isUpdating}
                      register={register}
                      maxLength={30}
                    />
                  </FormRow>
                  <FormRow>
                    <FormField
                      id="fatherPhone"
                      label="Father's Phone"
                      required={isFatherPrimary}
                      error={errors.fatherPhone?.message}
                      disabled={isUpdating}
                      register={register}
                      maxLength={14}
                      onChange={(e) => {
                        const value = e.target.value;
                        const phoneNumber = value.replace(/[^\d]/g, "");
                        if (phoneNumber.length < 4) {
                          e.target.value = phoneNumber;
                        } else if (phoneNumber.length < 7) {
                          e.target.value = `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
                        } else {
                          e.target.value = `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
                        }
                      }}
                    />
                    <FormField
                      id="motherPhone"
                      label="Mother's Phone"
                      required={isMotherPrimary}
                      error={errors.motherPhone?.message}
                      disabled={isUpdating}
                      register={register}
                      maxLength={14}
                      onChange={(e) => {
                        const value = e.target.value;
                        const phoneNumber = value.replace(/[^\d]/g, "");
                        if (phoneNumber.length < 4) {
                          e.target.value = phoneNumber;
                        } else if (phoneNumber.length < 7) {
                          e.target.value = `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3)}`;
                        } else {
                          e.target.value = `(${phoneNumber.slice(0, 3)}) ${phoneNumber.slice(3, 6)}-${phoneNumber.slice(6, 10)}`;
                        }
                      }}
                    />
                  </FormRow>
                  <FormRow>
                    <FormField
                      id="fatherEmail"
                      label={isFatherPrimary ? "Father's Email (Primary)" : "Father's Email"}
                      type="email"
                      readOnly={isFatherPrimary}
                      helperText={isFatherPrimary ? "Primary email cannot be changed" : undefined}
                      error={errors.fatherEmail?.message}
                      disabled={isUpdating}
                      register={register}
                      maxLength={254}
                    />
                    <FormField
                      id="motherEmail"
                      label={isMotherPrimary ? "Mother's Email (Primary)" : "Mother's Email"}
                      type="email"
                      readOnly={isMotherPrimary}
                      helperText={isMotherPrimary ? "Primary email cannot be changed" : undefined}
                      error={errors.motherEmail?.message}
                      disabled={isUpdating}
                      register={register}
                      maxLength={254}
                    />
                  </FormRow>
                </FormSection>
                  </>
                )}
              </div>

              <button
                type="submit"
                disabled={isUpdating}
                className="h-12 w-full rounded-[24px] bg-[#083F92] text-sm font-semibold capitalize text-white shadow-[0px_4px_4px_rgba(61,55,117,0.25)] transition-colors hover:bg-[#063875] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isUpdating ? "Saving..." : "Save Profile"}
              </button>
            </fieldset>
          </form>
        </div>
      </ResponsiveDialogContent>
    </ResponsiveDialog>
  );
}
