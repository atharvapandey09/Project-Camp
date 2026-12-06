import { z } from "zod";

const registerUserSchema = z.object({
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

const loginUserSchema = z.object({
  email: z.email().trim().toLowerCase(),

  password: z.string().min(8),
});

const userChangeCurrentPasswordSchema = z.object({
  oldPassword: z
    .string()
    .min(8, { message: "password must be at least 8 characters long" }),

  newPassword: z
    .string()
    .min(8, { message: "password must be at least 8 characters long" }),
});

const userForgotPasswordSchema = z.object({
  email: z.email().trim().toLowerCase(),
})

const userResetForgotPasswordSchema = z.object({
  newPassword: z
    .string()
    .min(8, { message: "password must be at least 8 characters long" }),
});




export { registerUserSchema, loginUserSchema,
   userChangeCurrentPasswordSchema,
    userForgotPasswordSchema,
  userResetForgotPasswordSchema };
