import { z } from "zod";

const email = z.string().trim().min(1, "Email is required").email("Enter a valid email address");

const password = z
  .string()
  .min(8, "At least 8 characters")
  .regex(/[A-Za-z]/, "Include at least one letter")
  .regex(/\d/, "Include at least one number");

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Password is required"),
  remember: z.boolean(),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(40, "Name is too long"),
    email,
    password,
    confirm: z.string().min(1, "Please confirm your password"),
    terms: z.boolean().refine((v) => v, "You must accept the terms"),
  })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Passwords don't match" });

export const forgotSchema = z.object({ email });

export const profileSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(40, "Name is too long"),
  bio: z.string().max(140, "Keep it under 140 characters"),
  status: z.enum(["online", "away", "busy", "offline"]),
});

export const groupSchema = z.object({
  name: z.string().trim().min(2, "Group name must be at least 2 characters").max(40, "Group name is too long"),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(40, "Name is too long"),
  email,
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type ForgotValues = z.infer<typeof forgotSchema>;
export type ProfileValues = z.infer<typeof profileSchema>;
export type GroupValues = z.infer<typeof groupSchema>;
export type ContactValues = z.infer<typeof contactSchema>;
