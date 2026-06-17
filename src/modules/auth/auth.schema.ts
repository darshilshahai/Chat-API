import { z } from "zod";

export const registerSchema = z.object({
  username: z.string().trim().min(3).max(50),
  email: z.string().trim().pipe(z.email()).transform((email) => email.toLowerCase()),
  password: z.string().trim().min(8).max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().pipe(z.email()).transform((email) => email.toLowerCase()),
  password: z.string().trim().min(1),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;