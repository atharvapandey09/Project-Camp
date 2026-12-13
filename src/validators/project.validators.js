import { z } from "zod";
import { AvailableUserRoles } from "../utils/constants.js";

const createProjectSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, { message: "Project name must be at least 3 characters long" })
    .max(20, { message: "Project name must be at most 20 characters long" }),

    description: z
    .string()
    .trim()
    .optional()
});




const updateProjectSchema = createProjectSchema
  .partial() // all fields optional
  .strict() // reject unknown keys (owner, _id, ...) instead of silently ignoring
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

const addMemberToProjectSchema = z.object({
    email: z
    .email()
    .trim()
    .lowercase(),

    role: z
    .enum(AvailableUserRoles)
})

const updateMemberRoleSchema = z.object({
    newRole: z
    .enum(AvailableUserRoles)
})


export {createProjectSchema, updateMemberRoleSchema, addMemberToProjectSchema, updateProjectSchema}
