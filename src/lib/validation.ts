import { z } from "zod";

export const passwordSchema = z.string().min(10).max(128).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/);

export const registrationSchema = z.object({
  firstName: z.string().trim().min(2).max(60),
  middleName: z.string().trim().max(60).optional(),
  lastName: z.string().trim().min(2).max(60),
  dateOfBirth: z.string().date(),
  gender: z.string().max(30).optional(),
  email: z.union([z.literal(""), z.string().trim().email().max(160)]).optional(),
  phone: z.string().trim().min(7).max(20),
  whatsapp: z.string().trim().max(20).optional(),
  state: z.string().trim().min(2).max(100).optional(),
  localGovernmentArea: z.string().trim().max(100).optional(),
  residentialAddress: z.string().trim().max(300).optional(),
  privacyConsent: z.literal("on"),
  password: passwordSchema,
  passwordConfirmation: z.string(),
  educationalQualification: z.string().trim().max(200).optional(),
  currentEducationalStatus: z.string().trim().max(100).optional(),
  digitalLiteracyLevel: z.string().trim().max(100).optional(),
}).refine((data) => data.password === data.passwordConfirmation, { message: "Passwords do not match", path: ["passwordConfirmation"] })
  .refine((data) => {
    const birthDate = new Date(`${data.dateOfBirth}T00:00:00.000Z`);
    const cutoff = new Date();
    cutoff.setUTCFullYear(cutoff.getUTCFullYear() - 18);
    return birthDate <= cutoff;
  }, { message: "Students must be at least 18 years old to register.", path: ["dateOfBirth"] });

export const loginSchema = z.object({
  identifier: z.string().trim().min(3).max(160),
  password: z.string().min(1).max(128),
});

export const preferencesSchema = z.object({
  interests: z.string().trim().min(2).max(500),
  preferredLanguage: z.string().trim().min(2).max(60),
  level: z.enum(["Beginner", "Intermediate", "Advanced"]),
  preferredFormat: z.enum(["Self-paced", "Live sessions", "Blended"]),
});
