import { z } from "zod";
import { differenceInYears } from "date-fns";
import { parseCalendarDate } from "@/lib/calendar-date";

// The same window signup enforces (child.schema.ts): 4 to 20 whole years old.
const MIN_PLAYER_AGE = 4;
const MAX_PLAYER_AGE = 20;

const ageOf = (value: string) => {
  const date = parseCalendarDate(value);
  return date ? differenceInYears(new Date(), date) : null;
};

const nameRegex = /^[a-zA-Z'.-]+(?: [a-zA-Z'.-]+)*$/;
const phoneRegex = /^(\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4})?$/;

// A guardian's name takes letters and the punctuation real names carry --
// apostrophes, hyphens, periods, accents -- but no digits.
const guardianNameRegex = /^[a-zA-Z'.-]+(?: +[a-zA-Z'.-]+)*$/;
const guardianNameMessage = "Name can only contain letters, hyphens, periods, and apostrophes";

/** The fields alone, as a coach edits a player: there are no parents to require. */
export const coachPlayerSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(1, "First name is required")
    .max(30, "First name cannot exceed 30 characters")
    .regex(nameRegex, "First name can only contain letters, hyphens, periods, and apostrophes"),
  lastName: z
    .string()
    .trim()
    .min(1, "Last name is required")
    .max(30, "Last name cannot exceed 30 characters")
    .regex(nameRegex, "Last name can only contain letters, hyphens, periods, and apostrophes"),
  gender: z.enum(["male", "female"], {
    errorMap: () => ({ message: "Please select a valid gender" }),
  }),
  // Empty only for a player who never had one stored; the picker cannot clear
  // a date that is there, so for everyone else this is effectively required.
  dob: z
    .string()
    .optional()
    .refine((value) => !value || ageOf(value) !== null, "Please select a valid birth date")
    .refine((value) => {
      const age = value ? ageOf(value) : null;
      return age === null || age >= MIN_PLAYER_AGE;
    }, "Player must be at least 4 years old")
    .refine((value) => {
      const age = value ? ageOf(value) : null;
      return age === null || age <= MAX_PLAYER_AGE;
    }, "Player must be 20 years old or younger"),
  sigma: z.string().optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, "Email is required")
    .max(254, "Email cannot exceed 254 characters")
    .email("Please enter a valid email address"),
  grade: z
    .string()
    .trim()
    .min(1, "Grade is required")
    .regex(/^(K|[1-9]|1[0-2])$/, "Invalid grade"),
  // Shown on the profile page but previously absent from this form, so it
  // could be read and never corrected.
  city: z
    .string()
    .trim()
    .max(30, "City cannot exceed 30 characters")
    .regex(/^[a-zA-Z.-]+(?: [a-zA-Z.-]+)*$/, "City can only contain letters, periods, and hyphens")
    .optional()
    .or(z.literal("")),
  fatherName: z
    .string()
    .trim()
    .max(30, "Name cannot exceed 30 characters")
    .refine(
      (val) => !val || guardianNameRegex.test(val),
      guardianNameMessage,
    )
    .optional()
    .or(z.literal("")),
  motherName: z
    .string()
    .trim()
    .max(30, "Name cannot exceed 30 characters")
    .refine(
      (val) => !val || guardianNameRegex.test(val),
      guardianNameMessage,
    )
    .optional()
    .or(z.literal("")),
  fatherPhone: z.string().trim().regex(phoneRegex, "Please enter a valid 10-digit phone number").max(14, "Phone number is too long").optional().or(z.literal("")),
  motherPhone: z.string().trim().regex(phoneRegex, "Please enter a valid 10-digit phone number").max(14, "Phone number is too long").optional().or(z.literal("")),
  fatherEmail: z.string().trim().toLowerCase().email("Invalid email address").max(254, "Email cannot exceed 254 characters").optional().or(z.literal("")),
  motherEmail: z.string().trim().toLowerCase().email("Invalid email address").max(254, "Email cannot exceed 254 characters").optional().or(z.literal("")),
});

export const editProfileSchema = coachPlayerSchema
.refine((data) => {
  const hasFather = Boolean(data.fatherName && data.fatherPhone);
  const hasMother = Boolean(data.motherName && data.motherPhone);
  return hasFather || hasMother;
}, {
  message: "At least one parent's complete information (name and phone) is required.",
  path: ["fatherName"],
})
.refine((data) => {
  const fatherHasPartial = Boolean(data.fatherName || data.fatherPhone) && !(data.fatherName && data.fatherPhone);
  return !fatherHasPartial;
}, {
  message: "Father's name and phone must both be provided if one is.",
  path: ["fatherName"],
})
.refine((data) => {
  const motherHasPartial = Boolean(data.motherName || data.motherPhone) && !(data.motherName && data.motherPhone);
  return !motherHasPartial;
}, {
  message: "Mother's name and phone must both be provided if one is.",
  path: ["motherName"],
});
