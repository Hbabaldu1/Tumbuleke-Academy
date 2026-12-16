import { z } from "zod";

export const registrationSchema = z.object({
  firstName: z.string().trim().min(2).max(60),
  middleName: z.string().trim().max(60).optional(),
  lastName: z.string().trim().min(2).max(60),
  dateOfBirth: z.string().optional(),
  gender: z.string().max(30).optional(),
  email: z.union([z.literal(""), z.string().trim().email().max(160)]).optional(),
  phone: z.string().trim().min(7).max(20),
  whatsapp: z.string().trim().max(20).optional(),
  state: z.string().trim().min(2).max(100).optional(),
  localGovernmentArea: z.string().trim().max(100).optional(),
  residentialAddress: z.string().trim().max(300).optional(),
  password: z.string().min(10).regex(/[A-Z]/).regex(/[a-z]/).regex(/[0-9]/).regex(/[^A-Za-z0-9]/),
  passwordConfirmation: z.string(),
  educationalQualification: z.string().trim().max(200).optional(),
  currentEducationalStatus: z.string().trim().max(100).optional(),
  digitalLiteracyLevel: z.string().trim().max(100).optional(),
}).refine((data) => data.password === data.passwordConfirmation, { message: "Passwords do not match", path: ["passwordConfirmation"] });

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
