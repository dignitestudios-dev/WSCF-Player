import { z } from "zod";
import { childSchema } from "@/features/auth/schemas/child.schema";
import { passwordFieldSchema } from "@/features/auth/schemas/password.schema";
import { teamDraftSchema } from "@/features/team/schemas/team-draft.schema";

const nameRegex = /^[a-zA-Z'.-]+(?: +[a-zA-Z'.-]+)*$/;

export const coachDetailsShape = {
  name: z
    .string()
    .trim()
    .min(1, "Name is required")
    .max(60, "Name cannot exceed 60 characters")
    .regex(nameRegex, "Name can only contain letters, hyphens, periods, and apostrophes"),
  phone: z
    .string()
    .trim()
    .regex(/^\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}$/, "Please enter a valid 10-digit phone number"),
  streetAddress: z
    .string()
    .trim()
    .min(1, "Street address is required")
    .max(50, "Street address cannot exceed 50 characters")
    .regex(/^[a-zA-Z0-9,.'#-]+(?: [a-zA-Z0-9,.'#-]+)*$/, "Street address contains invalid characters"),
  city: z
    .string()
    .trim()
    .min(1, "City is required")
    .max(30, "City cannot exceed 30 characters")
    .regex(/^[a-zA-Z.-]+(?: [a-zA-Z.-]+)*$/, "City can only contain letters, periods, and hyphens"),
  zipCode: z
    .string()
    .trim()
    .regex(/^\d{5}$/, "Zip code must be exactly 5 digits"),
  clubName: z.string().trim().max(80, "Club or team name cannot exceed 80 characters"),
};

export const coachSignupSchema = z
  .object({
    ...coachDetailsShape,
    email: z
      .string()
      .trim()
      .toLowerCase()
      .min(1, "Email is required")
      .max(254, "Email cannot exceed 254 characters")
      .email("Invalid email address"),
    password: passwordFieldSchema,
    team: teamDraftSchema,
    // Both optional.
    players: z.array(childSchema),
    picked: z.array(z.object({ _id: z.string(), name: z.string() })),
    confirmPassword: z.string().min(1, "Please confirm your password"),
    safePlayAccepted: z.boolean().refine((value) => value === true, {
      message: "Please confirm that you have read the Safe Play Policy",
    }),
    parentReleaseOnFile: z.boolean().refine((value) => value === true, {
      message: "Please confirm that a parent release is on file",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type CoachSignupFormData = z.infer<typeof coachSignupSchema>;

/** The same details, as a signed-in coach edits them. */
export const coachDetailsSchema = z.object(coachDetailsShape);

export type CoachDetailsFormData = z.infer<typeof coachDetailsSchema>;

/** "(608) 555-0101" as the digits are typed. */
export function formatPhone(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 10);
  if (digits.length < 4) return digits;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}
