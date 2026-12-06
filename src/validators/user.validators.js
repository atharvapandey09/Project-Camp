import { z } from "zod";

export const registerUserSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .min(3, { message: "Username must be at least 3 characters long" })
    .max(20, { message: "Username must be at most 20 characters long" }),

  email: z.email().trim().toLowerCase(),

  password: z.string().min(8),

  fullname: z.string().trim().optional(),
});

export const loginUserSchema = z.object({
  email: z.email().trim().toLowerCase(),

  password: z.string().min(8),
});
