import {z} from "zod"
import { AvailableTaskStatus, TaskStatusEnum } from "../utils/constants.js";
import { objectID } from "./common.js";

const createTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, { message: "Project name must be at least 3 characters long" })
    .max(20, { message: "Project name must be at most 20 characters long" }),

  description: z
  .string()
  .trim()
 .optional(),
  
  assignedTo: objectID,
  
  status: z
  .enum(AvailableTaskStatus)
  .default(TaskStatusEnum.TODO)
});

const createSubTaskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, { message: "Project name must be at least 3 characters long" })
    .max(20, { message: "Project name must be at most 20 characters long" }),

  isCompleted : z
  .boolean()
  .optional()
});

const updateTaskSchema = createTaskSchema
  .partial() // all fields optional
  .strict() // reject unknown keys (owner, _id, ...) instead of silently ignoring
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });

const updateSubTaskSchema = createSubTaskSchema
  .partial()   // all fields optional
  .strict()    // reject unknown keys (owner, _id, ...) instead of silently ignoring
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update",
  });


export  {createTaskSchema, updateTaskSchema, createSubTaskSchema, updateSubTaskSchema}